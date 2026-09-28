import { useCallback, useState } from 'react';
import { useQuery, QueryResult } from '@/lib/useQuery';
import { getStoredTokens } from '@/services/apiClient';
import {
  fetchNotifications,
  markAllNotificationsRead,
  fetchActivityLog,
} from '@/repositories/notificationsRepository';
import type { NotificationsResponseData, ActivityLogsResponseData } from '@/services/api';

export function useNotificationsApi(): QueryResult<NotificationsResponseData> {
  return useQuery(async () => {
    const tokens = await getStoredTokens();
    if (!tokens) return null as unknown as NotificationsResponseData;
    return fetchNotifications();
  });
}

export function useActivityLogApi(): QueryResult<ActivityLogsResponseData> {
  return useQuery(async () => {
    const tokens = await getStoredTokens();
    if (!tokens) return null as unknown as ActivityLogsResponseData;
    return fetchActivityLog();
  });
}

export function useMarkAllReadApi() {
  const [loading, setLoading] = useState(false);

  const markRead = useCallback(async (): Promise<void> => {
    setLoading(true);
    try { await markAllNotificationsRead(); }
    catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  return { markRead, loading };
}
