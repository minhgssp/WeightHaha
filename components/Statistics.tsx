import React, { useMemo } from 'react';
import { WeightEntry, WeightGoal } from '../types';
import { parseISO, differenceInDays } from 'date-fns';

interface StatisticsProps {
    data: WeightEntry[];
    goal: WeightGoal | null;
}

const StatItem: React.FC<{label: string; value: string | number; unit?: string; className?: string}> = ({label, value, unit, className = ''}) => (
    <div className={`flex justify-between items-baseline text-sm ${className}`}>
        <span className="text-gray-400">{label}</span>
        <span className="font-semibold text-gray-100">{value} {unit}</span>
    </div>
);

const Statistics: React.FC<StatisticsProps> = ({ data, goal }) => {
    const stats = useMemo(() => {
        if (data.length === 0) return null;
        if (data.length < 2) {
            const singleWeight = data[0].weight;
            return {
                avg: singleWeight, max: singleWeight, min: singleWeight, trend: 'N/A',
                changeRate: 'N/A'
            };
        }

        const weights = data.map(d => d.weight);
        const avg = weights.reduce((a, b) => a + b, 0) / weights.length;
        const max = Math.max(...weights);
        const min = Math.min(...weights);
        
        const first = data[0].weight;
        const last = data[data.length - 1].weight;
        let trend = 'Stable';
        if (last > first) trend = 'Gaining';
        if (last < first) trend = 'Losing';

        let changeRate: string | number = 'N/A';
        const firstEntry = data[0];
        const lastEntry = data[data.length - 1];
        const weightChange = lastEntry.weight - firstEntry.weight;
        const daysDiff = differenceInDays(parseISO(lastEntry.date), parseISO(firstEntry.date));
        
        if (daysDiff > 0) {
            changeRate = (weightChange / daysDiff).toFixed(2);
        } else if (weightChange !== 0 && daysDiff === 0) {
             changeRate = 'Multiple entries in one day';
        }
        
        return { avg, max, min, trend, changeRate };
    }, [data]);
    
    const goalStats = useMemo(() => {
        if (!goal || data.length === 0) return null;
        
        const lastWeight = data[data.length - 1].weight;
        const weightToGo = lastWeight - goal.targetWeight;
        const daysRemaining = differenceInDays(parseISO(goal.targetDate), new Date());
        
        let requiredPace: string | number = 'N/A';
        if (daysRemaining > 0) {
            requiredPace = (weightToGo / daysRemaining).toFixed(2);
        } else if (weightToGo > 0) {
            requiredPace = 'Target date passed';
        } else {
             requiredPace = 'Goal reached!';
        }
        
        return {
            weightToGo,
            daysRemaining,
            requiredPace
        };
    }, [goal, data]);

    if (!stats) {
        return <p className="text-gray-500 text-center">No data available for the selected range.</p>;
    }

    return (
        <div className="space-y-3">
            <StatItem label="Average" value={stats.avg.toFixed(2)} unit="kg" />
            <StatItem label="Highest" value={stats.max.toFixed(2)} unit="kg" />
            <StatItem label="Lowest" value={stats.min.toFixed(2)} unit="kg" />
            <StatItem label="Overall Trend" value={stats.trend} />
            <hr className="border-gray-700 my-4"/>
            <p className="text-sm font-semibold text-gray-300">Rate of Change</p>
            <p className="text-xs text-gray-500">Calculated over the selected time period.</p>
            <StatItem label="Change Rate" value={stats.changeRate} unit={typeof stats.changeRate === 'string' ? '' : 'kg/day'} />
            
            {goalStats && (
                <>
                    <hr className="border-gray-700 my-4"/>
                    <p className="text-sm font-semibold text-gray-300">Goal Progress</p>
                     <StatItem label="Target Weight" value={goal!.targetWeight.toFixed(2)} unit="kg" />
                     <StatItem 
                        label="Weight to Go" 
                        value={goalStats.weightToGo.toFixed(2)} 
                        unit="kg"
                        className={goalStats.weightToGo <= 0 ? 'text-green-400' : ''}
                    />
                     <StatItem label="Days Remaining" value={Math.max(0, goalStats.daysRemaining)} />
                     <StatItem label="Required Pace" value={goalStats.requiredPace} unit={typeof goalStats.requiredPace === 'string' ? '' : 'kg/day'} />
                </>
            )}
        </div>
    );
};

export default Statistics;