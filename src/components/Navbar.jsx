
import { useState, useEffect, useRef } from "react";

import {
  useNavigate,
  Link,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/useNotifications";
import { useTheme } from "../context/ThemeContext";

function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();

  const {
    notifications,
    unreadCount,
    openNotice, refreshNotifications, markAllAsRead, loading, error, notificationsEnabled,
  } = useNotifications();

  const { isDarkMode, toggleTheme } = useTheme();

  const navigate = useNavigate();
  const location = useLocation();

  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [search, setSearch] = useState("");

  const profileRef = useRef(null);
  const notificationsRef = useRef(null);

  // Official account roles
  const roleLabels = {
    student: "طالب جامعي",
    department_admin: "مسؤول القسم",
    super_admin: "مدير النظام",
  };

  const userRole = user?.role || "student";
  const roleLabel = roleLabels[userRole] || "مستخدم";

  const department =
    user?.managedDepartment || user?.department || "";

  // Page titles
  const pageTitles = {
    "/dashboard": "لوحة التحكم",
    "/courses": "المواد الدراسية",
    "/schedule": "جدولي الجامعي",
    "/tasks": "المهام والواجبات",
    "/profile": "الملف الشخصي",
    "/settings": "الإعدادات",
    "/notifications": "الإشعارات",
    "/resources": "الموارد الدراسية",
    "/study": "مساحة المذاكرة",
    "/academic": "المعدل والنتائج",
    "/library": "المكتبة الدراسية",
    "/fahim": "فهيم",
    "/admin": "لوحة الإدارة",
    "/admin/subjects": "إدارة المواد",
    "/admin/students": "إدارة الطلاب",
    "/admin/department-admins": "إدارة مسؤولي الأقسام",
    "/admin/schedule": "إدارة المحاضرات",
  };

  const currentTitle =
    pageTitles[location.pathname] || "University Hub";

  // Logout
  const handleLogout = () => {
    setShowProfile(false);
    setShowNotifications(false);
    logout();
    navigate("/login", { replace: true });
  };

  // Search
  const handleSearch = (e) => {
    e.preventDefault();

    const searchValue = search.trim();

    if (!searchValue) return;

    navigate(
      `/courses?search=${encodeURIComponent(searchValue)}`
    );
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfile(false);
      }

      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // Close menus on a page change, keeping in-page navigation (e.g. PDF links) intact.
  const [menuPath, setMenuPath] = useState(location.pathname);
  if (menuPath !== location.pathname) {
    setMenuPath(location.pathname);
    setShowProfile(false);
    setShowNotifications(false);
  }

  // Notification icons
  const notificationIcons = {
    assignment: "bi-journal-check",
    lecture: "bi-calendar-event",
    success: "bi-check-circle",
    warning: "bi-exclamation-triangle",
    default: "bi-bell",
  };

  // Notification colors
  const notificationColors = {
    assignment: "notification-color-blue",
    lecture: "notification-color-purple",
    success: "notification-color-green",
    warning: "notification-color-orange",
    default: "notification-color-blue",
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleDateString("ar-EG", {
      timeZone: "Africa/Cairo",
      day: "numeric",
      month: "short",
    });
  };

  // Notification click
  const handleNotificationClick = async (notification) => {
    setShowNotifications(false);
    navigate(await openNotice(notification) || "/notifications");
  };

  // Latest 4 notifications
  const recentNotifications = notifications.slice(0, 4);

  return (
    <nav className="top-navbar">
      {/* Navbar Start */}
      <div className="navbar-start">
        <button
          type="button"
          className="btn menu-btn d-lg-none"
          onClick={onToggleSidebar}
          aria-label="فتح القائمة"
        >
          <i className="bi bi-list"></i>
        </button>

        <div className={location.pathname === "/library" ? "navbar-heading lib-nav-heading" : "navbar-heading"}>
          <h5>{currentTitle}</h5>
          <small className={location.pathname === "/fahim" ? "d-none d-sm-inline" : undefined}>مرحباً بك في University Hub</small>
        </div>
      </div>

      {/* Navbar End */}
      <div className="navbar-end">
        {/* Search */}
        <form
          className="navbar-search d-none d-md-flex"
          onSubmit={handleSearch}
        >
          <i className="bi bi-search"></i>

          <input
            type="search"
            placeholder="ابحث عن مادة..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit" aria-label="بحث">
            <i className="bi bi-arrow-return-left"></i>
          </button>
        </form>

        {/* Theme Toggle */}
        <button
          type="button"
          className="navbar-icon-btn theme-toggle-btn"
          onClick={toggleTheme}
          title={isDarkMode ? "الوضع الفاتح" : "الوضع الداكن"}
          aria-label={
            isDarkMode
              ? "تفعيل الوضع الفاتح"
              : "تفعيل الوضع الداكن"
          }
        >
          <i
            className={`bi ${
              isDarkMode
                ? "bi-sun-fill"
                : "bi-moon-stars-fill"
            }`}
          ></i>
        </button>

        {/* Notifications */}
        <div
          className="navbar-notifications-wrapper"
          ref={notificationsRef}
        >
          <button
            type="button"
            className="navbar-icon-btn notification-trigger"
            onClick={() => {
              if (!showNotifications) refreshNotifications();
              setShowNotifications((prev) => !prev);
            }}
            aria-label="الإشعارات"
            aria-expanded={showNotifications}
          >
            <i className="bi bi-bell"></i>

            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="notifications-dropdown">
              <div className="notifications-dropdown-header">
                <div>
                  <h6>الإشعارات</h6>
                  <small>
                    لديك {unreadCount} إشعار غير مقروء
                  </small>
                </div>

                {unreadCount > 0 && <button type="button" className="btn btn-sm btn-link" onClick={markAllAsRead}>قراءة الكل</button>}
                <span className="notifications-header-icon">
                  <i className="bi bi-bell"></i>
                </span>
              </div>

              <div className="notifications-dropdown-list">
                {error && <p className="text-danger p-2" role="alert">{error}</p>}
                {recentNotifications.length > 0 ? (
                  recentNotifications.map((notification) => {
                    const icon =
                      notificationIcons[notification.type] ||
                      notificationIcons.default;

                    const color =
                      notificationColors[notification.type] ||
                      notificationColors.default;

                    return (
                      <button
                        type="button"
                        key={notification.id}
                        className={`notification-preview ${
                          notification.read ? "" : "unread"
                        }`}
                        onClick={() =>
                          handleNotificationClick(notification)
                        }
                      >
                        <div
                          className={`notification-preview-icon ${color}`}
                        >
                          <i className={`bi ${icon}`}></i>
                        </div>

                        <div className="notification-preview-content">
                          <div className="notification-preview-title">
                            <strong>{notification.title}</strong>

                            {!notification.read && (
                              <span className="notification-unread-dot"></span>
                            )}
                          </div>

                          <p>{notification.message}</p>

                          <small>
                            {formatDate(
                              notification.date ||
                              notification.createdAt
                            )}
                          </small>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="notifications-empty">
                    <i className="bi bi-bell-slash"></i>
                    <p>{loading ? "جاري التحميل…" : notificationsEnabled ? "لا توجد إشعارات حاليًا" : "الإشعارات متوقفة"}</p>
                  </div>
                )}
              </div>

              <Link
                to="/notifications"
                className="notifications-dropdown-footer"
                onClick={() => setShowNotifications(false)}
              >
                عرض كل الإشعارات
                <i className="bi bi-arrow-left"></i>
              </Link>
            </div>
          )}
        </div>

        <div className="navbar-divider d-none d-sm-block"></div>

        {/* User Profile */}
        <div
          className="navbar-user-wrapper"
          ref={profileRef}
        >
          <button
            type="button"
            className="navbar-user"
            onClick={() =>
              setShowProfile((prev) => !prev)
            }
            aria-expanded={showProfile}
          >
            <div className="user-avatar">
              {user?.name?.charAt(0) || "م"}
            </div>

            <div className="user-info d-none d-sm-flex">
              <strong>{user?.name || "مستخدم"}</strong>

              <small>
                {roleLabel}
                {userRole === "department_admin" && department
                  ? ` - ${department}`
                  : ""}
              </small>
            </div>

            <i className="bi bi-chevron-down user-arrow"></i>
          </button>

          {showProfile && (
            <div className="profile-dropdown">
              <Link
                to="/profile"
                onClick={() => setShowProfile(false)}
              >
                <i className="bi bi-person"></i>
                الملف الشخصي
              </Link>

              <Link
                to="/settings"
                onClick={() => setShowProfile(false)}
              >
                <i className="bi bi-gear"></i>
                الإعدادات
              </Link>

              <hr />

              <button
                type="button"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-left"></i>
                تسجيل الخروج
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
