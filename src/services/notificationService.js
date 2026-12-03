import apiClient from "../api/client";

export async function getNotifications(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );

  const response = await apiClient.get("/notifications", {
    params: cleanParams,
  });
  return response.data?.data ?? response.data;
}

export async function getUnreadNotificationCount() {
  const response = await apiClient.get("/notifications/unread-count");
  const payload = response.data?.data ?? response.data;

  if (typeof payload === "number") return payload;

  return Number(
    payload?.unreadCount ?? payload?.count ?? payload?.total ?? 0,
  );
}

export async function markNotificationAsRead(notificationId) {
  const response = await apiClient.patch(`/notifications/${notificationId}/read`);
  return response.data?.data ?? response.data;
}

export async function markAllNotificationsAsRead() {
  const response = await apiClient.patch("/notifications/read-all");
  return response.data?.data ?? response.data;
}
