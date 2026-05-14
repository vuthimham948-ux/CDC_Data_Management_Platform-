'use client';

import { useEffect, useState } from 'react';
import { notificationApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Bell, CheckCheck, Mail, MailOpen } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>({});
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await notificationApi.list({ limit: 50 });
      setNotifications(res.data);
      setMeta(res.meta);
    } catch { toast.error('Failed to load notifications'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const markAsRead = async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      fetch();
    } catch { /* ignore */ }
  };

  const markAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      toast.success('All notifications marked as read');
      fetch();
    } catch { /* ignore */ }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 mt-1">
            {meta.unreadCount ? `${meta.unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {meta.unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-secondary">
            <CheckCheck size={18} />
            Mark All Read
          </button>
        )}
      </div>

      <div className="card divide-y divide-gray-200">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600 mx-auto" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Bell size={40} className="mx-auto text-gray-300 mb-3" />
            <p>No notifications yet</p>
          </div>
        ) : (
          notifications.map((notif: any) => (
            <div
              key={notif.id}
              className={`flex items-start gap-4 p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                !notif.isRead ? 'bg-cdc-50/50' : ''
              }`}
              onClick={() => !notif.isRead && markAsRead(notif.id)}
            >
              <div className={`p-2 rounded-full ${
                notif.isRead ? 'bg-gray-100 text-gray-400' : 'bg-cdc-100 text-cdc-600'
              }`}>
                {notif.isRead ? <MailOpen size={18} /> : <Mail size={18} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!notif.isRead ? 'font-semibold' : 'font-medium'}`}>
                  {notif.title}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{notif.message}</p>
                <p className="text-xs text-gray-400 mt-1">{formatDate(notif.createdAt, 'relative')}</p>
              </div>
              {!notif.isRead && (
                <span className="w-2 h-2 bg-cdc-500 rounded-full mt-2 flex-shrink-0" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
