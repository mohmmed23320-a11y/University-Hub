
import {
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";

import {
  getMyNotifications,
  markAsRead as markNotificationAsRead,
  markAllAsRead as markAllNotificationsAsRead,
  deleteNotification as deleteNotificationFromAPI,
  deleteAllNotifications,
} from "../services/notificationService";

import { useAuth } from "./AuthContext";
import { resolveNotice } from "../services/dashboardService";

import { NotificationsContext } from "./useNotifications";


function readDeviceSetting(owner) {
  try {
    const option = localStorage.getItem("appSettings:" + owner) ?? localStorage.getItem("appSettings");
    return JSON.parse(option || "{}")?.notifications !== false;
  }
  catch { return true; }
}

function readLocal(key) {
  try {
    const items = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(items) ? items : [];
  } catch { return []; }
}

export function NotificationsProvider({ children }) {
  const { user } = useAuth();
  const owner = user?.id || user?._id;
  return <Inbox key={owner || "guest"} owner={owner}>{children}</Inbox>;
}

function Inbox({ children, owner }) {
  const localKey = "notifications:" + owner;
  const [local, setLocal] = useState(() => owner ? readLocal(localKey) : []);
  const [deviceEnabled, setDeviceEnabled] = useState(() => readDeviceSetting(owner));
  const changeDeviceSetting = (enabled) => {
    localStorage.setItem("appSettings:" + owner, JSON.stringify({ notifications: enabled }));
    setDeviceEnabled(enabled);
    window.dispatchEvent(new Event("app-settings-updated"));
  };
  useEffect(() => {
    if (!owner) return;
    try {
      const value = JSON.stringify(local);
      if (localStorage.getItem(localKey) !== value) localStorage.setItem(localKey, value);
    } catch { /* Keep notifications in memory when storage is full. */ }
  }, [owner, localKey, local]);
  useEffect(() => {
    function sync(event) {
      // The HTTP client reads the active login from shared storage. Replace
      // views of a previous account before making any more requests.
      if (event.key === "token" && event.newValue !== event.oldValue) {
        window.location.reload();
        return;
      }
      if (event.key === localKey) setLocal(readLocal(localKey));
      if (!event.key || event.key === "appSettings" || event.key === "appSettings:" + owner) setDeviceEnabled(readDeviceSetting(owner));
    }
    window.addEventListener("storage", sync);
    window.addEventListener("app-settings-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("app-settings-updated", sync);
    };
  }, [localKey, owner]);
  const [data, setData] = useState({ notifications: [], count: 0, unreadCount: 0, enabled: true });
  const [loading, setLoading] = useState(!!owner);
  const [error, setError] = useState("");
  const pending = useRef(null);
  const pages = useRef(1);
  const known = useRef(null);
  const broadcast = useRef(null);
  const refreshNotifications = useCallback(async (force = false) => {
    if (!owner || !localStorage.getItem("token")) return;
    if (pending.current && force !== true) return;
    pending.current?.abort();
    const request = new AbortController();
    pending.current = request;
    try {
      const result = await getMyNotifications(1, request.signal);
      if (request.signal.aborted) return;
      const items = Array.isArray(result) ? result : result.notifications || [];
      const rows = new Map(items.map((r) => [r._id || r.id, r]));
      if (known.current && readDeviceSetting(owner) && result.enabled && result.browser && typeof Notification !== "undefined" &&
        Notification.permission === "granted" && document.hasFocus()) {
        const fresh = items.find((r) => !r.read && !known.current.has(r._id));
        if (fresh) {
          try { new Notification(fresh.title, { body: fresh.message, tag: fresh._id }); } catch { /* In-app alerts still work. */ }
        }
      }
      known.current = new Set(rows.keys());
      for (let page = 2; page <= pages.current && rows.size < result.count; page++) {
        const chunk = await getMyNotifications(page, request.signal);
        for (const item of chunk.notifications) rows.set(item._id, item);
      }
      if (!request.signal.aborted) {
        setData({ ...result, enabled: result.enabled !== false, count: result.count ?? rows.size,
          unreadCount: result.unreadCount ?? items.filter((r) => !r.read).length,
          notifications: [...rows.values()].map((r) => ({ ...r, id: r._id || r.id })) });
        setError(result.delayed ? "التذكيرات متأخرة شوية، هنعيد التحديث تلقائيًا." : "");
      }
    } catch {
      if (!request.signal.aborted) setError("تعذر تحميل الإشعارات. حاول تاني.");
    } finally {
      if (pending.current === request) { pending.current = null; setLoading(false); }
    }
  }, [owner]);

  useEffect(() => {
    if (!owner) return;
    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("hub-inbox-" + owner) : null;
    broadcast.current = channel;
    const update = () => { if (!document.hidden && navigator.onLine) refreshNotifications(); };
    const start = setTimeout(update, 0);
    const changed = () => {
      channel?.postMessage("changed");
      refreshNotifications(true);
    };
    window.addEventListener("hub-reminders-changed", changed);
    const timer = setInterval(() => { if (document.hasFocus()) update(); }, 300000);
    const visibility = () => { if (document.hidden) pending.current?.abort(); else update(); };
    if (channel) channel.onmessage = () => { if (!document.hidden) refreshNotifications(true); };
    window.addEventListener("online", update);
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      pending.current?.abort(); clearTimeout(start); clearInterval(timer);
      window.removeEventListener("hub-reminders-changed", changed);
      window.removeEventListener("online", update);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", visibility);
      channel?.close(); broadcast.current = null;
    };
  }, [owner, refreshNotifications]);

  useEffect(() => {
    const times = [data.nextRefreshAt, ...data.notifications.map((row) => row.expiresAt)]
      .filter(Boolean).map(Date.parse).filter((stamp) => stamp > Date.now());
    if (!times.length) return;
    const delay = Math.min(...times) - Date.now();
    if (delay > 300000) return;
    const timer = setTimeout(() => {
      if (!document.hidden && navigator.onLine) refreshNotifications(true);
    }, Math.max(250, delay + 250));
    return () => clearTimeout(timer);
  }, [data, refreshNotifications]);

  const addNotification = useCallback((item) => {
    if (!owner || !deviceEnabled || !data.enabled || (item.taskAction && data.taskFeedback === false)) return;
    setLocal((old) => [{ ...item, id: "local-" + (crypto.randomUUID?.() || Date.now() + "-" + Math.random()), localOnly: true, read: false,
      createdAt: new Date().toISOString() }, ...old].slice(0, 50));
  }, [owner, deviceEnabled, data.enabled, data.taskFeedback]);
  async function mutate(action) {
    try {
      await action();
      pending.current?.abort();
      pending.current = null;
      broadcast.current?.postMessage("changed");
      await refreshNotifications();
    } catch { setError("تعذّر تحديث الإشعار. جرّب تاني."); }
  }
  async function markAsRead(id) {
    if (String(id).startsWith("local-")) setLocal((old) => old.map((row) => row.id === id ? { ...row, read: true } : row));
    else await mutate(() => markNotificationAsRead(id));
  }
  async function openNotice(row) {
    if (!row.read) await markAsRead(row.id);
    if (row.localOnly || !row.category) return row.link || (row.type === "assignment" ? "/tasks" : "/notifications");
    try { return (await resolveNotice(row.id)).path; }
    catch { setError("الموعد انتهى أو المحتوى مبقاش متاح. حدّث الإشعارات."); return null; }
  }
  const enabled = data.enabled && deviceEnabled;
  const value = {
    notifications: enabled ? [...local, ...data.notifications].sort((a, b) =>
      Date.parse(b.createdAt || b.date) - Date.parse(a.createdAt || a.date)) : [],
    unreadCount: enabled ? data.unreadCount + local.filter((row) => !row.read).length : 0,
    total: enabled ? data.count + local.length : 0,
    loading, error, deviceEnabled, changeDeviceSetting, notificationsEnabled: enabled, refreshNotifications, addNotification, markAsRead, openNotice,
    loadMore: () => { pages.current++; refreshNotifications(true); },
    markAllAsRead: () => {
      setLocal((old) => old.map((r) => ({ ...r, read: true })));
      return mutate(markAllNotificationsAsRead);
    },
    deleteNotification: (id) => {
      if (String(id).startsWith("local-")) setLocal((old) => old.filter((r) => r.id !== id));
      else return mutate(() => deleteNotificationFromAPI(id));
    },
    deleteAll: () => { setLocal([]); return mutate(deleteAllNotifications); },
  };
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
