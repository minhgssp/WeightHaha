import React, { useEffect } from 'react';
import { useNotification } from '../context/NotificationContext';
import { CheckCircleIcon, XCircleIcon, InformationCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/solid';

const icons: { [key: string]: React.ReactNode } = {
    success: <CheckCircleIcon className="w-6 h-6 text-green-400" />,
    error: <XCircleIcon className="w-6 h-6 text-red-400" />,
    info: <InformationCircleIcon className="w-6 h-6 text-sky-400" />,
    warning: <ExclamationTriangleIcon className="w-6 h-6 text-yellow-400" />,
};

const Notification: React.FC = () => {
    const { notifications, removeNotification } = useNotification();

    return (
        <div className="fixed bottom-5 right-5 z-50 space-y-3">
            {notifications.map(notification => (
                <Toast
                    key={notification.id}
                    message={notification.message}
                    type={notification.type}
                    onDismiss={() => removeNotification(notification.id)}
                />
            ))}
        </div>
    );
};

interface ToastProps {
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    onDismiss: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onDismiss }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss();
        }, 5000); // 5 seconds

        return () => {
            clearTimeout(timer);
        };
    }, [onDismiss]);

    return (
        <div 
            className="flex items-center gap-4 w-full max-w-xs p-4 text-gray-200 bg-gray-800 rounded-lg shadow-lg border border-gray-700 animate-fade-in-up"
            role="alert"
        >
            <div className="flex-shrink-0">{icons[type]}</div>
            <div className="text-sm font-normal">{message}</div>
            <button
                type="button"
                className="ml-auto -mx-1.5 -my-1.5 bg-gray-800 text-gray-400 hover:text-gray-100 rounded-lg focus:ring-2 focus:ring-gray-600 p-1.5 hover:bg-gray-700 inline-flex items-center justify-center h-8 w-8"
                onClick={onDismiss}
                aria-label="Close"
            >
                <span className="sr-only">Close</span>
                <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
                </svg>
            </button>
        </div>
    );
};

export default Notification;
