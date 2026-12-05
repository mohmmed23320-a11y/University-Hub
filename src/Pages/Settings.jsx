
import { useEffect, useState } from "react";
import { useTheme } from "../context/ThemeContext";

function Settings() {
  const { isDarkMode, toggleTheme } = useTheme();

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("appSettings");
      const parsed = saved ? JSON.parse(saved) : {};

      return parsed.notifications ?? true;
    } catch {
      return true;
    }
  });

  const [message, setMessage] = useState("");

  // Save Notification Settings
  useEffect(() => {
    let currentSettings = {};
    try {
      currentSettings = JSON.parse(localStorage.getItem("appSettings") || "{}");
    } catch {
      currentSettings = {};
    }

    localStorage.setItem(
      "appSettings",
      JSON.stringify({ ...currentSettings, notifications })
    );
    window.dispatchEvent(new Event("app-settings-updated"));
  }, [notifications]);

  // Handle Notification Toggle
  const handleNotificationsChange = () => {
    setNotifications((prev) => !prev);
    setMessage("تم تحديث إعدادات الإشعارات بنجاح");
  };

  // Handle Theme Toggle
  const handleThemeChange = () => {
    toggleTheme();
    setMessage("تم تحديث المظهر بنجاح");
  };

  return (
    <div className="container-fluid">

      {/* Header */}

      <div className="mb-4">
        <h3 className="fw-bold">الإعدادات</h3>

        <p className="text-muted">
          تحكم في إعدادات حسابك والمنصة
        </p>
      </div>

      {/* Success Message */}

      {message && (
        <div className="alert alert-success alert-dismissible fade show">
          {message}

          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage("")}
            aria-label="إغلاق"
          ></button>
        </div>
      )}

      {/* Settings Card */}

      <div className="card border-0 shadow-sm settings-card">
        <div className="card-body p-4">

          {/* Dark Mode */}

          <div className="d-flex justify-content-between align-items-center py-3 border-bottom">

            <div>
              <h6 className="fw-bold mb-1">
                الوضع الداكن
              </h6>

              <small className="text-muted">
                تفعيل المظهر الداكن للمنصة
              </small>
            </div>

            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                checked={isDarkMode}
                onChange={handleThemeChange}
                aria-label="تفعيل الوضع الداكن"
              />
            </div>

          </div>

          {/* Notifications */}

          <div className="d-flex justify-content-between align-items-center py-3">

            <div>
              <h6 className="fw-bold mb-1">
                الإشعارات
              </h6>

              <small className="text-muted">
                تفعيل أو إيقاف استقبال إشعارات المنصة
              </small>
            </div>

            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                checked={notifications}
                onChange={handleNotificationsChange}
                aria-label="تفعيل الإشعارات"
              />
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}

export default Settings;
