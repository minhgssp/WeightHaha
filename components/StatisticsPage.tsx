import React from 'react';
import { WeightEntry, WeightGoal } from '../types';
import Statistics from './Statistics';
import { ChartPieIcon } from '@heroicons/react/24/outline';

interface StatisticsPageProps {
    data: WeightEntry[];
    goal: WeightGoal | null;
}

const StatisticsPage: React.FC<StatisticsPageProps> = ({ data, goal }) => {
    return (
        <div className="py-4 space-y-6">
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 max-w-2xl mx-auto">
                 <h2 className="text-2xl font-semibold mb-6 flex items-center text-sky-400">
                    <ChartPieIcon className="w-7 h-7 mr-3"/>
                    Statistical Analysis
                 </h2>
                 <Statistics data={data} goal={goal} />
            </div>
            {/* Additional charts or statistical modules can be added here in the future */}
        </div>
    );
};

export default StatisticsPage;