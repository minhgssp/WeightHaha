import { useState, useEffect, useCallback, useRef } from 'react';
import { AuthState, WeightEntry, WeightGoal } from '../types';

const GUEST_STORAGE_KEY = 'weighthaha_guest_data';
const DEBOUNCE_DELAY = 1500;

interface AppData {
    data: WeightEntry[];
    goal: WeightGoal | null;
}

const useDataManager = (authState: AuthState) => {
    const [data, setData] = useState<WeightEntry[]>([]);
    const [goal, setGoal] = useState<WeightGoal | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const debounceTimerRef = useRef<number | null>(null);

    // Fetch initial data when auth state is determined
    useEffect(() => {
        if (authState === 'pending') {
            setIsLoading(false);
            return;
        }

        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                let loadedData: AppData = { data: [], goal: null };

                if (authState === 'guest') {
                    const localData = window.localStorage.getItem(GUEST_STORAGE_KEY);
                    if (localData) {
                        loadedData = JSON.parse(localData);
                    }
                } else { // 'premium'
                    const response = await fetch('/api/data');
                    if (!response.ok) {
                        throw new Error(`Failed to fetch data: ${response.statusText}`);
                    }
                    const serverData = await response.json();
                    if(serverData) loadedData = serverData;
                }
                
                setData(loadedData.data || []);
                setGoal(loadedData.goal || null);

            } catch (err) {
                console.error(err);
                setError(err instanceof Error ? err.message : "Could not load data.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [authState]);

    // Debounced save function
    const saveData = useCallback((currentData: WeightEntry[], currentGoal: WeightGoal | null) => {
        if (authState === 'pending') return;

        const appData: AppData = { data: currentData, goal: currentGoal };

        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = window.setTimeout(async () => {
            try {
                if (authState === 'guest') {
                    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(appData));
                } else { // 'premium'
                    await fetch('/api/data', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(appData)
                    });
                }
            } catch (err) {
                console.error("Failed to save data:", err);
                setError("Failed to save data. Changes might not be persisted.");
            }
        }, DEBOUNCE_DELAY);
    }, [authState]);
    
    // Trigger save whenever data or goal changes
    useEffect(() => {
       if(!isLoading) { // Don't save during initial load
         saveData(data, goal);
       }
    }, [data, goal, saveData, isLoading]);


    return {
        data,
        goal,
        setData,
        setGoal,
        isLoading,
        error
    };
};

export default useDataManager;