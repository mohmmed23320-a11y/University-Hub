
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import StatCard from "../components/StatCard";
import DeferredTasksChart from "../components/DeferredTasksChart";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StudentHome from "../components/dashboard/StudentHome";

const weekDays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const arabicDays = {
  Sunday: "الأحد",
  Monday: "الإثنين",
  Tuesday: "الثلاثاء",
  Wednesday: "الأربعاء",
  Thursday: "الخميس",
  Friday: "الجمعة",
  Saturday: "السبت",
};

const lectureTypes = {
  Lecture: "محاضرة",
  Section: "سكشن",
  Lab: "معمل",
};

const priorityLabels = {
  High: "مهم",
  Medium: "متوسط",
  Low: "عادي",
};

const priorityColors = {
  High: "danger",
  Medium: "warning",
  Low: "success",
};

// Normalize values before comparing academic data.
const normalizeValue = (value) => {
  if (value === undefined || value === null) return "";

  return String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
};

const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateValue = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (date) => {
  if (!date) return "غير محدد";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "غير محدد";

  return parsed.toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "long",
  });
};

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "صباح الخير";
  if (hour < 17) return "مساء الخير";

  return "مساء النور";
};

// Extract arrays from API responses.
const extractArray = (payload, key) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.[key])) return payload[key];

  return [];
};

// Get the department from a populated subject or schedule.
const getLectureDepartment = (lecture) => {
  const subject =
    lecture?.subject && typeof lecture.subject === "object"
      ? lecture.subject
      : null;

  return (
    subject?.department ||
    lecture?.department ||
    ""
  );
};

// Get academic year from the schedule or its subject.
const getLectureAcademicYear = (lecture) => {
  const subject =
    lecture?.subject && typeof lecture.subject === "object"
      ? lecture.subject
      : null;

  return (
    lecture?.academicYear ||
    subject?.academicYear ||
    ""
  );
};

// Get semester from the schedule or its subject.
const getLectureSemester = (lecture) => {
  const subject =
    lecture?.subject && typeof lecture.subject === "object"
      ? lecture.subject
      : null;

  return (
    lecture?.semester ||
    subject?.semester ||
    ""
  );
};

function Dashboard() {
  const { user } = useAuth();
  return user?.role === "student" ? <StudentHome key={user.id || user._id} /> : <ManagementDashboard />;
}

