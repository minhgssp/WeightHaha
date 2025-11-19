import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { PaperAirplaneIcon, XMarkIcon, SparklesIcon } from '@heroicons/react/24/solid';

interface ChatbotProps {
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
    apiKeyIsSet: boolean;
}

const Chatbot: React.FC<ChatbotProps> = ({ messages, onSendMessage, isLoading, apiKeyIsSet }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            onSendMessage(input);
            setInput('');
        }
    };

    if (!apiKeyIsSet) {
        return (
            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl shadow-2xl w-full h-full flex flex-col items-center justify-center p-4 text-center">
                 <SparklesIcon className="w-10 h-10 text-sky-500 mb-4" />
                 <h3 className="text-lg font-semibold text-white mb-2">AI Assistant Locked</h3>
                 <p className="text-sm text-gray-400">
                    Please provide your own Gemini API key in the 'Settings' tab to unlock chat functionality.
                 </p>
            </div>
        );
    }

    return (
        <div 
            className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl shadow-2xl w-full h-full flex flex-col"
        >
            <header className="flex items-center justify-between p-4 border-b border-gray-800 flex-shrink-0">
                <div className="flex items-center">
                    <SparklesIcon className="w-6 h-6 text-sky-400 mr-2" />
                    <h2 className="text-lg font-semibold text-white">AI Assistant</h2>
                </div>
            </header>

            <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                         {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-white"/></div>}
                        <div className={`max-w-xs md:max-w-md p-3 rounded-2xl ${msg.role === 'user' ? 'bg-sky-600 text-white rounded-br-none' : 'bg-gray-800 text-gray-200 rounded-bl-none'}`}>
                            <p className="text-sm">{msg.parts[0].text}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                     <div className="flex items-end gap-2 justify-start">
                         <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-white"/></div>
                         <div className="max-w-xs md:max-w-md p-3 rounded-2xl bg-gray-800 text-gray-200 rounded-bl-none">
                            <div className="flex items-center space-x-1">
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-0"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-300"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-gray-800 flex-shrink-0">
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="e.g., Add 75.5kg for today"
                        className="flex-1 bg-gray-800 border border-gray-700 text-gray-200 rounded-full py-2 px-4 focus:ring-sky-500 focus:border-sky-500"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="bg-sky-600 text-white rounded-full p-2 disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-sky-700 transition-colors"
                    >
                        <PaperAirplaneIcon className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chatbot;