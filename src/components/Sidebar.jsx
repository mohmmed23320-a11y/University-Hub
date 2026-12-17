
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./Sidebar.css";

function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const { isDarkMode } = useTheme();

  const role = user?.role;

  const isStudent = role === "student";
  const isSuperAdmin = role === "super_admin";
  const isDepartmentAdmin = role === "department_admin";

  const roleLabel = {
    super_admin: "Super Administrator",
    department_admin: "Department Administrator",
    student: "Student",
  };

  const getInitials = (name) => {
    if (!name) return "U";

    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  const linkClass = ({ isActive }) =>
    `uh-sidebar-link ${isActive ? "active" : ""}`;

  const handleNavigation = () => {
    if (onClose) onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="uh-sidebar-overlay"
          onClick={handleNavigation}
        />
      )}

      <aside
        className={`uh-sidebar ${
          isDarkMode ? "uh-sidebar-dark" : "uh-sidebar-light"
        } ${isOpen ? "uh-sidebar-open" : ""}`}
        dir="rtl"
      >
        <div className="uh-sidebar-brand">
          <div className="uh-brand-icon">
            <i className="bi bi-mortarboard-fill"></i>
          </div>

          <div className="uh-brand-text">
            <h4>University Hub</h4>
            <span>بوابتك الجامعية</span>
          </div>

          <button
            type="button"
            className="uh-sidebar-close"
            onClick={handleNavigation}
            aria-label="إغلاق القائمة"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="uh-sidebar-user">
          <div className="uh-user-avatar">
            {getInitials(user?.name)}
          </div>

          <div className="uh-user-info">
            <strong>{user?.name || "المستخدم"}</strong>
            <span>{roleLabel[role] || "User"}</span>
          </div>

          {isSuperAdmin && (
            <div className="uh-super-badge">
              <i className="bi bi-shield-check"></i>
            </div>
          )}
        </div>

        <div className="uh-sidebar-content">
          <div className="uh-sidebar-section-title">
            القائمة الرئيسية
          </div>

          <nav className="uh-sidebar-nav">
            {isStudent && (
              <>
                <NavLink to="/dashboard" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-grid-1x2"></i>
                  <span>لوحة الطالب</span>
                </NavLink>

                <NavLink to="/courses" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-book"></i>
                  <span>المواد الدراسية</span>
                </NavLink>

                <NavLink to="/schedule" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-calendar3"></i>
                  <span>الجدول الدراسي</span>
                </NavLink>

                <NavLink to="/tasks" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-list-check"></i>
                  <span>المهام الدراسية</span>
                </NavLink>

                <NavLink to="/library" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-bookshelf"></i>
                  <span>المكتبة الدراسية</span>
                </NavLink>

                <NavLink to="/fahim" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-stars" aria-hidden="true"></i>
                  <span>فهيم - المساعد الذكي</span>
                </NavLink>

                <NavLink to="/study" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-stopwatch"></i>
                  <span>مساحة المذاكرة</span>
                </NavLink>

                <NavLink to="/academic" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-mortarboard"></i>
                  <span>المعدل والنتائج</span>
                </NavLink>
              </>
            )}

            {isDepartmentAdmin && (
              <>
                <NavLink to="/admin/subjects" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-journal-bookmark"></i>
                  <span>إدارة مواد القسم</span>
                </NavLink>

                <NavLink to="/schedule" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-calendar-plus"></i>
                  <span>إضافة جدول</span>
                </NavLink>

                <NavLink to="/tasks" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-list-check"></i>
                  <span>إدارة المهام</span>
                </NavLink>
              </>
            )}

            {isSuperAdmin && (
              <>
                <NavLink to="/admin" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-speedometer2"></i>
                  <span>لوحة الإدارة</span>
                </NavLink>

                <NavLink to="/admin/students" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-people"></i>
                  <span>إدارة الطلاب</span>
                </NavLink>

                <NavLink to="/admin/department-admins" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-shield-lock"></i>
                  <span>إدارة مسؤولي الأقسام</span>
                </NavLink>

                <NavLink to="/admin/subjects" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-journal-bookmark"></i>
                  <span>إدارة المواد</span>
                </NavLink>

                <NavLink to="/schedule" className={linkClass} onClick={handleNavigation}>
                  <i className="bi bi-calendar-plus"></i>
                  <span>إضافة جدول</span>
                </NavLink>
              </>
            )}

            {/* AI Assistant - Available for all roles */}
            <NavLink
              to="/ai-assistant"
              className={linkClass}
              onClick={handleNavigation}
            >
              <i className="bi bi-robot"></i>
              <span>المساعد الذكي</span>
              <span className="badge bg-info text-dark me-auto">
                AI
              </span>
            </NavLink>

            <NavLink to="/resources" className={linkClass} onClick={handleNavigation}>
              <i className="bi bi-folder2-open"></i>
              <span>الموارد الدراسية</span>
            </NavLink>
          </nav>

          <div className="uh-sidebar-divider"></div>

          <div className="uh-sidebar-section-title">
            الحساب والتفضيلات
          </div>

          <nav className="uh-sidebar-nav">
            <NavLink to="/profile" className={linkClass} onClick={handleNavigation}>
              <i className="bi bi-person-circle"></i>
              <span>الملف الشخصي</span>
            </NavLink>

            <NavLink to="/notifications" className={linkClass} onClick={handleNavigation}>
              <i className="bi bi-bell"></i>
              <span>الإشعارات</span>
            </NavLink>

            <NavLink to="/settings" className={linkClass} onClick={handleNavigation}>
              <i className="bi bi-gear"></i>
              <span>الإعدادات</span>
            </NavLink>
          </nav>
        </div>

        <div className="uh-sidebar-footer">
          <div className="uh-footer-icon">
            <i className="bi bi-stars"></i>
          </div>

          <div>
            <strong>University Hub</strong>
            <span>منصتك الجامعية الذكية</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
