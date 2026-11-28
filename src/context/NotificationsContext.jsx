
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  getMyNotifications,
  markAsRead as markNotificationAsRead,
  markAllAsRead as markAllNotificationsAsRead,
  deleteNotification as deleteNotificationFromAPI,
  deleteAllNotifications,
} from "../services/notificationService";

const NotificationsContext = createContext();

export function NotificationsProvider({ children }) {
  // Local Notifications (Task Reminders)
  const [localNotifications, setLocalNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("notifications");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Backend Notifications
  const [serverNotifications, setServerNotifications] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Save Local Notifications
  useEffect(() => {
    localStorage.setItem(
      "notifications",
      JSON.stringify(localNotifications)
    );
  }, [localNotifications]);

  // Fetch Notifications From Backend
  const refreshNotifications = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      setServerNotifications([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getMyNotifications();

      const fetchedNotifications = (data.notifications || []).map(
        (notification) => ({
          ...notification,
          id: notification._id,
          localOnly: false,
        })
      );

      setServerNotifications(fetchedNotifications);
    } catch (err) {
      console.error("Fetch Notifications Error:", err);

      setError(
        err.response?.data?.message ||
        "حدث خطأ أثناء تحميل الإشعارات"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch When Context Mounts
  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  // Combine Server and Local Notifications
  const notifications = [
    ...localNotifications,
    ...serverNotifications,
  ].sort(
    (a, b) =>
      new Date(b.createdAt || b.date || 0) -
      new Date(a.createdAt || a.date || 0)
  );

  // Unread Count
  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  // Add Local Notification (Task Reminders)
  const addNotification = (notification) => {
    const newNotification = {
      ...notification,
      id: `local-${Date.now()}`,
      localOnly: true,
      read: false,
      createdAt: new Date().toISOString(),
    };

    setLocalNotifications((prev) => [
      newNotification,
      ...prev,
    ]);
  };

  // Mark One Notification As Read
  const markAsRead = async (id) => {
    const notification = notifications.find(
      (item) => item.id === id || item._id === id
    );

    if (!notification || notification.read) return;

    if (notification.localOnly) {
      setLocalNotifications((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, read: true }
            : item
        )
      );

      return;
    }

    try {
      await markNotificationAsRead(
        notification._id || id
      );

      setServerNotifications((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, read: true }
            : item
        )
      );
    } catch (err) {
      console.error("Mark As Read Error:", err);
      setError("تعذر تحديث حالة الإشعار");
    }
  };

  // Mark All As Read
  const markAllAsRead = async () => {
    try {
      const hasServerNotifications = serverNotifications.some(
        (item) => !item.read
      );

      if (hasServerNotifications) {
        await markAllNotificationsAsRead();
      }

      setServerNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          read: true,
        }))
      );

      setLocalNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          read: true,
        }))
      );
    } catch (err) {
      console.error("Mark All As Read Error:", err);
      setError("تعذر تحديد جميع الإشعارات كمقروءة");
    }
  };

  // Delete One Notification
  const deleteNotification = async (id) => {
    const notification = notifications.find(
      (item) => item.id === id || item._id === id
    );

    if (!notification) return;

    if (notification.localOnly) {
      setLocalNotifications((prev) =>
        prev.filter((item) => item.id !== id)
      );

      return;
    }

    try {
      await deleteNotificationFromAPI(
        notification._id || id
      );

      setServerNotifications((prev) =>
        prev.filter((item) => item.id !== id)
      );
    } catch (err) {
      console.error("Delete Notification Error:", err);
      setError("تعذر حذف الإشعار");
    }
  };

  // Delete All Notifications
  const deleteAll = async () => {
    try {
      if (serverNotifications.length > 0) {
        await deleteAllNotifications();
      }

      setServerNotifications([]);
      setLocalNotifications([]);
    } catch (err) {
      console.error("Delete All Notifications Error:", err);
      setError("تعذر حذف جميع الإشعارات");
    }
  };

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        error,
        refreshNotifications,
        addNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        deleteAll,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
