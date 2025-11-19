
import React, { useState } from 'react';
import { WeightEntry } from '../types';
import { format, parseISO } from 'date-fns';
import { PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface WeightTableProps {
    data: WeightEntry[];
    onUpdate: (entry: WeightEntry) => void;
    onDelete: (id: string) => void;
}

const WeightTable: React.FC<WeightTableProps> = ({ data, onUpdate, onDelete }) => {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editFormData, setEditFormData] = useState<WeightEntry | null>(null);
    
    const reversedData = [...data].reverse();

    const handleEditClick = (entry: WeightEntry) => {
        setEditingId(entry.id);
        setEditFormData(entry);
    };

    const handleCancelClick = () => {
        setEditingId(null);
        setEditFormData(null);
    };

    const handleSaveClick = () => {
        if (editFormData) {
            onUpdate(editFormData);
        }
        setEditingId(null);
        setEditFormData(null);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (!editFormData) return;
        const { name, value } = e.target;
        
        if (name === 'date') {
            const newDate = new Date(value);
            setEditFormData({ ...editFormData, [name]: newDate.toISOString() });
        } else if (name === 'weight') {
             setEditFormData({ ...editFormData, [name]: Number(value) });
        } else {
             setEditFormData({ ...editFormData, [name]: value });
        }
    };
    
    if (data.length === 0) {
        return <p className="text-gray-500 text-center">Your weight log is empty.</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-left text-gray-300">
                <thead className="text-xs text-sky-400 uppercase bg-gray-800/50">
                    <tr>
                        <th scope="col" className="px-6 py-3">Date</th>
                        <th scope="col" className="px-6 py-3">Weight (kg)</th>
                        <th scope="col" className="px-6 py-3">Note</th>
                        <th scope="col" className="px-6 py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {reversedData.map((entry) => (
                        <tr key={entry.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                            {editingId === entry.id && editFormData ? (
                                <>
                                    <td className="px-6 py-4">
                                        <input
                                            type="datetime-local"
                                            name="date"
                                            value={format(parseISO(editFormData.date), "yyyy-MM-dd'T'HH:mm")}
                                            onChange={handleInputChange}
                                            className="bg-gray-700 border border-gray-600 text-white rounded-md p-1 w-full"
                                        />
                                    </td>
                                    <td className="px-6 py-4">
                                        <input
                                            type="number"
                                            name="weight"
                                            step="0.1"
                                            value={editFormData.weight}
                                            onChange={handleInputChange}
                                            className="bg-gray-700 border border-gray-600 text-white rounded-md p-1 w-24"
                                        />
                                    </td>
                                    <td className="px-6 py-4">
                                        <textarea
                                            name="note"
                                            value={editFormData.note}
                                            onChange={handleInputChange}
                                            className="bg-gray-700 border border-gray-600 text-white rounded-md p-1 w-full"
                                            rows={1}
                                        />
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end items-center space-x-2">
                                            <button onClick={handleSaveClick} className="p-2 text-green-400 hover:text-green-300"><CheckIcon className="w-5 h-5"/></button>
                                            <button onClick={handleCancelClick} className="p-2 text-red-400 hover:text-red-300"><XMarkIcon className="w-5 h-5"/></button>
                                        </div>
                                    </td>
                                </>
                            ) : (
                                <>
                                    <td className="px-6 py-4 font-medium whitespace-nowrap">{format(new Date(entry.date), 'MMM d, yyyy HH:mm')}</td>
                                    <td className="px-6 py-4">{entry.weight.toFixed(1)}</td>
                                    <td className="px-6 py-4 max-w-xs truncate">{entry.note || '-'}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end items-center space-x-2">
                                            <button onClick={() => handleEditClick(entry)} className="p-2 text-sky-400 hover:text-sky-300 transition-colors"><PencilIcon className="w-5 h-5"/></button>
                                            <button onClick={() => onDelete(entry.id)} className="p-2 text-red-500 hover:text-red-400 transition-colors"><TrashIcon className="w-5 h-5"/></button>
                                        </div>
                                    </td>
                                </>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default WeightTable;
