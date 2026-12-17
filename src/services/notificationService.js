
import api from "./api";

// Get My Notifications
export const getMyNotifications = async (page = 1, signal) => {
  const response = await api.get("/notifications", { params: { page }, signal, timeout: 15000 });
  return response.data;
};

// Create Notification (Admin)
export const createNotification = async (notificationData) => {
  const response = await api.post("/notifications", notificationData);
  return response.data;
};

// Mark Notification As Read
export const markAsRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};

// Mark All Notifications As Read
export const markAllAsRead = async () => {
  const response = await api.patch("/notifications/read-all");
  return response.data;
};

// Delete Notification
export const deleteNotification = async (id) => {
  const response = await api.delete(`/notifications/${id}`);
  return response.data;
};

// Delete All Notifications
export const deleteAllNotifications = async () => {
  const response = await api.delete("/notifications/all");
  return response.data;
};
