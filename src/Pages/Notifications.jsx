
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NoticePreferences from "../components/dashboard/NoticePreferences";
import { useNotifications } from "../context/useNotifications";

function Notifications() {
  const navigate = useNavigate();

  const {
    notifications, openNotice, total, unreadCount, loadMore, notificationsEnabled,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAll,
    loading,
    error,
    refreshNotifications,
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");

  const readCount = total - unreadCount;

  // تحديد أيقونة الإشعار
  const getIcon = (type, title) => {
    if (title === "مهمة متأخرة") return "bi-calendar-x";
    if (title === "موعد التسليم اليوم") return "bi-alarm";
    if (title === "موعد التسليم اقترب") return "bi-calendar-check";

    switch (type) {
      case "assignment":
        return "bi-journal-text";
      case "course":
        return "bi-book";
      case "schedule":
        return "bi-calendar-event";
      case "system":
        return "bi-gear";
      case "general":
      default:
        return "bi-bell";
    }
  };

  // تحديد لون الإشعار
  const getColor = (type, title) => {
    if (title === "مهمة متأخرة") return "danger";

    if (
      title === "موعد التسليم اليوم" ||
      title === "موعد التسليم اقترب"
    ) {
      return "warning";
    }

    switch (type) {
      case "assignment":
        return "primary";
      case "course":
        return "info";
      case "schedule":
        return "success";
      case "system":
        return "secondary";
      case "general":
      default:
        return "secondary";
    }
  };

  // اسم نوع الإشعار
  const getTypeLabel = (type, title) => {
    if (title === "مهمة متأخرة") return "مهمة متأخرة";

    if (
      title === "موعد التسليم اليوم" ||
      title === "موعد التسليم اقترب"
    ) {
      return "موعد تسليم";
    }

    switch (type) {
      case "assignment":
        return "الواجبات";
      case "course":
        return "المقررات";
      case "schedule":
        return "الجدول الدراسي";
      case "system":
        return "النظام";
      case "general":
      default:
        return "عام";
    }
  };

  // تنسيق التاريخ
  const formatDate = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleString("ar-EG", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // تحديد مسار الإشعار
  const getNotificationPath = (notification) => {
    if (notification.category || notification.type === "assignment") return true;
    if (notification.link) {
      return notification.link;
    }

    if (
      notification.title?.includes("مهمة") ||
      notification.title?.includes("موعد التسليم") ||
      notification.message?.includes("مهمة")
    ) {
      return "/tasks";
    }

    return null;
  };

  // فلترة الإشعارات
  const filteredNotifications = notifications.filter(
    (notification) => {
      const matchesStatus =
        activeFilter === "all" ||
        (activeFilter === "unread" && !notification.read) ||
        (activeFilter === "read" && notification.read);

      const matchesType =
        typeFilter === "all" ||
        notification.type === typeFilter;

      const matchesSearch =
        `${notification.title || ""} ${notification.message || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return (
        matchesStatus &&
        matchesType &&
        matchesSearch
      );
    }
  );

  // حذف جميع الإشعارات
  const handleDeleteAll = async () => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف جميع الإشعارات؟"
    );

    if (confirmed) {
      await deleteAll();
    }
  };

  // فتح الإشعار
  const handleNotificationClick = async (notification) => {
    const path = await openNotice(notification);
    if (path) navigate(!notification.category && !notification.link && getNotificationPath(notification) ? "/tasks" : path);
  };

  // شاشة التحميل
  if (loading) {
    return (
      <div className="notifications-page">
        <div className="d-flex justify-content-center align-items-center py-5">
          <div className="text-center">
            <div
              className="spinner-border text-primary mb-3"
              role="status"
            >
              <span className="visually-hidden">
                Loading...
              </span>
            </div>

            <p className="text-muted mb-0">
              جاري تحميل الإشعارات...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="notifications-page">

      {/* Page Header */}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

        <div>
          <h2 className="fw-bold">الإشعارات</h2>
          <p className="text-muted mb-0">
            تابع آخر التحديثات والتنبيهات الخاصة بك
          </p>
        </div>

        <div className="d-flex gap-2 flex-wrap">

          <NoticePreferences />
          <button
            className="btn btn-outline-primary"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <i aria-hidden="true" className="bi bi-check2-all ms-1"></i>
            تحديد الكل كمقروء
          </button>

          <button
            className="btn btn-outline-danger"
            onClick={handleDeleteAll}
            disabled={notifications.length === 0}
          >
            <i aria-hidden="true" className="bi bi-trash ms-1"></i>
            حذف الكل
          </button>

        </div>
      </div>

      {/* Error Message */}

      {error && (
        <div
          className="alert alert-danger d-flex justify-content-between align-items-center flex-wrap gap-2"
          role="alert"
        >
          <span>
            <i aria-hidden="true" className="bi bi-exclamation-circle ms-2"></i>
            {error}
          </span>

          <button
            className="btn btn-outline-danger btn-sm"
            onClick={refreshNotifications}
          >
            <i aria-hidden="true" className="bi bi-arrow-clockwise ms-1"></i>
            إعادة المحاولة
          </button>
        </div>
      )}

      {!notificationsEnabled && <p className="alert alert-info">الإشعارات متوقفة. راجع تفضيلات الحساب وإعدادات العرض على جهازك.</p>}
      {/* Statistics */}

      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted mb-2">
                إجمالي الإشعارات
              </p>

              <h3 className="fw-bold">
                {total}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted mb-2">
                غير المقروءة
              </p>

              <h3 className="fw-bold text-primary">
                {unreadCount}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-muted mb-2">
                المقروءة
              </p>

              <h3 className="fw-bold text-success">
                {readCount}
              </h3>
            </div>
          </div>
        </div>

      </div>

      {/* Search */}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">

          <div className="input-group">

            <span className="input-group-text bg-white">
              <i aria-hidden="true" className="bi bi-search"></i>
            </span>

            <input
              type="text"
              className="form-control"
              aria-label="بحث الإشعارات"
              placeholder="ابحث في الإشعارات..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

        </div>
      </div>

      {/* Filters */}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

            <div>
              <h6 className="fw-bold mb-2">
                حالة الإشعارات
              </h6>

              <div className="btn-group flex-wrap" role="group">

                <button
                  className={`btn ${
                    activeFilter === "all"
                      ? "btn-primary"
                      : "btn-outline-primary"
                  }`}
                  onClick={() => setActiveFilter("all")}
                >
                  الكل ({total})
                </button>

                <button
                  className={`btn ${
                    activeFilter === "unread"
                      ? "btn-primary"
                      : "btn-outline-primary"
                  }`}
                  onClick={() => setActiveFilter("unread")}
                >
                  غير المقروء ({unreadCount})
                </button>

                <button
                  className={`btn ${
                    activeFilter === "read"
                      ? "btn-primary"
                      : "btn-outline-primary"
                  }`}
                  onClick={() => setActiveFilter("read")}
                >
                  المقروء ({readCount})
                </button>

              </div>
            </div>

            <div>
              <label htmlFor="notice-type" className="form-label fw-bold">
                نوع الإشعار
              </label>

              <select
                className="form-select"
                id="notice-type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="all">كل الأنواع</option>
                <option value="assignment">الواجبات</option>
                <option value="course">المقررات</option>
                <option value="schedule">الجدول الدراسي</option>
                <option value="system">النظام</option>
                <option value="general">عام</option>
              </select>
            </div>

          </div>
        </div>
      </div>

      {/* Notifications List */}

      <div className="card border-0 shadow-sm">
        <div className="card-body">

          {filteredNotifications.length === 0 ? (

            <div className="text-center py-5">
              <i aria-hidden="true" className="bi bi-bell-slash fs-1 text-muted"></i>

              <h5 className="mt-3">
                لا توجد إشعارات
              </h5>

              <p className="text-muted mb-0">
                لا توجد إشعارات تطابق الفلتر المحدد
              </p>
            </div>

          ) : (

            filteredNotifications.map((notification) => {
              const color = getColor(
                notification.type,
                notification.title
              );

              const notificationPath =
                getNotificationPath(notification);

              return (
                <div
                  key={notification.id}
                  className={`notification-item ${
                    !notification.read ? "unread" : ""
                  } ${
                    notificationPath
                      ? "clickable-notification"
                      : ""
                  }`}
                  onClick={() =>
                    handleNotificationClick(notification)
                  }
                  role={notificationPath ? "button" : undefined}
                  tabIndex={notificationPath ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (
                      e.currentTarget === e.target && notificationPath &&
                      (e.key === "Enter" || e.key === " ")
                    ) {
                      e.preventDefault();
                      handleNotificationClick(notification);
                    }
                  }}
                >

                  {/* Notification Icon */}

                  <div
                    className={`notification-icon text-${color}`}
                  >
                    <i
                      className={`bi ${getIcon(
                        notification.type,
                        notification.title
                      )}`}
                    ></i>
                  </div>

                  {/* Notification Content */}

                  <div className="notification-content">

                    <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">

                      <h6 className="fw-bold mb-1">
                        {notification.title}
                      </h6>

                      {!notification.read && (
                        <span className="badge bg-primary">
                          جديد
                        </span>
                      )}

                    </div>

                    <p className="text-muted mb-2">
                      {notification.message}
                    </p>

                    <div className="d-flex align-items-center flex-wrap gap-3">

                      <small className="text-muted">
                        <i aria-hidden="true" className="bi bi-clock ms-1"></i>
                        {formatDate(
                          notification.date ||
                          notification.createdAt
                        )}
                      </small>

                      <span className={`badge text-bg-${color}`}>
                        {getTypeLabel(
                          notification.type,
                          notification.title
                        )}
                      </span>

                    </div>

                    {notificationPath && (
                      <small className="text-primary d-block mt-2">
                        <i aria-hidden="true" className="bi bi-box-arrow-up-left ms-1"></i>
                        فتح التفاصيل
                      </small>
                    )}

                  </div>

                  {/* Notification Actions */}

                  <div className="notification-actions d-flex gap-2">

                    {!notification.read && (
                      <button
                        className="btn btn-sm btn-outline-primary"
                        title="تحديد كمقروء"
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(notification.id);
                        }}
                      >
                        <i aria-hidden="true" className="bi bi-check2"></i>
                      </button>
                    )}

                    <button
                      className="btn btn-sm btn-outline-danger"
                      title="حذف"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notification.id);
                      }}
                    >
                      <i aria-hidden="true" className="bi bi-trash"></i>
                    </button>

                  </div>

                </div>
              );
            })

          )}

          {notifications.length < total && <div className="text-center mt-3">
            <p className="text-muted">البحث والفلاتر تشمل {notifications.length} من {total} إشعار</p>
            <button className="btn btn-outline-primary" onClick={loadMore}>تحميل المزيد</button>
          </div>}
        </div>
      </div>

    </div>
  );
}

export default Notifications;
