export interface WeightEntry {
    id: string;
    date: string; // ISO 8601 format: YYYY-MM-DDTHH:mm
    weight: number;
    note: string;
}

export interface WeightGoal {
    targetWeight: number;
    targetDate: string; // YYYY-MM-DD format
}

export interface AppData {
    data: WeightEntry[];
    goal: WeightGoal | null;
}

export type TimeRange = 'all' | '1w' | '2w' | '4w' | '6w' | 'custom';

export interface ChatMessage {
    role: 'user' | 'model';
    parts: { text: string }[];
}

export type AuthState = 'pending' | 'guest' | 'premium';

export type Page = 'dashboard' | 'statistics' | 'settings';
export type MobileTab = 'home' | 'add' | 'analyze' | 'chat' | 'settings';
