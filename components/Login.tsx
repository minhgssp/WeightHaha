import React, { useState } from 'react';
import { AuthState } from '../types';
import { KeyIcon, UserIcon } from '@heroicons/react/24/outline';
import { useNotification } from '../context/NotificationContext';

interface LoginProps {
    onLoginSuccess: (state: AuthState) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { addNotification } = useNotification();

    const handlePremiumLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            });

            if (response.ok) {
                addNotification('Login successful!', 'success');
                onLoginSuccess('premium');
            } else {
                throw new Error('Invalid password.');
            }
        } catch (error) {
             addNotification(error instanceof Error ? error.message : 'Login failed.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGuestLogin = () => {
        onLoginSuccess('guest');
    };

    return (
        <div className="h-screen bg-gray-950 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl shadow-2xl p-8 space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-white">Weight Tracker</h1>
                    <p className="text-gray-400 mt-2">Theo dõi cân nặng, đặt mục tiêu và nhận phân tích từ AI.</p>
                </div>
                
                <form onSubmit={handlePremiumLogin} className="space-y-6">
                    <div>
                        <label htmlFor="password-input" className="sr-only">Password</label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                <KeyIcon className="h-5 w-5 text-gray-500" />
                            </div>
                            <input
                                id="password-input"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter Premium Password"
                                className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-md p-3 pl-10 focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                                required
                                disabled={isLoading}
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-4 rounded-md transition-colors duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                         {isLoading ? 'Verifying...' : 'Continue as Premium'}
                    </button>
                </form>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-700" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="bg-gray-900 px-2 text-gray-500">Or</span>
                    </div>
                </div>

                <button
                    onClick={handleGuestLogin}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-md transition-colors duration-200 flex items-center justify-center gap-2"
                >
                    <UserIcon className="w-5 h-5"/>
                    Continue as Guest
                </button>
                 <div className="mt-4 text-center text-xs text-amber-400 bg-amber-950/50 border border-amber-800 rounded-md p-2">
                    <strong>Lưu ý:</strong> Dữ liệu của khách (Guest) chỉ được lưu trữ trên trình duyệt này.
                </div>
            </div>
        </div>
    );
};

export default Login;