import { useState, useRef, useCallback, useEffect } from 'react';
// Use `import type` to avoid loading the module's code at startup.
// This prevents crashes if the module has top-level code incompatible with the browser environment.
import type { GoogleGenAI, Chat, FunctionDeclaration } from '@google/genai';
import type { ChatMessage } from '../types';

const useChatbot = (functions: Record<string, (...args: any[]) => any>, apiKey: string | null) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef<Chat | null>(null);
    const aiRef = useRef<GoogleGenAI | null>(null);
    const functionDeclarationsRef = useRef<FunctionDeclaration[] | null>(null);

    useEffect(() => {
        // Reset chat instance if API key changes to force re-initialization with the new key.
        chatRef.current = null;
        aiRef.current = null;
    }, [apiKey]);

    // Make initializeChat async to handle dynamic import
    const initializeChat = useCallback(async () => {
        if (!apiKey) {
            throw new Error("Gemini API key is not set. Please add it in the Settings tab.");
        }
        if (chatRef.current) return; // Already initialized

        try {
            // Dynamically import the library when it's first needed.
            const { GoogleGenAI, Type } = await import('@google/genai');

            // Define function declarations only once, after Type is imported.
            if (!functionDeclarationsRef.current) {
                 const addWeightFunction: FunctionDeclaration = {
                    name: 'addWeight',
                    description: 'Adds a new weight entry. Use the current date and time if not specified by the user.',
                    parameters: {
                        type: Type.OBJECT,
                        properties: {
                            date: {
                                type: Type.STRING,
                                description: "The date and time in ISO 8601 format (YYYY-MM-DDTHH:mm). Optional. Defaults to now.",
                            },
                            weight: {
                                type: Type.NUMBER,
                                description: 'The weight in kilograms (e.g., 75.5).',
                            },
                            note: {
                                type: Type.STRING,
                                description: 'An optional note about the entry (e.g., "Feeling energetic").',
                            },
                        },
                        required: ['weight'],
                    },
                };

                const deleteLatestEntryFunction: FunctionDeclaration = {
                    name: 'deleteLatestEntry',
                    description: 'Deletes the most recent weight entry.',
                };

                const deleteEntriesByDateRangeFunction: FunctionDeclaration = {
                    name: 'deleteEntriesByDateRange',
                    description: 'Deletes multiple weight entries within a specified date range. Can delete from a start date, up to an end date, or between two dates.',
                    parameters: {
                        type: Type.OBJECT,
                        properties: {
                            startDate: {
                                type: Type.STRING,
                                description: "The start date in ISO 8601 format (YYYY-MM-DD) to begin deletion from. Optional.",
                            },
                            endDate: {
                                type: Type.STRING,
                                description: "The end date in ISO 8601 format (YYYY-MM-DD) to end deletion at. Optional.",
                            }
                        }
                    }
                };

                const updateLatestEntryFunction: FunctionDeclaration = {
                    name: 'updateLatestEntry',
                    description: 'Updates the most recent weight entry with a new weight or note.',
                    parameters: {
                        type: Type.OBJECT,
                        properties: {
                            weight: {
                                type: Type.NUMBER,
                                description: 'The new weight in kilograms. Optional.',
                            },
                            note: {
                                type: Type.STRING,
                                description: 'The new note for the entry. Optional.',
                            },
                        },
                    }
                };
                
                const getWeightStatisticsFunction: FunctionDeclaration = {
                    name: 'getWeightStatistics',
                    description: 'Provides key weight statistics for a given date range. Use this to answer questions about trends, progress, or summaries. Defaults to all time if no dates are given.',
                    parameters: {
                        type: Type.OBJECT,
                        properties: {
                            startDate: {
                                type: Type.STRING,
                                description: "The start date in ISO 8601 format (YYYY-MM-DD). Optional.",
                            },
                            endDate: {
                                type: Type.STRING,
                                description: "The end date in ISO 8601 format (YYYY-MM-DD). Optional.",
                            }
                        }
                    }
                };

                const findEntriesByNoteKeywordFunction: FunctionDeclaration = {
                    name: 'findEntriesByNoteKeyword',
                    description: 'Finds weight entries where the note contains a specific keyword. Useful for correlating activities or feelings with weight changes.',
                    parameters: {
                        type: Type.OBJECT,
                        properties: {
                            keyword: {
                                type: Type.STRING,
                                description: 'The keyword to search for in the notes (e.g., "gym", "tired", "snack").',
                            }
                        },
                        required: ['keyword'],
                    }
                };
                
                functionDeclarationsRef.current = [
                    addWeightFunction, 
                    deleteLatestEntryFunction,
                    deleteEntriesByDateRangeFunction,
                    updateLatestEntryFunction,
                    getWeightStatisticsFunction,
                    findEntriesByNoteKeywordFunction
                ];
            }
            
            // Initialize AI client only once per key
            if (!aiRef.current) {
                aiRef.current = new GoogleGenAI({ apiKey });
            }

            const ai = aiRef.current;
            chatRef.current = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: 'You are a helpful and insightful assistant for a weight tracking app. Be concise and friendly. You can now analyze weight trends, search journal notes, and delete entries in bulk to provide insights and recommendations. When asked to perform an action or analysis, use the available tools.',
                    tools: [{
                        functionDeclarations: functionDeclarationsRef.current
                    }],
                }
            });
        } catch (e) {
            console.error("Failed to initialize AI Chat:", e);
            throw new Error("Failed to initialize the AI assistant. Please check your API key and connection.");
        }
    }, [apiKey]);


    const sendMessage = useCallback(async (userInput: string) => {
        setIsLoading(true);
        const userMessage: ChatMessage = { role: 'user', parts: [{ text: userInput }] };
        setMessages(prev => [...prev, userMessage]);

        try {
            await initializeChat();
            
            const chat = chatRef.current;
            if (!chat) {
                // This error is now thrown from initializeChat, but as a safeguard:
                throw new Error("Chat initialization failed.");
            }
            
            const currentDate = new Date().toISOString();
            const messageForAI = `(Current date and time for context: ${currentDate})\nUser request: ${userInput}`;

            let response = await chat.sendMessage({ message: messageForAI });

            while (response.functionCalls && response.functionCalls.length > 0) {
                const functionCalls = response.functionCalls;
                const functionResponses = [];

                for (const call of functionCalls) {
                    const func = functions[call.name];
                    if (func) {
                        let result;
                        switch (call.name) {
                            case 'addWeight':
                                result = await Promise.resolve(func(call.args.date, call.args.weight, call.args.note));
                                break;
                            case 'updateLatestEntry':
                                result = await Promise.resolve(func(call.args.weight, call.args.note));
                                break;
                            case 'deleteLatestEntry':
                                result = await Promise.resolve(func());
                                break;
                            case 'deleteEntriesByDateRange':
                                result = await Promise.resolve(func(call.args.startDate, call.args.endDate));
                                break;
                             case 'getWeightStatistics':
                                result = await Promise.resolve(func(call.args.startDate, call.args.endDate));
                                break;
                            case 'findEntriesByNoteKeyword':
                                result = await Promise.resolve(func(call.args.keyword));
                                break;
                            default:
                                console.warn(`Unknown function call: ${call.name}`);
                                continue;
                        }
                        functionResponses.push({
                           id: call.id,
                           name: call.name,
                           response: { result }
                        });
                    }
                }
                
                // The SDK requires a `message` part when sending function responses.
                // Using an empty string '' prevents the "PartListUnion is required" error that an empty array [] causes.
                response = await chat.sendMessage({
                    message: '',
                    functionResponses
                });
            }
            
            const modelMessage: ChatMessage = { role: 'model', parts: [{ text: response.text }] };
            setMessages(prev => [...prev, modelMessage]);

        } catch (error) {
            console.error("Error sending message to AI:", error);
            const errorMessageText = error instanceof Error ? error.message : "Sorry, I encountered an error. Please try again.";
            const errorMessage: ChatMessage = { role: 'model', parts: [{ text: errorMessageText }] };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [functions, initializeChat]);

    return { messages, sendMessage, isLoading };
};

export default useChatbot;