'use client';

import { useEffect, useState, useRef } from 'react';
import { notificationApi } from './api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export function useNotificationPolling() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentNotifications, setRecentNotifications] = useState<any[]>([]);
  const eventSourceRef = useRef<EventSource | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('cdc_access_token');
    if (!token) return;

    // Initial fetch
    notificationApi.getUnreadCount().then((res) => {
      setUnreadCount(res.count || 0);
    }).catch(() => {});

    // Try SSE first
    try {
      const url = `${API_URL}/notifications/stream?token=${encodeURIComponent(token)}`;
      const es = new EventSource(url);
      eventSourceRef.current = es;

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.unreadCount !== undefined) {
            setUnreadCount(data.unreadCount);
          }
          if (data.notifications) {
            setRecentNotifications(data.notifications);
          }
        } catch {}
      };

      es.onerror = () => {
        es.close();
        eventSourceRef.current = null;
        // Fallback to polling
        pollingRef.current = setInterval(() => {
          notificationApi.getUnreadCount().then((res) => {
            setUnreadCount(res.count || 0);
          }).catch(() => {});
        }, 10000);
      };
    } catch {
      // SSE not supported, fallback to polling
      pollingRef.current = setInterval(() => {
        notificationApi.getUnreadCount().then((res) => {
          setUnreadCount(res.count || 0);
        }).catch(() => {});
      }, 10000);
    }

    return () => {
      eventSourceRef.current?.close();
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  return { unreadCount, recentNotifications };
}
