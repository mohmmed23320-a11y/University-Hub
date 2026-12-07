
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";

import {
  getMyNotifications,
  markAsRead as markNotificationAsRead,
  markAllAsRead as markAllNotificationsAsRead,
  deleteNotification as deleteNotificationFromAPI,
  deleteAllNotifications,
} from "../services/notificationService";

const NotificationsContext = createContext(null);

const readNotificationSetting = () => {
  try {
    const settings = JSON.parse(
      localStorage.getItem("appSettings") || "{}"
    );

    return settings.notifications !== false;
  } catch {
    return true;
  }
};

const getNotificationId = (item) => item?.id || item?._id;

export function NotificationsProvider({ children }) {
  const [localNotifications, setLocalNotifications] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("notifications") || "[]"
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [serverNotifications, setServerNotifications] = useState([]);
  const [notificationsEnabled, setNotificationsEnabled] =
    useState(readNotificationSetting);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Save Local Notifications
  useEffect(() => {
    localStorage.setItem(
      "notifications",
      JSON.stringify(localNotifications)
    );
  }, [localNotifications]);

  // Sync Notification Settings
  useEffect(() => {
    const syncSettings = () => {
      setNotificationsEnabled(readNotificationSetting());
    };

    window.addEventListener("storage", syncSettings);
    window.addEventListener("app-settings-updated", syncSettings);

    return () => {
      window.removeEventListener("storage", syncSettings);
      window.removeEventListener("app-settings-updated", syncSettings);
    };
  }, []);

  // Refresh Notifications
  const refreshNotifications = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      setServerNotifications([]);
      setError("");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getMyNotifications();

      const items = Array.isArray(data)
        ? data
        : Array.isArray(data?.notifications)
          ? data.notifications
          : [];

      setServerNotifications(
        items.map((item) => ({
          ...item,
          id: getNotificationId(item),
          localOnly: false,
        }))
      );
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

  // Initial Fetch
  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  // Combined Notifications
  const notifications = useMemo(() => {
    if (!notificationsEnabled) return [];

    return [...localNotifications, ...serverNotifications].sort(
      (a, b) =>
        new Date(b.createdAt || b.date || 0) -
        new Date(a.createdAt || a.date || 0)
    );
  }, [
    localNotifications,
    serverNotifications,
    notificationsEnabled,
  ]);

  // Unread Count
  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  // Add Local Notification
  const addNotification = useCallback((notification) => {
    if (!readNotificationSetting()) return;

    const newNotification = {
      ...notification,
      id: `local-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`,
      localOnly: true,
      read: false,
      createdAt: new Date().toISOString(),
    };

    setLocalNotifications((prev) => [
      newNotification,
      ...prev,
    ]);
  }, []);

  // Mark Single Notification As Read
  const markAsRead = useCallback(async (id) => {
    const notification = [
      ...localNotifications,
      ...serverNotifications,
    ].find(
      (item) =>
        getNotificationId(item) === id ||
        item.id === id
    );

    if (!notification || notification.read) return;

    if (notification.localOnly) {
      setLocalNotifications((prev) =>
        prev.map((item) =>
          getNotificationId(item) === id || item.id === id
            ? { ...item, read: true }
            : item
        )
      );

      return;
    }

    try {
      await markNotificationAsRead(notification._id || id);

      setServerNotifications((prev) =>
        prev.map((item) =>
          getNotificationId(item) === id || item.id === id
            ? { ...item, read: true }
            : item
        )
      );
    } catch (err) {
      console.error("Mark As Read Error:", err);

      setError(
        err.response?.data?.message ||
        "تعذر تحديث حالة الإشعار"
      );

      throw err;
    }
  }, [localNotifications, serverNotifications]);

  // Mark All Notifications As Read
  const markAllAsRead = useCallback(async () => {
    try {
      if (serverNotifications.some((item) => !item.read)) {
        await markAllNotificationsAsRead();
      }

      setServerNotifications((prev) =>
        prev.map((item) => ({ ...item, read: true }))
      );

      setLocalNotifications((prev) =>
        prev.map((item) => ({ ...item, read: true }))
      );
    } catch (err) {
      console.error("Mark All As Read Error:", err);

      setError(
        err.response?.data?.message ||
        "تعذر تحديد جميع الإشعارات كمقروءة"
      );

      throw err;
    }
  }, [serverNotifications]);

  // Delete Single Notification
  const deleteNotification = useCallback(async (id) => {
    const notification = [
      ...localNotifications,
      ...serverNotifications,
    ].find(
      (item) =>
        getNotificationId(item) === id ||
        item.id === id
    );

    if (!notification) return;

    if (notification.localOnly) {
      setLocalNotifications((prev) =>
        prev.filter(
          (item) =>
            getNotificationId(item) !== id &&
            item.id !== id
        )
      );

      return;
    }

    try {
      await deleteNotificationFromAPI(
        notification._id || id
      );

      setServerNotifications((prev) =>
        prev.filter(
          (item) =>
            getNotificationId(item) !== id &&
            item.id !== id
        )
      );
    } catch (err) {
      console.error("Delete Notification Error:", err);

      setError(
        err.response?.data?.message ||
        "تعذر حذف الإشعار"
      );

      throw err;
    }
  }, [localNotifications, serverNotifications]);

  // Delete All Notifications
  const deleteAll = useCallback(async () => {
    try {
      if (serverNotifications.length) {
        await deleteAllNotifications();
      }

      setServerNotifications([]);
      setLocalNotifications([]);
    } catch (err) {
      console.error("Delete All Notifications Error:", err);

      setError(
        err.response?.data?.message ||
        "تعذر حذف جميع الإشعارات"
      );

      throw err;
    }
  }, [serverNotifications.length]);

  // Memoized Context Value
  const contextValue = useMemo(() => ({
    notifications,
    unreadCount,
    loading,
    error,
    notificationsEnabled,
    refreshNotifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAll,
  }), [
    notifications,
    unreadCount,
    loading,
    error,
    notificationsEnabled,
    refreshNotifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAll,
  ]);

  return (
    <NotificationsContext.Provider value={contextValue}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationsContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationsProvider"
    );
  }

  return context;
}
