import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceArea, LabelList } from 'recharts';
import { WeightEntry, WeightGoal } from '../types';
import { format, parseISO } from 'date-fns';

interface WeightChartProps {
    data: WeightEntry[];
    goal: WeightGoal | null;
    startEntry: WeightEntry | null;
    showTrendline: boolean;
    showWeightLabels: boolean;
    highlightWeightGain: boolean;
}

const WeightChart: React.FC<WeightChartProps> = ({ data, goal, startEntry, showTrendline, showWeightLabels, highlightWeightGain }) => {
    if (data.length === 0) {
        return <div className="flex items-center justify-center h-full text-gray-500">No data to display. Add an entry to get started!</div>;
    }

    const chartData = data.map(entry => ({
        ...entry,
        date: new Date(entry.date).getTime(),
        weight: Number(entry.weight)
    }));
    
    const calculateTrendline = () => {
        if (data.length < 2) return [];
        const n = data.length;
        let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
        chartData.forEach(({ date, weight }) => {
            sumX += date;
            sumY += weight;
            sumXY += date * weight;
            sumX2 += date * date;
        });

        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        return chartData.map(d => ({
            date: d.date,
            trend: slope * d.date + intercept
        }));
    };
    
    const goalLineData = goal && startEntry ? [
        { date: new Date(startEntry.date).getTime(), goalPath: startEntry.weight },
        { date: parseISO(goal.targetDate).getTime(), goalPath: goal.targetWeight }
    ] : [];

    const trendlineData = showTrendline ? calculateTrendline() : [];

    // Fix: Used React.ReactElement instead of JSX.Element to resolve namespace error.
    const weightGainAreas = highlightWeightGain && chartData.length > 1 ? chartData.slice(1).reduce((acc: React.ReactElement[], current, index) => {
        const previous = chartData[index];
        if (current.weight > previous.weight) {
            acc.push(<ReferenceArea key={index} x1={previous.date} x2={current.date} stroke="none" fill="red" fillOpacity={0.1} />);
        }
        return acc;
    }, []) : null;


    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                    dataKey="date" 
                    type="number" 
                    domain={['dataMin', 'dataMax']} 
                    tickFormatter={(unixTime) => format(new Date(unixTime), 'MMM d')}
                    stroke="#9ca3af"
                    angle={-30}
                    textAnchor="end"
                    height={50}
                />
                <YAxis 
                    domain={['dataMin - 2', 'dataMax + 2']} 
                    stroke="#9ca3af"
                    label={{ value: 'Weight (kg)', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
                />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem' }}
                    labelFormatter={(unixTime) => format(new Date(unixTime), 'MMM d, yyyy HH:mm')}
                    formatter={(value: number, name: string) => [`${value.toFixed(1)} kg`, name.charAt(0).toUpperCase() + name.slice(1)]}
                />
                <Legend wrapperStyle={{ color: '#9ca3af' }}/>
                {weightGainAreas}
                <Line type="monotone" dataKey="weight" stroke="#38bdf8" strokeWidth={2} dot={{ r: 4, fill: '#38bdf8' }} activeDot={{ r: 6 }}>
                  {showWeightLabels && <LabelList dataKey="weight" position="top" formatter={(value: number) => value.toFixed(1)} fill="#9ca3af" fontSize={12} />}
                </Line>
                {showTrendline && <Line type="monotone" dataKey="trend" data={trendlineData} stroke="#f43f5e" strokeWidth={2} dot={false} name="Trendline" />}
                {goal && <Line dataKey="goalPath" data={goalLineData} stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Goal Path" />}
            </LineChart>
        </ResponsiveContainer>
    );
};

export default WeightChart;