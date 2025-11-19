import React, { useState, useEffect } from 'react';
import { WeightGoal } from '../types';
import { format, parseISO } from 'date-fns';
import { useNotification } from '../context/NotificationContext';

interface GoalSetterProps {
    goal: WeightGoal | null;
    onSetGoal: (goal: WeightGoal) => void;
    onClearGoal: () => void;
}

const GoalSetter: React.FC<GoalSetterProps> = ({ goal, onSetGoal, onClearGoal }) => {
    const { addNotification } = useNotification();
    const [targetWeight, setTargetWeight] = useState('');
    const [targetDate, setTargetDate] = useState('');

    useEffect(() => {
        if (goal) {
            setTargetWeight(goal.targetWeight.toString());
            setTargetDate(goal.targetDate);
        } else {
            setTargetWeight('');
            setTargetDate('');
        }
    }, [goal]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const weight = parseFloat(targetWeight);
        if (weight > 0 && targetDate) {
            onSetGoal({ targetWeight: weight, targetDate });
            addNotification(goal ? 'Goal updated!' : 'Goal set!', 'success');
        } else {
            addNotification('Please enter a valid target weight and select a date.', 'error');
        }
    };
    
    const handleClear = () => {
        onClearGoal();
        addNotification('Goal cleared.', 'info');
    }

    const today = format(new Date(), 'yyyy-MM-dd');

    return (
        <div className="space-y-4">
            {goal && (
                <div className="text-center bg-gray-800/50 p-3 rounded-lg">
                    <p className="text-sm text-gray-400">Current Goal:</p>
                    <p className="font-semibold text-lg text-sky-400">
                        {goal.targetWeight} kg by {format(parseISO(goal.targetDate), 'MMM d, yyyy')}
                    </p>
                </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="target-weight" className="block text-sm font-medium text-gray-400 mb-1">Target Weight (kg)</label>
                    <input
                        id="target-weight"
                        type="number"
                        step="0.1"
                        placeholder="e.g. 65.0"
                        value={targetWeight}
                        onChange={(e) => setTargetWeight(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md p-2 focus:ring-sky-500 focus:border-sky-500"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="target-date" className="block text-sm font-medium text-gray-400 mb-1">Target Date</label>
                    <input
                        id="target-date"
                        type="date"
                        value={targetDate}
                        min={today}
                        onChange={(e) => setTargetDate(e.target.value)}
                        className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md p-2 focus:ring-sky-500 focus:border-sky-500"
                        required
                    />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                    <button
                        type="submit"
                        className="flex-1 w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200"
                    >
                        {goal ? 'Update Goal' : 'Set Goal'}
                    </button>
                    {goal && (
                         <button
                            type="button"
                            onClick={handleClear}
                            className="flex-1 w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200"
                        >
                            Clear Goal
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
};

export default GoalSetter;