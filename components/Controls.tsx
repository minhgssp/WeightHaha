import React from 'react';
import { TimeRange } from '../types';

interface ControlsProps {
    showTrendline: boolean;
    onToggleTrendline: (show: boolean) => void;
    showWeightLabels: boolean;
    onToggleWeightLabels: (show: boolean) => void;
    highlightWeightGain: boolean;
    onToggleHighlightWeightGain: (show: boolean) => void;
    timeRange: TimeRange;
    onSetTimeRange: (range: TimeRange) => void;
    customStartDate: string;
    onSetCustomStartDate: (date: string) => void;
    customEndDate: string;
    onSetCustomEndDate: (date: string) => void;
}

const ControlCheckbox: React.FC<{
    id: string;
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}> = ({ id, label, checked, onChange }) => (
    <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-gray-300">{label}</label>
        <label htmlFor={id} className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" id={id} className="sr-only peer" checked={checked} onChange={(e) => onChange(e.target.checked)} />
            <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-focus:ring-2 peer-focus:ring-sky-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-600"></div>
        </label>
    </div>
);

const Controls: React.FC<ControlsProps> = (props) => {
    return (
        <div className="space-y-4">
            <p className="text-gray-400 text-sm font-semibold">Chart Settings</p>
            <ControlCheckbox id="show-trendline" label="Show Trendline" checked={props.showTrendline} onChange={props.onToggleTrendline} />
            <ControlCheckbox id="show-labels" label="Show Weight Labels" checked={props.showWeightLabels} onChange={props.onToggleWeightLabels} />
            <ControlCheckbox id="highlight-gain" label="Highlight Weight Gain" checked={props.highlightWeightGain} onChange={props.onToggleHighlightWeightGain} />
            
            <div className="pt-2 space-y-2">
                 <label htmlFor="time-range" className="block text-sm font-medium text-gray-300">Time Range</label>
                 <select
                    id="time-range"
                    value={props.timeRange}
                    onChange={(e) => props.onSetTimeRange(e.target.value as TimeRange)}
                    className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md p-2 focus:ring-sky-500 focus:border-sky-500"
                >
                    <option value="all">All Time</option>
                    <option value="1w">Last 1 Week</option>
                    <option value="2w">Last 2 Weeks</option>
                    <option value="4w">Last 4 Weeks</option>
                    <option value="6w">Last 6 Weeks</option>
                    <option value="custom">Custom Range</option>
                </select>
            </div>
            {props.timeRange === 'custom' && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-800">
                    <div>
                        <label htmlFor="start-date" className="block text-sm font-medium text-gray-400 mb-1">Start Date</label>
                        <input
                            id="start-date"
                            type="date"
                            value={props.customStartDate}
                            onChange={(e) => props.onSetCustomStartDate(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md p-2 focus:ring-sky-500 focus:border-sky-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="end-date" className="block text-sm font-medium text-gray-400 mb-1">End Date</label>
                        <input
                            id="end-date"
                            type="date"
                            value={props.customEndDate}
                            onChange={(e) => props.onSetCustomEndDate(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md p-2 focus:ring-sky-500 focus:border-sky-500"
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Controls;