function ManagementDashboard() {
  const { user } = useAuth();

  const isStudent = user?.role === "student";
  const isDepartmentAdmin = user?.role === "department_admin";
  const isSuperAdmin = user?.role === "super_admin";
  const isAdmin = isDepartmentAdmin || isSuperAdmin;

  const [courses, setCourses] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          subjectsResponse,
          schedulesResponse,
          tasksResponse,
        ] = await Promise.all([
          api.get("/subjects"),
          api.get("/schedules"),
          api.get("/tasks"),
        ]);

        if (cancelled) return;

        const subjectsData = extractArray(
          subjectsResponse.data,
          "subjects"
        );

        const schedulesData = extractArray(
          schedulesResponse.data,
          "schedules"
        );

        const tasksData = extractArray(
          tasksResponse.data,
          "tasks"
        );

        // Subjects are already filtered by the backend
        // according to the authenticated user's role.
        setCourses(subjectsData);
        setTasks(tasksData);

        // Super Admin can see all schedules.
        if (isSuperAdmin) {
          setLectures(schedulesData);
          return;
        }

        // Department Admin must have an assigned department.
        if (isDepartmentAdmin) {
          const adminDepartment = normalizeValue(
            user?.managedDepartment || user?.department
          );

          if (!adminDepartment) {
            setLectures([]);
            return;
          }

          const filteredSchedules = schedulesData.filter(
            (lecture) => {
              const lectureDepartment = normalizeValue(
                getLectureDepartment(lecture)
              );

              // Do not show schedules with missing department data.
              return (
                lectureDepartment !== "" &&
                lectureDepartment === adminDepartment
              );
            }
          );

          setLectures(filteredSchedules);
          return;
        }

        // Students must have complete academic information.
        if (isStudent) {
          const studentDepartment = normalizeValue(
            user?.department
          );

          const studentYear = normalizeValue(
            user?.academicYear
          );

          const studentSemester = normalizeValue(
            user?.semester
          );

          if (
            !studentDepartment ||
            !studentYear ||
            !studentSemester
          ) {
            setLectures([]);
            return;
          }

          const filteredSchedules = schedulesData.filter(
            (lecture) => {
              const lectureDepartment = normalizeValue(
                getLectureDepartment(lecture)
              );

              const lectureYear = normalizeValue(
                getLectureAcademicYear(lecture)
              );

              const lectureSemester = normalizeValue(
                getLectureSemester(lecture)
              );

              // Fail closed when any academic field is missing.
              return (
                lectureDepartment !== "" &&
                lectureYear !== "" &&
                lectureSemester !== "" &&
                lectureDepartment === studentDepartment &&
                lectureYear === studentYear &&
                lectureSemester === studentSemester
              );
            }
          );

          setLectures(filteredSchedules);
          return;
        }

        setLectures([]);
      } catch (err) {
        if (cancelled) return;

        console.error("Dashboard Error:", err);

        setError(
          err.response?.data?.message ||
            "حدث خطأ أثناء تحميل بيانات لوحة التحكم"
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      cancelled = true;
    };
  }, [
    user?.academicYear,
    user?.semester,
    user?.department,
    user?.managedDepartment,
    user?.role, isStudent, isDepartmentAdmin, isSuperAdmin,
  ]);

  // Academic tasks use each student's own completion status.
  const getTaskStatus = (task) => {
    if (isStudent && task.type === "academic") {
      return (
        task.completionStatus ||
        task.studentStatus ||
        "Pending"
      );
    }

    return task.status || "Pending";
  };

  const completedTasks = tasks.filter(
    (task) => getTaskStatus(task) === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => getTaskStatus(task) !== "Completed"
  ).length;

  // Upcoming lectures.
  const now = new Date();
  const todayIndex = now.getDay();

  const currentTime =
    `${String(now.getHours()).padStart(2, "0")}:` +
    `${String(now.getMinutes()).padStart(2, "0")}`;

  const upcomingLectures = [...lectures]
    .filter((lecture) => {
      const lectureDay = weekDays.indexOf(lecture.day);

      if (lectureDay === -1) return false;

      const dayDifference =
        (lectureDay - todayIndex + 7) % 7;

      if (
        dayDifference === 0 &&
        lecture.startTime &&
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

      return (a.startTime || "").localeCompare(
        b.startTime || ""
      );
    })
    .slice(0, 3);

  const todayDate = getTodayDate();

  const upcomingTasks = [...tasks]
    .filter((task) => getTaskStatus(task) !== "Completed")
    .sort((a, b) => {
      const dateA = getDateValue(a.dueDate);
      const dateB = getDateValue(b.dueDate);

      if (!dateA) return 1;
      if (!dateB) return -1;

      return dateA.localeCompare(dateB);
    })
    .slice(0, 3);

  const currentDate = now.toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="dashboard-page">

      {/* Dashboard Welcome */}

      <section className="dashboard-hero mb-4">
        <div className="dashboard-hero-content">

          <span className="dashboard-eyebrow">
            <i className="bi bi-grid-1x2-fill"></i>
            بوابتك الجامعية
          </span>

          <h2 className="dashboard-welcome">
            {getGreeting()}،
            <span>
              {user?.name || "مرحبًا بك"}
            </span>
          </h2>

          <p className="dashboard-description">
            {isStudent
              ? "تابع رحلتك الدراسية، ونظّم محاضراتك ومهامك من مكان واحد."
              : "تابع إدارة العملية التعليمية والمهام الأكاديمية من مكان واحد."}
          </p>

          <div className="dashboard-meta">

            {(user?.department || user?.managedDepartment) && (
              <span>
                <i className="bi bi-building"></i>
                {user?.managedDepartment || user?.department}
              </span>
            )}

            {isStudent && user?.academicYear && (
              <span>
                <i className="bi bi-mortarboard"></i>
                {user.academicYear}
              </span>
            )}

            {isStudent && user?.semester && (
              <span>
                <i className="bi bi-calendar3"></i>
                {user.semester}
              </span>
            )}

            {isAdmin && (
              <span>
                <i className="bi bi-shield-check"></i>
                {isSuperAdmin ? "السوبر أدمن" : "أدمن القسم"}
              </span>
            )}

          </div>
        </div>

        <div className="dashboard-date">
          <i className="bi bi-calendar-event"></i>
          <span>{currentDate}</span>
        </div>

        <div className="dashboard-hero-decoration">
          <i className="bi bi-mortarboard-fill"></i>
        </div>
      </section>

      {/* Loading */}

      {loading && (
        <div className="dashboard-state">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">
              Loading...
            </span>
          </div>

          <p>جاري تحميل بيانات لوحة التحكم...</p>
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

      {!loading && !error && (
        <>

          {/* Statistics */}

          <section className="dashboard-stat-grid mb-4">

            <div>
              <StatCard
                title="المواد الدراسية"
                value={courses.length}
                icon="bi-book"
                color="purple"
                subtitle="المواد المتاحة"
              />
            </div>

            <div>
              <StatCard
                title="محاضرات الأسبوع"
                value={lectures.length}
                icon="bi-calendar-check"
                color="blue"
                subtitle="خلال الأسبوع الحالي"
              />
            </div>

            {isStudent && (
              <>
                <div>
                  <StatCard
                    title="المهام المطلوبة"
                    value={pendingTasks}
                    icon="bi-list-check"
                    color="orange"
                    subtitle="تحتاج إلى إنجاز"
                  />
                </div>

                <div>
                  <StatCard
                    title="المهام المكتملة"
                    value={completedTasks}
                    icon="bi-check-circle"
                    color="green"
                    subtitle="تم إنجازها بنجاح"
                  />
                </div>
              </>
            )}

            {isAdmin && (
              <>
                <div>
                  <StatCard
                    title="المهام الأكاديمية"
                    value={tasks.filter(
                      (task) => task.type === "academic"
                    ).length}
                    icon="bi-list-task"
                    color="orange"
                    subtitle="المهام المنشورة"
                  />
                </div>

                <div>
                  <StatCard
                    title="إدارة النظام"
                    value={isSuperAdmin ? "كاملة" : "القسم"}
                    icon="bi-shield-check"
                    color="green"
                    subtitle="نطاق الصلاحيات"
                  />
                </div>
              </>
            )}

          </section>

          {/* Courses */}

          <section className="dashboard-section mb-4">

            <div className="dashboard-section-header">
              <div>
                <span className="dashboard-section-label">
                  التعلم
                </span>

                <h5>المواد الدراسية</h5>
              </div>

              <Link
                to="/courses"
                className="dashboard-view-link"
              >
                عرض كل المواد
                <i className="bi bi-arrow-left"></i>
              </Link>
            </div>

            {courses.length > 0 ? (
              <div className="row g-3">

                {courses.slice(0, 6).map((subject) => (
                  <div
                    className="col-12 col-md-6 col-xl-4"
                    key={subject._id}
                  >
                    <div className="dashboard-subject-card h-100">

                      <div className="dashboard-subject-icon">
                        <i className="bi bi-book-half"></i>
                      </div>

                      <div className="dashboard-subject-info">

                        <h6>{subject.name}</h6>

                        <span>
                          {subject.code || "بدون كود"}
                        </span>

                        {subject.instructor && (
                          <p>
                            <i className="bi bi-person"></i>
                            الدكتور: {subject.instructor}
                          </p>
                        )}

                      </div>
                    </div>
                  </div>
                ))}

              </div>
            ) : (
              <div className="dashboard-empty">
                <i className="bi bi-journal-x"></i>
                <p>
                  لا توجد مواد دراسية متاحة حاليًا
                </p>
              </div>
            )}

          </section>

          {/* Lectures and Tasks */}

          <div className="row g-3">

            {/* Upcoming Lectures */}

            <div className="col-12 col-xl-7">

              <section className="dashboard-section h-100">

                <div className="dashboard-section-header">
                  <div>
                    <span className="dashboard-section-label">
                      جدولك الجامعي
                    </span>

                    <h5>المحاضرات القادمة</h5>
                  </div>

                  <Link
                    to="/schedule"
                    className="dashboard-view-link"
                  >
                    عرض الجدول
                    <i className="bi bi-arrow-left"></i>
                  </Link>
                </div>

                {upcomingLectures.length > 0 ? (
                  <div className="dashboard-list">

                    {upcomingLectures.map((lecture) => (
                      <div
                        className="lecture-item"
                        key={lecture._id}
                      >

                        <div className="lecture-time">
                          {lecture.startTime || "--:--"}
                        </div>

                        <div className="flex-grow-1">

                          <h6>
                            {lecture.subject?.name ||
                              lecture.title ||
                              "محاضرة"}
                          </h6>

                          <small>
                            <i className="bi bi-calendar3"></i>

                            {arabicDays[lecture.day] ||
                              lecture.day}

                            {" - "}

                            {lecture.location ||
                              "المكان غير محدد"}
                          </small>

                        </div>

                        <span className="dashboard-type-badge">
                          {lectureTypes[lecture.type] ||
                            "محاضرة"}
                        </span>

                      </div>
                    ))}

                  </div>
                ) : (
                  <div className="dashboard-empty">
                    <i className="bi bi-calendar-x"></i>
                    <p>لا توجد محاضرات قادمة</p>
                  </div>
                )}

              </section>
            </div>

            {/* Upcoming Tasks */}

            <div className="col-12 col-xl-5">

              <section className="dashboard-section h-100">

                <div className="dashboard-section-header">
                  <div>
                    <span className="dashboard-section-label">
                      لا تفوّت مواعيدك
                    </span>

                    <h5>
                      {isStudent
                        ? "المهام القادمة"
                        : "المهام الأكاديمية"}
                    </h5>
                  </div>

                  <Link
                    to="/tasks"
                    className="dashboard-view-link"
                  >
                    عرض المهام
                    <i className="bi bi-arrow-left"></i>
                  </Link>
                </div>

                {upcomingTasks.length > 0 ? (
                  <div className="dashboard-list">

                    {upcomingTasks.map((task) => (
                      <div
                        className="task-item"
                        key={task._id}
                      >

                        <div className="flex-grow-1">

                          <h6>{task.title}</h6>

                          <small>
                            <i className="bi bi-clock"></i>
                            موعد التسليم: {formatDate(task.dueDate)}
                          </small>

                          {task.dueDate &&
                            getDateValue(task.dueDate) < todayDate && (
                              <span className="dashboard-overdue">
                                مهمة متأخرة
                              </span>
                            )}

                        </div>

                        <span
                          className={`badge text-bg-${
                            priorityColors[task.priority] ||
                            "secondary"
                          }`}
                        >
                          {priorityLabels[task.priority] || "عادي"}
                        </span>

                      </div>
                    ))}

                  </div>
                ) : (
                  <div className="dashboard-empty">
                    <i className="bi bi-check-circle"></i>
                    <p>لا توجد مهام مطلوبة حاليًا</p>
                  </div>
                )}

              </section>
            </div>

          </div>

          {/* Student Tasks Chart */}

          {isStudent && (
            <section className="dashboard-chart-section mt-4">
                      <DeferredTasksChart
                    completed={completedTasks}
                     pending={pendingTasks}
                         />
            </section>
          )}

          {isAdmin && (
            <div className="alert alert-info mt-4">
              <i className="bi bi-info-circle me-2"></i>
              لمتابعة إنجاز كل طالب في المهام الأكاديمية،
              افتح صفحة المهام واختر متابعة إنجاز الطلاب.
            </div>
          )}

        </>
      )}

    </div>
  );
}

export default Dashboard;
