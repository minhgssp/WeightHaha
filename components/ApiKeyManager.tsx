import React, { useState, useEffect } from 'react';
import { useNotification } from '../context/NotificationContext';

interface ApiKeyManagerProps {
    apiKey: string | null;
    onSetApiKey: (key: string | null) => void;
}

const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ apiKey, onSetApiKey }) => {
    const [inputKey, setInputKey] = useState('');
    const { addNotification } = useNotification();

    useEffect(() => {
        setInputKey(apiKey || '');
    }, [apiKey]);
    
    const handleSave = () => {
        const trimmedKey = inputKey.trim();
        if (trimmedKey) {
            onSetApiKey(trimmedKey);
            addNotification('API Key saved!', 'success');
        } else {
            onSetApiKey(null);
            addNotification('API Key cleared.', 'info');
        }
    };
    
    const handleClear = () => {
        onSetApiKey(null);
        setInputKey('');
        addNotification('API Key cleared.', 'info');
    };

    return (
        <div className="space-y-4">
            <div>
                <label htmlFor="api-key" className="block text-sm font-medium text-gray-400 mb-1">Your Gemini API Key (Optional)</label>
                <input
                    id="api-key"
                    type="password"
                    placeholder="Enter your personal API key"
                    value={inputKey}
                    onChange={(e) => setInputKey(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md p-2 focus:ring-sky-500 focus:border-sky-500"
                />
                 <p className="text-xs text-gray-500 mt-2">
                    Your key is stored locally in your browser and will override the default key. Get one from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">Google AI Studio</a>.
                </p>
            </div>
            <div className="flex gap-2">
                <button
                    onClick={handleSave}
                    className="flex-1 bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200"
                >
                    Save Key
                </button>
                {apiKey && (
                    <button
                        onClick={handleClear}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200"
                    >
                        Clear Key
                    </button>
                )}
            </div>
        </div>
    );
};

export default ApiKeyManager;