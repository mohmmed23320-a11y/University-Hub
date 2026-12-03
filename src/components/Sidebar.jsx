
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar({ isOpen, closeSidebar }) {
  const { user, logout } = useAuth();

  const role = user?.role;

  const isStudent = role === "student";
  const isSuperAdmin = role === "super_admin";
  const isAdmin = [
    "admin",
    "department_admin",
    "super_admin",
  ].includes(role);

  const linkClass = ({ isActive }) =>
    `nav-link d-flex align-items-center gap-2 rounded-3 px-3 py-2 mb-2 ${
      isActive
        ? "active bg-primary text-white"
        : "text-light"
    }`;

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`sidebar bg-dark text-white ${
          isOpen ? "sidebar-open" : ""
        }`}
        dir="rtl"
      >
        <div className="p-4 border-bottom border-secondary">
          <h4 className="fw-bold mb-1 text-info">
            University Hub
          </h4>
          <small className="text-secondary">
            بوابتك الجامعية
          </small>
        </div>

        <div className="p-3">
          <div className="mb-4 px-2">
            <div className="fw-semibold">
              {user?.name || "المستخدم"}
            </div>

            <small className="text-info">
              {isSuperAdmin
                ? "Super Admin"
                : role === "department_admin"
                ? "Department Admin"
                : isStudent
                ? "Student"
                : "Admin"}
            </small>
          </div>

          <nav className="nav flex-column">
            {isStudent && (
              <>
                <NavLink
                  to="/dashboard"
                  className={linkClass}
                  onClick={closeSidebar}
                >
                  <i className="bi bi-grid" />
                  لوحة الطالب
                </NavLink>

                <NavLink
                  to="/courses"
                  className={linkClass}
                  onClick={closeSidebar}
                >
                  <i className="bi bi-book" />
                  المواد الدراسية
                </NavLink>

                <NavLink
                  to="/schedule"
                  className={linkClass}
                  onClick={closeSidebar}
                >
                  <i className="bi bi-calendar3" />
                  الجدول الدراسي
                </NavLink>

                <NavLink
                  to="/tasks"
                  className={linkClass}
                  onClick={closeSidebar}
                >
                  <i className="bi bi-list-task" />
                  المهام
                </NavLink>
              </>
            )}

            {isAdmin && (
              <>
                <NavLink
                  to="/admin"
                  className={linkClass}
                  onClick={closeSidebar}
                >
                  <i className="bi bi-speedometer2" />
                  لوحة التحكم
                </NavLink>

                {isSuperAdmin && (
                  <NavLink
                    to="/admin/students"
                    className={linkClass}
                    onClick={closeSidebar}
                  >
                    <i className="bi bi-people" />
                    إدارة الطلاب
                  </NavLink>
                )}

                <NavLink
                  to="/admin/subjects"
                  className={linkClass}
                  onClick={closeSidebar}
                >
                  <i className="bi bi-journal-bookmark" />
                  إدارة المواد
                </NavLink>

                <NavLink
                  to="/admin/schedule"
                  className={linkClass}
                  onClick={closeSidebar}
                >
                  <i className="bi bi-calendar-week" />
                  إدارة الجداول
                </NavLink>
              </>
            )}

            <hr className="border-secondary" />

            <NavLink
              to="/profile"
              className={linkClass}
              onClick={closeSidebar}
            >
              <i className="bi bi-person" />
              الملف الشخصي
            </NavLink>

            <NavLink
              to="/notifications"
              className={linkClass}
              onClick={closeSidebar}
            >
              <i className="bi bi-bell" />
              الإشعارات
            </NavLink>

            <NavLink
              to="/settings"
              className={linkClass}
              onClick={closeSidebar}
            >
              <i className="bi bi-gear" />
              الإعدادات
            </NavLink>
          </nav>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
