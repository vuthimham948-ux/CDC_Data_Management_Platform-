'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { notificationApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { ArrowLeft, Bell, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function NotificationDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [notification, setNotification] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationApi.getById(id as string)
      .then((res) => {
        setNotification(res);
        if (!res.isRead) {
          notificationApi.markAsRead(id as string).catch(() => {});
        }
      })
      .catch(() => toast.error('Notification not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const getEntityLink = () => {
    if (!notification?.entityType || !notification?.entityId) return null;
    const base = notification.entityType === 'investment' ? '/investments' : '/oda';
    return `${base}/${notification.entityId}`;
  };

  const entityLink = getEntityLink();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  if (!notification) {
    return <div className="text-center py-12 text-gray-500">Notification not found</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
        <ArrowLeft size={18} /> Back to Notifications
      </button>

      <div className="card">
        <div className="card-header">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              notification.isRead ? 'bg-gray-100 text-gray-400' : 'bg-cdc-100 text-cdc-600'
            }`}>
              <Bell size={20} />
            </div>
            <div className="flex-1">
              <h1 className="text-lg font-semibold text-gray-900">{notification.title}</h1>
              <p className="text-sm text-gray-500">{formatDate(notification.createdAt, 'relative')}</p>
            </div>
            {!notification.isRead && (
              <span className="badge bg-cdc-100 text-cdc-700">New</span>
            )}
          </div>
        </div>
        <div className="card-body">
          <p className="text-gray-700 whitespace-pre-wrap">{notification.message}</p>

          {notification.sender && (
            <div className="mt-6 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 uppercase">From</p>
              <p className="font-medium text-sm mt-1">
                {notification.sender.firstName} {notification.sender.lastName}
              </p>
              <p className="text-xs text-gray-500">{notification.sender.role}</p>
            </div>
          )}

          {entityLink && (
            <div className="mt-4">
              <Link
                href={entityLink}
                className="btn-primary w-full justify-center"
              >
                <ExternalLink size={16} />
                View Related {notification.entityType === 'investment' ? 'Investment' : 'ODA'} Project
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
