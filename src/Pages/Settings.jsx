
import { useState } from "react";
import { useNotifications } from "../context/useNotifications";
import NoticePreferences from "../components/dashboard/NoticePreferences";
import { useTheme } from "../context/ThemeContext";

function Settings() {
  const { isDarkMode, toggleTheme } = useTheme();

  const { deviceEnabled: notifications, changeDeviceSetting } = useNotifications();
  const [message, setMessage] = useState("");
  const handleNotificationsChange = () => {
    try {
      changeDeviceSetting(!notifications);
      setMessage("تم تحديث إعدادات الإشعارات بنجاح");
    } catch {
      setMessage("تعذّر حفظ الاختيار في المتصفح.");
    }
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
                عرض إشعارات حسابك على هذا الجهاز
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
          <NoticePreferences />

        </div>
      </div>

    </div>
  );
}

export default Settings;
