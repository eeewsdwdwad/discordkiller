import React, { useEffect, useState } from 'react';
import { Bell, X, Check } from 'lucide-react';
import { useNotificationStore } from '../stores/notificationStore';
import { formatDistanceToNow } from 'date-fns';

export const NotificationCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, unreadCount, fetchNotifications, markAsRead, markAllAsRead } =
    useNotificationStore();

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  const handleNotificationClick = (notification: any) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }

    // Navigate to the relevant channel/message
    if (notification.data?.channelId) {
      window.location.href = `/channels/${notification.data.serverId}/${notification.data.channelId}`;
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  return (
    <div className="relative">
      {/* Bell Icon */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-gray-200 transition-colors"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <Bell size={20} aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
            aria-label={`${unreadCount} unread notifications`}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div
            className="absolute right-0 mt-2 w-96 bg-gray-800 rounded-lg shadow-xl z-50 max-h-[600px] flex flex-col"
            role="dialog"
            aria-label="Notifications"
            aria-modal="false"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h3 className="text-lg font-semibold text-white" id="notifications-heading">Notifications</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllAsRead}
                    className="text-sm text-blue-400 hover:text-blue-300"
                    aria-label="Mark all notifications as read"
                  >
                    <Check size={18} aria-hidden="true" />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-gray-200"
                  aria-label="Close notifications"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="overflow-y-auto flex-1" role="list" aria-labelledby="notifications-heading">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-400" role="status">
                  <Bell size={48} className="mx-auto mb-4 opacity-50" aria-hidden="true" />
                  <p>No notifications</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-700">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`p-4 cursor-pointer hover:bg-gray-750 transition-colors ${
                        !notification.read ? 'bg-gray-750/50' : ''
                      }`}
                      role="listitem"
                      aria-label={`${notification.title}: ${notification.body}${!notification.read ? ', unread' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                            !notification.read ? 'bg-blue-500' : 'bg-transparent'
                          }`}
                          aria-hidden="true"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-white">
                              {notification.title}
                            </span>
                            <time className="text-xs text-gray-400" dateTime={notification.createdAt}>
                              {formatDistanceToNow(new Date(notification.createdAt), {
                                addSuffix: true,
                              })}
                            </time>
                          </div>
                          <p className="text-sm text-gray-300 line-clamp-2">
                            {notification.body}
                          </p>
                          <span
                            className={`inline-block mt-2 text-xs px-2 py-1 rounded ${
                              notification.type === 'mention'
                                ? 'bg-blue-500/20 text-blue-400'
                                : notification.type === 'keyword'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-gray-700 text-gray-400'
                            }`}
                            aria-label={`Notification type: ${notification.type}`}
                          >
                            {notification.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
