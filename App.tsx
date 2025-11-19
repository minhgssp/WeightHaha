import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { WeightEntry, WeightGoal, TimeRange, AuthState, Page, MobileTab } from './types';
import useDataManager from './hooks/useDataManager';
import useChatbot from './hooks/useChatbot';
import useLocalStorage from './hooks/useLocalStorage';
import { useNotification } from './context/NotificationContext';

import Login from './components/Login';
import WeightChart from './components/WeightChart';
import WeightTable from './components/WeightTable';
import InputForm from './components/InputForm';
import StatisticsPage from './components/StatisticsPage';
import Controls from './components/Controls';
import Chatbot from './components/Chatbot';
import GoalSetter from './components/GoalSetter';
import ApiKeyManager from './components/ApiKeyManager';

import { subWeeks, isAfter, format, startOfDay, endOfDay, parseISO, isValid, isBefore } from 'date-fns';
import { PlusCircleIcon, ChartBarIcon, TableCellsIcon, AdjustmentsHorizontalIcon, ChatBubbleOvalLeftEllipsisIcon, ChartPieIcon, HomeIcon, XMarkIcon, TrophyIcon, Cog6ToothIcon, ArrowDownTrayIcon, ArrowLeftOnRectangleIcon } from '@heroicons/react/24/outline';
import { ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from '@heroicons/react/24/solid';

const App: React.FC = () => {
    const [authState, setAuthState] = useState<AuthState>(() => {
        const savedState = window.localStorage.getItem('weighthaha_auth_state');
        if (savedState === 'guest' || savedState === 'premium') {
            return savedState;
        }
        return 'pending';
    });
    
    useEffect(() => {
        if (authState === 'pending') {
            window.localStorage.removeItem('weighthaha_auth_state');
        } else {
            window.localStorage.setItem('weighthaha_auth_state', authState);
        }
    }, [authState]);
    
    // --- Data Management ---
    const { 
        data, 
        goal, 
        setData, 
        setGoal, 
        isLoading: isDataLoading, 
        error: dataError 
    } = useDataManager(authState);

    const { addNotification } = useNotification();
    
    // --- API Key Management (3-Layer) ---
    const [localApiKey, setLocalApiKey] = useLocalStorage<string | null>('weighthaha_api_key', null); // Layer 1
    const [defaultApiKey, setDefaultApiKey] = useState<string | null>(null); // Layer 2
    
    useEffect(() => {
        if (authState !== 'pending') {
            const fetchDefaultKey = async () => {
                try {
                    const response = await fetch(`/api/keys?mode=${authState}`);
                    if (response.ok) {
                        const { apiKey } = await response.json();
                        setDefaultApiKey(apiKey || null);
                    } else {
                        setDefaultApiKey(null);
                    }
                } catch (error) {
                    console.error("Failed to fetch default API key:", error);
                    setDefaultApiKey(null);
                }
            };
            fetchDefaultKey();
        }
    }, [authState]);
    
    const currentApiKey = useMemo(() => localApiKey || defaultApiKey, [localApiKey, defaultApiKey]); // Final Key

    // --- UI State ---
    const [activeTab, setActiveTab] = useState<'chart' | 'journal'>('chart');
    const [mobileTab, setMobileTab] = useState<MobileTab>('home');
    const [currentPage, setCurrentPage] = useState<Page>('dashboard');
    const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
    const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true);
    const [showMobileControls, setShowMobileControls] = useState(false);

    // --- Data Filtering and Display State ---
    const [showTrendline, setShowTrendline] = useState(false);
    const [showWeightLabels, setShowWeightLabels] = useState(false);
    const [highlightWeightGain, setHighlightWeightGain] = useState(false);
    const [timeRange, setTimeRange] = useState<TimeRange>('all');
    const [customStartDate, setCustomStartDate] = useState<string>('');
    const [customEndDate, setCustomEndDate] = useState<string>('');
    
    const handleLoginSuccess = useCallback((state: AuthState) => {
        setAuthState(state);
    }, []);

    const handleLogout = () => {
        setAuthState('pending');
        // Clear session-specific state if needed
        setDefaultApiKey(null);
    };

    const sortedData = useMemo(() => {
        return [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [data]);
    
    const addWeightEntry = useCallback((entry: Omit<WeightEntry, 'id'>) => {
        const newEntry: WeightEntry = { ...entry, id: new Date().toISOString() + Math.random() };
        setData(prevData => [...prevData, newEntry]);
        if (window.innerWidth < 1024) {
            setMobileTab('home');
        }
        addNotification('Entry added successfully!', 'success');
    }, [setData, addNotification]);

    const updateWeightEntry = useCallback((updatedEntry: WeightEntry) => {
        setData(prevData => prevData.map(entry => entry.id === updatedEntry.id ? updatedEntry : entry));
        addNotification('Entry updated!', 'success');
    }, [setData, addNotification]);

    const deleteWeightEntry = useCallback((id: string) => {
        setData(prevData => prevData.filter(entry => entry.id !== id));
        addNotification('Entry deleted.', 'info');
    }, [setData, addNotification]);
    
    const deleteEntriesByDateRange = useCallback((startDate?: string, endDate?: string): string => {
        if (!startDate && !endDate) {
            return "Error: A start date or an end date must be provided.";
        }
        const start = startDate ? startOfDay(parseISO(startDate)) : null;
        const end = endDate ? endOfDay(parseISO(endDate)) : null;

        const entriesToDeleteIDs = new Set<string>();
        data.forEach(entry => {
            const entryDate = new Date(entry.date);
            const afterStart = start ? !isBefore(entryDate, start) : true;
            const beforeEnd = end ? !isAfter(entryDate, end) : true;
            
            if (afterStart && beforeEnd) {
                entriesToDeleteIDs.add(entry.id);
            }
        });
        
        if (entriesToDeleteIDs.size === 0) {
             return "No entries found in the specified date range to delete.";
        }
        
        setData(prevData => prevData.filter(entry => !entriesToDeleteIDs.has(entry.id)));
        const message = `Successfully deleted ${entriesToDeleteIDs.size} entries.`;
        addNotification(message, 'success');
        return message;
    }, [data, setData, addNotification]);

    const handleExportCSV = useCallback(() => {
        if (sortedData.length === 0) {
            addNotification("No data to export.", "warning");
            return;
        }

        const headers = ['id', 'date', 'weight', 'note'];
        const csvRows = [headers.join(',')];

        sortedData.forEach(entry => {
            const values = [
                entry.id,
                entry.date,
                entry.weight,
                `"${(entry.note || '').replace(/"/g, '""')}"`
            ];
            csvRows.push(values.join(','));
        });

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'weight_tracker_export.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        addNotification("CSV export started.", "success");
    }, [sortedData, addNotification]);

    const aiFunctions = useMemo(() => ({
        addWeight: (date: string, weight: number, note: string) => {
            const entryDate = date && isValid(parseISO(date)) ? new Date(date) : new Date();
            addWeightEntry({ date: entryDate.toISOString(), weight, note: note || '' });
            return `Successfully added weight entry: ${weight}kg on ${format(entryDate, 'MMM d, yyyy HH:mm')}.`;
        },
        deleteLatestEntry: () => {
            const latestEntry = sortedData.length > 0 ? sortedData[sortedData.length - 1] : null;
            if (latestEntry) {
                deleteWeightEntry(latestEntry.id);
                return `Successfully deleted the latest entry from ${format(new Date(latestEntry.date), 'MMM d')}.`;
            }
            return "There are no entries to delete.";
        },
        deleteEntriesByDateRange: deleteEntriesByDateRange,
        updateLatestEntry: (weight?: number, note?: string) => {
            const latestEntry = sortedData.length > 0 ? sortedData[sortedData.length - 1] : null;
            if (latestEntry) {
                const updatedEntry = { ...latestEntry };
                if (weight !== undefined) updatedEntry.weight = weight;
                if (note !== undefined) updatedEntry.note = note;
                updateWeightEntry(updatedEntry);
                return `Successfully updated the latest entry.`;
            }
            return "There are no entries to update.";
        },
        getWeightStatistics: (startDate?: string, endDate?: string) => {
            const start = startDate && isValid(parseISO(startDate)) ? startOfDay(parseISO(startDate)) : null;
            const end = endDate && isValid(parseISO(endDate)) ? endOfDay(parseISO(endDate)) : null;

            const relevantData = sortedData.filter(entry => {
                const entryDate = new Date(entry.date);
                if (start && isAfter(start, entryDate)) return false;
                if (end && isAfter(entryDate, end)) return false;
                return true;
            });
            
            if (relevantData.length < 1) {
                return "No data found for the specified period.";
            }

            const weights = relevantData.map(d => d.weight);
            const firstEntry = relevantData[0];
            const lastEntry = relevantData[relevantData.length - 1];
            
            const stats = {
                period: `${start ? format(start, 'MMM d, yyyy') : 'start'} to ${end ? format(end, 'MMM d, yyyy') : 'end'}`,
                entryCount: relevantData.length,
                averageWeight: (weights.reduce((a, b) => a + b, 0) / weights.length).toFixed(2),
                highestWeight: Math.max(...weights).toFixed(2),
                lowestWeight: Math.min(...weights).toFixed(2),
                startingWeight: firstEntry.weight.toFixed(2),
                endingWeight: lastEntry.weight.toFixed(2),
                totalChange: (lastEntry.weight - firstEntry.weight).toFixed(2),
                trend: lastEntry.weight > firstEntry.weight ? 'Gaining' : (lastEntry.weight < firstEntry.weight ? 'Losing' : 'Stable'),
            };
            return JSON.stringify(stats);
        },
        findEntriesByNoteKeyword: (keyword: string) => {
            if (!keyword) return "Please provide a keyword to search for.";
            const lowercasedKeyword = keyword.toLowerCase();
            const matchingEntries = sortedData.filter(entry => entry.note && entry.note.toLowerCase().includes(lowercasedKeyword));

            if (matchingEntries.length === 0) {
                return `No entries found with the keyword "${keyword}".`;
            }
            
            const summary = matchingEntries.map(entry => ({
                date: format(new Date(entry.date), 'MMM d, yyyy'),
                weight: entry.weight,
                note: entry.note
            }));

            return JSON.stringify({
                keyword,
                matchCount: matchingEntries.length,
                entries: summary
            });
        }
    }), [sortedData, addWeightEntry, deleteWeightEntry, updateWeightEntry, deleteEntriesByDateRange]);
    
    const { messages, sendMessage, isLoading: isChatLoading } = useChatbot(aiFunctions, currentApiKey);

    const dateFilteredData = useMemo(() => {
        if (timeRange === 'all') return sortedData;

        if (timeRange === 'custom') {
            const start = customStartDate ? startOfDay(parseISO(customStartDate)) : null;
            const end = customEndDate ? endOfDay(parseISO(customEndDate)) : null;
            return sortedData.filter(entry => {
                const entryDate = new Date(entry.date);
                if (start && isAfter(start, entryDate)) return false;
                if (end && isAfter(entryDate, end)) return false;
                return true;
            });
        }

        const now = new Date();
        let startDate: Date;
        switch (timeRange) {
            case '1w': startDate = subWeeks(now, 1); break;
            case '2w': startDate = subWeeks(now, 2); break;
            case '4w': startDate = subWeeks(now, 4); break;
            case '6w': startDate = subWeeks(now, 6); break;
            default: return sortedData;
        }
        return sortedData.filter(entry => isAfter(new Date(entry.date), startDate));
    }, [sortedData, timeRange, customStartDate, customEndDate]);
    
    if (authState === 'pending') {
        return <Login onLoginSuccess={handleLoginSuccess} />;
    }

    if (isDataLoading) {
         return <div className="h-screen bg-gray-950 flex items-center justify-center text-gray-400">Loading your data...</div>;
    }
    
    if (dataError) {
         return <div className="h-screen bg-gray-950 flex items-center justify-center text-red-400">Error: {dataError}</div>;
    }

    const DesktopTabButton: React.FC<{tabName: 'chart' | 'journal', label: string, icon: React.ReactNode}> = ({tabName, label, icon}) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`flex items-center justify-center w-full px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                activeTab === tabName
                ? 'bg-sky-600 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
            }`}
        >
            {icon}
            {label}
        </button>
    );
    
    const TopMenuButton: React.FC<{pageName: Page, label: string, icon: React.ReactNode}> = ({pageName, label, icon}) => (
         <button
            onClick={() => setCurrentPage(pageName)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                currentPage === pageName
                ? 'bg-sky-600 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
            }`}
        >
            {icon}
            {label}
        </button>
    );

    const MobileTabButton: React.FC<{
        tabName: MobileTab;
        label: string;
        icon: React.ReactNode;
    }> = ({ tabName, label, icon }) => (
        <button
            onClick={() => setMobileTab(tabName)}
            className={`flex flex-col items-center justify-center w-full p-1 rounded-md transition-colors text-xs ${
                mobileTab === tabName ? 'text-sky-400' : 'text-gray-400 hover:text-sky-400'
            }`}
            aria-current={mobileTab === tabName}
        >
            {icon}
            <span>{label}</span>
        </button>
    );
    
    const dashboardContent = (
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-gray-800 flex-grow flex flex-col">
            <div className="grid grid-cols-2 gap-2 mb-4 bg-gray-900 p-1 rounded-lg">
               <DesktopTabButton tabName="chart" label="Weight Chart" icon={<ChartBarIcon className="w-5 h-5 mr-2"/>} />
               <DesktopTabButton tabName="journal" label="Journal" icon={<TableCellsIcon className="w-5 h-5 mr-2"/>} />
            </div>
            <div className="flex-grow h-0">
                 {activeTab === 'chart' && (
                    <WeightChart 
                        data={dateFilteredData}
                        goal={goal}
                        startEntry={sortedData.length > 0 ? sortedData[0] : null}
                        showTrendline={showTrendline}
                        showWeightLabels={showWeightLabels}
                        highlightWeightGain={highlightWeightGain}
                    />
                )}
                {activeTab === 'journal' && (
                    <div className="h-full flex flex-col">
                         <div className="flex-shrink-0 p-2 flex justify-end">
                            <button
                                onClick={handleExportCSV}
                                className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors bg-gray-700 text-gray-200 hover:bg-gray-600"
                            >
                                <ArrowDownTrayIcon className="w-4 h-4" />
                                Export CSV
                            </button>
                        </div>
                        <div className="flex-grow h-0 overflow-y-auto">
                            <WeightTable 
                                data={sortedData} 
                                onUpdate={updateWeightEntry} 
                                onDelete={deleteWeightEntry} 
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    const controlsComponent = (
        <Controls
            showTrendline={showTrendline}
            onToggleTrendline={setShowTrendline}
            showWeightLabels={showWeightLabels}
            onToggleWeightLabels={setShowWeightLabels}
            highlightWeightGain={highlightWeightGain}
            onToggleHighlightWeightGain={setHighlightWeightGain}
            timeRange={timeRange}
            onSetTimeRange={setTimeRange}
            customStartDate={customStartDate}
            onSetCustomStartDate={setCustomStartDate}
            customEndDate={customEndDate}
            onSetCustomEndDate={setCustomEndDate}
        />
    );

    return (
        <div className="h-screen bg-gray-950 text-gray-200 font-sans flex flex-col overflow-hidden">
            <header className="hidden lg:flex items-center justify-between bg-gray-900/80 backdrop-blur-sm border-b border-gray-800 p-2 pl-4 text-white">
                <div className="flex items-center gap-2">
                    <img src="/vite.svg" alt="logo" className="w-6 h-6"/>
                     <h1 className="text-xl font-bold">Weight Tracker</h1>
                     <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${authState === 'premium' ? 'bg-amber-500 text-amber-950' : 'bg-sky-500 text-sky-950'}`}>
                         {authState.charAt(0).toUpperCase() + authState.slice(1)}
                     </span>
                </div>
                 <div className="flex items-center gap-2">
                    <TopMenuButton pageName="dashboard" label="Dashboard" icon={<HomeIcon className="w-5 h-5"/>} />
                    <TopMenuButton pageName="statistics" label="Analysis" icon={<ChartPieIcon className="w-5 h-5"/>} />
                    <TopMenuButton pageName="settings" label="Settings" icon={<Cog6ToothIcon className="w-5 h-5"/>} />
                </div>
                <div className="flex items-center gap-2">
                     <button onClick={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)} className="p-2 rounded-md hover:bg-gray-700 transition-colors" title={isLeftSidebarOpen ? 'Collapse Left Sidebar' : 'Expand Left Sidebar'}>
                        <ChevronDoubleLeftIcon className={`w-5 h-5 transition-transform ${isLeftSidebarOpen ? '' : 'rotate-180'}`} />
                     </button>
                      <button onClick={() => setIsRightSidebarOpen(!isRightSidebarOpen)} className="p-2 rounded-md hover:bg-gray-700 transition-colors" title={isRightSidebarOpen ? 'Collapse Right Sidebar' : 'Expand Right Sidebar'}>
                        <ChatBubbleOvalLeftEllipsisIcon className="w-5 h-5" />
                     </button>
                </div>
            </header>
            
            <div className="hidden lg:flex flex-1 overflow-hidden">
                {isLeftSidebarOpen && (
                    <aside className="w-80 xl:w-96 p-4 space-y-6 overflow-y-auto border-r border-gray-800 bg-gray-950 flex-shrink-0">
                         <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
                            <h2 className="text-xl font-semibold mb-4 flex items-center"><PlusCircleIcon className="w-6 h-6 mr-2 text-sky-400"/>Add New Entry</h2>
                            <InputForm onAdd={addWeightEntry} />
                        </div>
                         <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
                            <h2 className="text-xl font-semibold mb-4 flex items-center"><AdjustmentsHorizontalIcon className="w-6 h-6 mr-2 text-sky-400"/>Display Options</h2>
                            {controlsComponent}
                        </div>
                    </aside>
                )}

                <main className="flex-1 overflow-y-auto p-4 flex flex-col items-center">
                    {currentPage === 'dashboard' && <div className="w-full h-full flex flex-col">{dashboardContent}</div>}
                    {currentPage === 'statistics' && <StatisticsPage data={dateFilteredData} goal={goal} />}
                    {currentPage === 'settings' && (
                        <div className="py-4 space-y-6 max-w-2xl w-full">
                            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
                                <h2 className="text-2xl font-semibold mb-6 flex items-center text-sky-400">
                                    <TrophyIcon className="w-7 h-7 mr-3"/>
                                    Goal Setting
                                </h2>
                                <GoalSetter goal={goal} onSetGoal={setGoal} onClearGoal={() => setGoal(null)} />
                            </div>
                            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
                                <h2 className="text-2xl font-semibold mb-6 flex items-center text-sky-400">
                                    <Cog6ToothIcon className="w-7 h-7 mr-3"/>
                                    API Key Settings
                                </h2>
                                <ApiKeyManager apiKey={localApiKey} onSetApiKey={setLocalApiKey} />
                            </div>
                             <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
                                <h2 className="text-2xl font-semibold mb-6 flex items-center text-red-400">
                                    <ArrowLeftOnRectangleIcon className="w-7 h-7 mr-3"/>
                                    Account
                                </h2>
                                <button onClick={handleLogout} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                                    Logout
                                </button>
                                <p className="text-xs text-gray-500 mt-2 text-center">
                                    You are currently logged in as a {authState} user.
                                </p>
                             </div>
                        </div>
                    )}
                </main>

                {isRightSidebarOpen && (
                     <aside className="w-80 xl:w-96 h-full p-4 border-l border-gray-800 bg-gray-950 flex-shrink-0">
                         <Chatbot 
                            messages={messages}
                            onSendMessage={sendMessage}
                            isLoading={isChatLoading}
                            apiKeyIsSet={!!currentApiKey}
                        />
                    </aside>
                )}
            </div>

            <div className="lg:hidden flex flex-col h-screen">
                <header className="flex-shrink-0 bg-gray-900/80 backdrop-blur-sm border-b border-gray-800 p-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-600">
                            Weight Tracker
                        </h1>
                         <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${authState === 'premium' ? 'bg-amber-500 text-amber-950' : 'bg-sky-500 text-sky-950'}`}>
                            {authState}
                        </span>
                    </div>
                    {mobileTab === 'home' && (
                        <button 
                            onClick={() => setShowMobileControls(true)} 
                            className="p-1.5 text-gray-300 rounded-md hover:bg-gray-700 transition-colors"
                            aria-label="Display Options"
                        >
                            <AdjustmentsHorizontalIcon className="w-6 h-6" />
                        </button>
                    )}
                </header>
                <main className="flex-1 overflow-y-auto p-4">
                    <div className="h-full">
                        {mobileTab === 'home' && (
                            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-4 border border-gray-800 h-full flex flex-col">
                                <div className="grid grid-cols-2 gap-2 mb-4 bg-gray-900 p-1 rounded-lg">
                                    <DesktopTabButton tabName="chart" label="Chart" icon={<ChartBarIcon className="w-5 h-5 mr-2"/>} />
                                    <DesktopTabButton tabName="journal" label="Journal" icon={<TableCellsIcon className="w-5 h-5 mr-2"/>} />
                                </div>
                                <div className="flex-grow h-0">
                                    {activeTab === 'chart' && <WeightChart data={dateFilteredData} goal={goal} startEntry={sortedData.length > 0 ? sortedData[0] : null} showTrendline={showTrendline} showWeightLabels={showWeightLabels} highlightWeightGain={highlightWeightGain} />}
                                    {activeTab === 'journal' && (
                                         <div className="h-full flex flex-col">
                                             <div className="flex-shrink-0 p-2 flex justify-end">
                                                <button
                                                    onClick={handleExportCSV}
                                                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors bg-gray-700 text-gray-200 hover:bg-gray-600"
                                                >
                                                    <ArrowDownTrayIcon className="w-4 h-4" />
                                                    Export CSV
                                                </button>
                                            </div>
                                            <div className="flex-grow h-0 overflow-y-auto"><WeightTable data={sortedData} onUpdate={updateWeightEntry} onDelete={deleteWeightEntry} /></div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {mobileTab === 'add' && (
                            <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
                                <h2 className="text-xl font-semibold mb-4 flex items-center"><PlusCircleIcon className="w-6 h-6 mr-2 text-sky-400"/>Add New Entry</h2>
                                <InputForm onAdd={addWeightEntry} />
                            </div>
                        )}

                        {mobileTab === 'analyze' && (
                           <StatisticsPage data={dateFilteredData} goal={goal} />
                        )}
                        
                        {mobileTab === 'chat' && (
                            <div className="h-full">
                                <Chatbot messages={messages} onSendMessage={sendMessage} isLoading={isChatLoading} apiKeyIsSet={!!currentApiKey} />
                            </div>
                        )}

                        {mobileTab === 'settings' && (
                            <div className="space-y-6">
                                <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
                                    <h2 className="text-xl font-semibold mb-4 flex items-center"><TrophyIcon className="w-6 h-6 mr-2 text-sky-400"/>Your Goal</h2>
                                    <GoalSetter goal={goal} onSetGoal={setGoal} onClearGoal={() => setGoal(null)} />
                                </div>
                                <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
                                    <h2 className="text-xl font-semibold mb-4 flex items-center"><Cog6ToothIcon className="w-6 h-6 mr-2 text-sky-400"/>API Key</h2>
                                    <ApiKeyManager apiKey={localApiKey} onSetApiKey={setLocalApiKey} />
                                </div>
                                <div className="bg-gray-900/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800">
                                    <h2 className="text-xl font-semibold mb-4 flex items-center text-red-400"><ArrowLeftOnRectangleIcon className="w-6 h-6 mr-2"/>Account</h2>
                                     <button onClick={handleLogout} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                                        Logout
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
                 <nav className="flex-shrink-0 bg-gray-900/80 backdrop-blur-sm border-t border-gray-800 p-2 flex justify-around">
                    <MobileTabButton tabName="home" label="Home" icon={<HomeIcon className="w-6 h-6 mb-1"/>} />
                    <MobileTabButton tabName="add" label="Add" icon={<PlusCircleIcon className="w-6 h-6 mb-1"/>} />
                    <MobileTabButton tabName="analyze" label="Analyze" icon={<ChartPieIcon className="w-6 h-6 mb-1"/>} />
                    <MobileTabButton tabName="chat" label="AI Chat" icon={<ChatBubbleOvalLeftEllipsisIcon className="w-6 h-6 mb-1"/>} />
                    <MobileTabButton tabName="settings" label="Settings" icon={<Cog6ToothIcon className="w-6 h-6 mb-1"/>} />
                </nav>
            </div>
            
            {showMobileControls && (
                <div className="lg:hidden fixed inset-0 bg-black/60 z-40 flex items-end" onClick={() => setShowMobileControls(false)}>
                    <div className="bg-gray-900 w-full rounded-t-2xl border-t border-gray-700 p-6 pt-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4">
                             <h2 className="text-xl font-semibold flex items-center"><AdjustmentsHorizontalIcon className="w-6 h-6 mr-2 text-sky-400"/>Display Options</h2>
                             <button onClick={() => setShowMobileControls(false)} className="p-2">
                                <XMarkIcon className="w-6 h-6 text-gray-400" />
                             </button>
                        </div>
                        {controlsComponent}
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;