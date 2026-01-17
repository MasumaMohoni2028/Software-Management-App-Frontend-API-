import { Bell } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { useNotifications } from '../../context/NotificationContext';

function NotificationBell() {
    const { notifications, unreadCount, markAsRead, loading } = useNotifications();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const recentNotifications = notifications.slice(0, 5);

    const toggleDropdown = () => setIsOpen((prev) => !prev);

    const handleNotificationClick = (id) => {
        markAsRead(id);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={toggleDropdown}
                className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 relative"
            >
                <Bell className="w-6 h-6" />

                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center">
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-xl z-50 border">
                    <div className="p-3 font-bold text-sm border-b">Notifications</div>

                    {loading && (
                        <div className="p-4 text-center text-sm">Loading...</div>
                    )}

                    {!loading && recentNotifications.length === 0 && (
                        <div className="p-4 text-center text-sm text-gray-400">
                            No notifications
                        </div>
                    )}

                    {recentNotifications.map((n) => (
                        <Link
                            key={n.id}
                            to="#"
                            onClick={() => handleNotificationClick(n.id)}
                            className={`block px-4 py-3 text-sm border-l-4 ${
                                n.is_read
                                    ? 'border-transparent text-gray-500'
                                    : 'border-indigo-600 bg-indigo-50'
                            }`}
                        >
                            <p>
                                <span className="font-semibold text-indigo-700">
                                    {n.actor?.username || 'System'}
                                </span>{' '}
                                {n.verb}
                            </p>

                            <p className="text-[10px] text-gray-400 mt-1">
                                {new Date(n.created_at).toLocaleString()}
                            </p>
                        </Link>
                    ))}

                    <div className="p-2 text-center border-t">
                        <Link
                            to="/notifications"
                            onClick={() => setIsOpen(false)}
                            className="text-xs text-indigo-600 font-semibold"
                        >
                            VIEW ALL ACTIVITY
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}

export default NotificationBell;
