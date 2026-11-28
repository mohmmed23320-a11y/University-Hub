
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import StatCard from "../components/StatCard";
import TasksChart from "../components/TasksChart";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

// ترتيب الأيام حسب JavaScript
const weekDays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// ترجمة الأيام
const arabicDays = {
  Sunday: "الأحد",
  Monday: "الإثنين",
  Tuesday: "الثلاثاء",
  Wednesday: "الأربعاء",
  Thursday: "الخميس",
  Friday: "الجمعة",
  Saturday: "السبت",
};

// ترجمة أنواع المحاضرات
const lectureTypes = {
  Lecture: "محاضرة",
  Section: "سكشن",
  Lab: "معمل",
};

// ترجمة الأولويات
const priorityLabels = {
  High: "مهم",
  Medium: "متوسط",
  Low: "عادي",
};

// ألوان الأولويات
const priorityColors = {
  High: "danger",
  Medium: "warning",
  Low: "success",
};

// الحصول على تاريخ اليوم
const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// تحويل التاريخ إلى صيغة مناسبة للمقارنة
const getDateValue = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// تنسيق التاريخ
const formatDate = (date) => {
  if (!date) return "غير محدد";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "غير محدد";
  }

  return parsedDate.toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "long",
  });
};

function Dashboard() {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // جلب بيانات لوحة التحكم من Backend
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [coursesResponse, schedulesResponse, tasksResponse] =
          await Promise.all([
            api.get("/courses"),
            api.get("/schedules"),
            api.get("/tasks"),
          ]);

        const coursesData = coursesResponse.data.courses || [];
        const schedulesData = schedulesResponse.data.schedules || [];
        const tasksData = tasksResponse.data.tasks || [];

        setCourses(coursesData);

        // فلترة الجدول حسب السنة والفصل الدراسي للمستخدم
        const filteredSchedules = schedulesData.filter((lecture) => {
          const matchesYear =
            !user?.academicYear ||
            lecture.academicYear === user.academicYear;

          const matchesSemester =
            !user?.semester ||
            lecture.semester === user.semester;

          return matchesYear && matchesSemester;
        });

        setLectures(filteredSchedules);
        setTasks(tasksData);
      } catch (err) {
        console.error("Dashboard Error:", err);

        setError(
          err.response?.data?.message ||
            "حدث خطأ أثناء تحميل بيانات لوحة التحكم"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user?.academicYear, user?.semester]);

  // حساب المهام المكتملة والمتبقية
  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status !== "Completed"
  ).length;

  // الوقت الحالي
  const now = new Date();
  const todayIndex = now.getDay();

  const currentTime =
    `${String(now.getHours()).padStart(2, "0")}:` +
    `${String(now.getMinutes()).padStart(2, "0")}`;

  // المحاضرات القادمة
  const upcomingLectures = [...lectures]
    .filter((lecture) => {
      const lectureDay = weekDays.indexOf(lecture.day);

      if (lectureDay === -1) return false;

      const dayDifference =
        (lectureDay - todayIndex + 7) % 7;

      if (
        dayDifference === 0 &&
        lecture.startTime <= currentTime
      ) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const dayA =
        (weekDays.indexOf(a.day) - todayIndex + 7) % 7;

      const dayB =
        (weekDays.indexOf(b.day) - todayIndex + 7) % 7;

      if (dayA !== dayB) {
        return dayA - dayB;
      }

      return a.startTime.localeCompare(b.startTime);
    })
    .slice(0, 3);

  // المهام القادمة
  const todayDate = getTodayDate();

  const upcomingTasks = [...tasks]
    .filter((task) => task.status !== "Completed")
    .sort((a, b) => {
      const dateA = getDateValue(a.dueDate);
      const dateB = getDateValue(b.dueDate);

      if (!dateA) return 1;
      if (!dateB) return -1;

      return dateA.localeCompare(dateB);
    })
    .slice(0, 3);

  return (
    <div>
      {/* Page Header */}

      <div className="mb-4">
        <h3 className="fw-bold">لوحة التحكم</h3>

        <p className="text-secondary">
          إليك ملخص نشاطك الجامعي
        </p>
      </div>

      {/* Loading */}

      {loading && (
        <div className="text-center py-5">
          <div
            className="spinner-border text-primary"
            role="status"
          >
            <span className="visually-hidden">
              Loading...
            </span>
          </div>

          <p className="text-secondary mt-3">
            جاري تحميل بيانات لوحة التحكم...
          </p>
        </div>
      )}

      {/* Error */}

      {!loading && error && (
        <div className="alert alert-danger">
          {error}

          <button
            className="btn btn-sm btn-outline-danger d-block mt-2"
            onClick={() => window.location.reload()}
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* Dashboard Content */}

      {!loading && !error && (
        <>
          {/* Statistics */}

          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="المواد الدراسية"
                value={courses.length}
                icon="bi-book"
                color="purple"
                subtitle="هذا الفصل الدراسي"
              />
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="محاضرات الأسبوع"
                value={lectures.length}
                icon="bi-calendar-check"
                color="blue"
                subtitle="خلال الأسبوع الحالي"
              />
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="المهام المطلوبة"
                value={pendingTasks}
                icon="bi-list-check"
                color="orange"
                subtitle="تحتاج إلى إنجاز"
              />
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="المهام المكتملة"
                value={completedTasks}
                icon="bi-check-circle"
                color="green"
                subtitle="تم إنجازها بنجاح"
              />
            </div>
          </div>

          {/* Main Content */}

          <div className="row g-3">
            {/* Upcoming Lectures */}

            <div className="col-12 col-xl-7">
              <div className="card dashboard-card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold mb-0">
                      المحاضرات القادمة
                    </h5>

                    <Link
                      to="/schedule"
                      className="text-decoration-none"
                    >
                      عرض الجدول
                    </Link>
                  </div>

                  {upcomingLectures.length > 0 ? (
                    upcomingLectures.map((lecture) => (
                      <div key={lecture._id}>
                        <div className="lecture-item">
                          <div className="lecture-time">
                            {lecture.startTime}
                          </div>

                          <div className="flex-grow-1">
                            <h6 className="fw-bold mb-1">
                              {lecture.title}
                            </h6>

                            <small className="text-secondary">
                              {arabicDays[lecture.day] || lecture.day}
                              {" - "}
                              {lecture.location}
                            </small>
                          </div>

                          <span className="badge text-bg-primary">
                            {lectureTypes[lecture.type] || "محاضرة"}
                          </span>
                        </div>

                        <hr />
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-5">
                      <i className="bi bi-calendar-x fs-1 text-muted"></i>

                      <p className="text-secondary mt-3 mb-0">
                        لا توجد محاضرات قادمة
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Upcoming Tasks */}

            <div className="col-12 col-xl-5">
              <div className="card dashboard-card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold mb-0">
                      المهام القادمة
                    </h5>

                    <Link
                      to="/tasks"
                      className="text-decoration-none"
                    >
                      عرض المهام
                    </Link>
                  </div>

                  {upcomingTasks.length > 0 ? (
                    upcomingTasks.map((task) => (
                      <div key={task._id}>
                        <div className="task-item">
                          <div className="flex-grow-1">
                            <h6 className="fw-bold mb-1">
                              {task.title}
                            </h6>

                            <small className="text-secondary">
                              موعد التسليم: {formatDate(task.dueDate)}
                            </small>

                            {task.dueDate &&
                              getDateValue(task.dueDate) < todayDate && (
                                <small className="text-danger d-block mt-1">
                                  مهمة متأخرة
                                </small>
                              )}
                          </div>

                          <span
                            className={`badge text-bg-${priorityColors[task.priority] || "secondary"}`}
                          >
                            {priorityLabels[task.priority] || "عادي"}
                          </span>
                        </div>

                        <hr />
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-5">
                      <i className="bi bi-check-circle fs-1 text-success"></i>

                      <p className="text-secondary mt-3 mb-0">
                        لا توجد مهام مطلوبة حاليًا
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tasks Chart */}

          <div className="row g-3 mt-1">
            <div className="col-12 col-lg-6">
              <TasksChart
                completed={completedTasks}
                pending={pendingTasks}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
