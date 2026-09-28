import {
  notificationsApi,
  NotificationsResponseData,
  ActivityLogsResponseData,
} from '../services/api';

export async function fetchNotifications(): Promise<NotificationsResponseData> {
  const res = await notificationsApi.getNotifications();
  return res.data;
}

export async function markAllNotificationsRead(): Promise<void> {
  await notificationsApi.markAllRead();
}

export async function fetchActivityLog(): Promise<ActivityLogsResponseData> {
  const res = await notificationsApi.getActivityLog();
  return res.data;
}
