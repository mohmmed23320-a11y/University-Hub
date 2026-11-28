
import { Link, NavLink } from "react-router-dom";

function Sidebar({ isOpen, onClose }) {
  // كلاس الرابط النشط
  const getLinkClass = ({ isActive }) =>
    `sidebar-link ${isActive ? "active" : ""}`;

  return (
    <>
      {/* Sidebar Overlay */}
      {isOpen && (
        <div
          className="sidebar-overlay d-lg-none"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? "show" : ""}`}>

        {/* Brand */}
        <div className="sidebar-brand">
          <div className="brand-icon">
            <i className="bi bi-mortarboard-fill"></i>
          </div>

          <div>
            <h4>University Hub</h4>
            <small>بوابتك الجامعية</small>
          </div>
        </div>

        {/* Main Menu */}
        <div className="sidebar-section">

          <span className="sidebar-title">
            القائمة الرئيسية
          </span>

          <nav className="nav flex-column">

            <NavLink
              to="/"
              end
              className={getLinkClass}
              onClick={onClose}
            >
              <i className="bi bi-grid"></i>
              <span>الرئيسية</span>
            </NavLink>

            <NavLink
              to="/schedule"
              className={getLinkClass}
              onClick={onClose}
            >
              <i className="bi bi-calendar-week"></i>
              <span>جدولي الجامعي</span>
            </NavLink>

            <NavLink
              to="/courses"
              className={getLinkClass}
              onClick={onClose}
            >
              <i className="bi bi-book"></i>
              <span>المواد الدراسية</span>
            </NavLink>

            <NavLink
              to="/tasks"
              className={getLinkClass}
              onClick={onClose}
            >
              <i className="bi bi-clipboard-check"></i>
              <span>المهام والواجبات</span>
            </NavLink>

          </nav>
        </div>

        {/* Account Menu */}
        <div className="sidebar-section">

          <span className="sidebar-title">
            الحساب
          </span>

          <nav className="nav flex-column">

            <NavLink
              to="/profile"
              className={getLinkClass}
              onClick={onClose}
            >
              <i className="bi bi-person"></i>
              <span>الملف الشخصي</span>
            </NavLink>

            <NavLink
              to="/settings"
              className={getLinkClass}
              onClick={onClose}
            >
              <i className="bi bi-gear"></i>
              <span>الإعدادات</span>
            </NavLink>

            <NavLink
              to="/notifications"
              className={getLinkClass}
              onClick={onClose}
            >
              <i className="bi bi-bell"></i>
              <span>الإشعارات</span>
            </NavLink>

          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">

          <div className="help-icon">
            <i className="bi bi-headset"></i>
          </div>

          <div>
            <strong>تحتاج مساعدة؟</strong>
            <p>نحن هنا لمساعدتك</p>
          </div>

        </div>

      </aside>
    </>
  );
}

export default Sidebar;

