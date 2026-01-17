import { createContext, useContext, useEffect, useState } from 'react';
import {
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead
} from '../api/notificationAPI';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const loadNotifications = async () => {
        const data = await fetchNotifications();

        // ✅ FORCE ARRAY
        const list = Array.isArray(data)
            ? data
            : Array.isArray(data?.results)
            ? data.results
            : [];

        setNotifications(list);
    };

    // ✅ FIX: local state sync সহ markAsRead
    const handleMarkAsRead = async (id) => {
        await markAsRead(id);

        setNotifications((prev) =>
            prev.map((n) =>
                n.id === id ? { ...n, is_read: true } : n
            )
        );

        setUnreadCount((prev) => Math.max(prev - 1, 0));
    };

    // ✅ FIX: mark all + local sync
    const handleMarkAllAsRead = async () => {
        await markAllAsRead();

        setNotifications((prev) =>
            prev.map((n) => ({ ...n, is_read: true }))
        );

        setUnreadCount(0);
    };

    const loadUnreadCount = async () => {
        const data = await fetchUnreadCount();
        setUnreadCount(data.unread || 0);
    };

    useEffect(() => {
        loadNotifications();
        loadUnreadCount();
    }, []);

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                markAsRead: handleMarkAsRead,
                markAllAsRead: handleMarkAllAsRead
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => useContext(NotificationContext);
