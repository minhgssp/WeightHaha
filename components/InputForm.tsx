import React, { useState } from 'react';
import { WeightEntry } from '../types';
import { format } from 'date-fns';
import { useNotification } from '../context/NotificationContext';

interface InputFormProps {
    onAdd: (entry: Omit<WeightEntry, 'id'>) => void;
}

const InputForm: React.FC<InputFormProps> = ({ onAdd }) => {
    const { addNotification } = useNotification();
    const now = new Date();
    const formattedNow = format(now, "yyyy-MM-dd'T'HH:mm");

    const [date, setDate] = useState(formattedNow);
    const [weight, setWeight] = useState('');
    const [note, setNote] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!weight) {
            addNotification('Please enter a weight.', 'error');
            return;
        }
        onAdd({
            date: new Date(date).toISOString(),
            weight: parseFloat(weight),
            note
        });
        setWeight('');
        setNote('');
        setDate(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-400 mb-1">Date & Time</label>
                <input
                    id="date"
                    type="datetime-local"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md p-2 focus:ring-sky-500 focus:border-sky-500"
                    required
                />
            </div>
            <div>
                 <label htmlFor="weight" className="block text-sm font-medium text-gray-400 mb-1">Weight (kg)</label>
                <input
                    id="weight"
                    type="number"
                    step="0.1"
                    placeholder="e.g. 70.5"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md p-2 focus:ring-sky-500 focus:border-sky-500"
                    required
                />
            </div>
            <div>
                <label htmlFor="note" className="block text-sm font-medium text-gray-400 mb-1">Note</label>
                <textarea
                    id="note"
                    placeholder="Optional notes..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md p-2 focus:ring-sky-500 focus:border-sky-500"
                    rows={2}
                />
            </div>
            <button
                type="submit"
                className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200"
            >
                Add Entry
            </button>
        </form>
    );
};

export default InputForm;