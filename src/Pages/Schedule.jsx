
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";

const days = [
  { ar: "السبت", en: "Saturday", icon: "bi-calendar2" },
  { ar: "الأحد", en: "Sunday", icon: "bi-sun" },
  { ar: "الإثنين", en: "Monday", icon: "bi-calendar-day" },
  { ar: "الثلاثاء", en: "Tuesday", icon: "bi-calendar-day" },
  { ar: "الأربعاء", en: "Wednesday", icon: "bi-calendar-day" },
  { ar: "الخميس", en: "Thursday", icon: "bi-calendar-week" },
  { ar: "الجمعة", en: "Friday", icon: "bi-moon" },
];

const semesters = [
  { value: "First", label: "الترم الأول" },
  { value: "Second", label: "الترم الثاني" },
  { value: "Summer", label: "الترم الصيفي" },
];

const lectureTypes = [
  { value: "Lecture", label: "محاضرة", icon: "bi-easel", color: "blue" },
  { value: "Section", label: "سكشن", icon: "bi-people", color: "green" },
  { value: "Lab", label: "معمل", icon: "bi-flask", color: "orange" },
];

const emptyForm = {
  title: "",
  subject: "",
  instructor: "",
  day: "Saturday",
  startTime: "",
  endTime: "",
  location: "",
  type: "Lecture",
  academicYear: "",
  semester: "First",
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.errors?.[0]?.message ||
  "حدث خطأ، حاول مرة أخرى.";

function Schedule() {
  const { user } = useAuth();
  const { isDarkMode } = useTheme();

  // Official application roles
  const isSuperAdmin = user?.role === "super_admin";
  const isDepartmentAdmin = user?.role === "department_admin";
  const isStudent = user?.role === "student";

  const isAdmin = isSuperAdmin || isDepartmentAdmin;

  const [lectures, setLectures] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingLecture, setEditingLecture] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [schedulesResponse, subjectsResponse] = await Promise.all([
        api.get("/schedules"),
        api.get("/subjects"),
      ]);

      const schedules = schedulesResponse.data.schedules;
      const subjectsData = subjectsResponse.data.subjects;

      setLectures(Array.isArray(schedules) ? schedules : []);
      setSubjects(Array.isArray(subjectsData) ? subjectsData : []);
    } catch (err) {
      console.error("Schedule loading error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter lectures according to the user's role.
  const displayedLectures = isSuperAdmin
    ? lectures
    : isDepartmentAdmin
      ? lectures.filter((lecture) => {
          const subjectDepartment =
            typeof lecture.subject === "object"
              ? lecture.subject?.department
              : null;

          const adminDepartment =
            user?.managedDepartment || user?.department;

          return (
            !adminDepartment ||
            !subjectDepartment ||
            subjectDepartment === adminDepartment
          );
        })
      : lectures.filter((lecture) => {
          const matchesYear =
            !user?.academicYear ||
            lecture.academicYear === user.academicYear;

          const matchesSemester =
            !user?.semester ||
            lecture.semester === user.semester;

          const subjectDepartment =
            typeof lecture.subject === "object"
              ? lecture.subject?.department
              : null;

          const matchesDepartment =
            !subjectDepartment ||
            !user?.department ||
            subjectDepartment === user.department;

          return (
            matchesYear &&
            matchesSemester &&
            matchesDepartment
          );
        });

  const displayedSubjects = isSuperAdmin
    ? subjects
    : isDepartmentAdmin
      ? subjects.filter((subject) => {
          const adminDepartment =
            user?.managedDepartment || user?.department;

          return (
            !adminDepartment ||
            subject.department === adminDepartment
          );
        })
      : subjects.filter((subject) => {
          const matchesYear =
            !user?.academicYear ||
            subject.academicYear === user.academicYear;

          const matchesSemester =
            !user?.semester ||
            subject.semester === user.semester;

          const matchesDepartment =
            !user?.department ||
            subject.department === user.department;

          return (
            matchesYear &&
            matchesSemester &&
            matchesDepartment
          );
        });

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "subject") {
      const selectedSubject = displayedSubjects.find(
        (subject) => subject._id === value
      );

      if (selectedSubject) {
        setFormData((prev) => ({
          ...prev,
          subject: value,
          title: selectedSubject.name,
          instructor: selectedSubject.instructor || prev.instructor,
          academicYear:
            selectedSubject.academicYear || prev.academicYear,
          semester: selectedSubject.semester || "First",
        }));
      } else {
        setFormData((prev) => ({ ...prev, subject: value }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    setError("");
    setSuccess("");
  };

  const handleAdd = () => {
    if (!isAdmin) return;

    setEditingLecture(null);

    setFormData({
      ...emptyForm,
      academicYear: isStudent ? user?.academicYear || "" : "",
      semester: user?.semester || "First",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleEdit = (lecture) => {
    if (!isAdmin) return;

    setEditingLecture(lecture);

    setFormData({
      title: lecture.title || "",
      subject:
        typeof lecture.subject === "object"
          ? lecture.subject?._id || ""
          : lecture.subject || "",
      instructor: lecture.instructor || "",
      day: lecture.day || "Saturday",
      startTime: lecture.startTime || "",
      endTime: lecture.endTime || "",
      location: lecture.location || "",
      type: lecture.type || "Lecture",
      academicYear: lecture.academicYear || "",
      semester: lecture.semester || "First",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin) {
      setError("ليس لديك صلاحية لإدارة المحاضرات.");
      return;
    }

    if (formData.startTime >= formData.endTime) {
      setError("وقت النهاية يجب أن يكون بعد وقت البداية.");
      return;
    }

    if (!formData.subject) {
      setError("من فضلك اختر المادة الدراسية.");
      return;
    }

    if (!formData.academicYear.trim()) {
      setError("من فضلك أدخل السنة الدراسية.");
      return;
    }

    const payload = {
      title: formData.title.trim(),
      subject: formData.subject,
      instructor: formData.instructor.trim(),
      day: formData.day,
      startTime: formData.startTime,
      endTime: formData.endTime,
      location: formData.location.trim(),
      type: formData.type,
      academicYear: formData.academicYear.trim(),
      semester: formData.semester,
    };

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingLecture) {
        await api.put(`/schedules/${editingLecture._id}`, payload);
        setSuccess("تم تعديل المحاضرة بنجاح.");
      } else {
        await api.post("/schedules", payload);
        setSuccess("تمت إضافة المحاضرة بنجاح.");
      }

      setShowForm(false);
      setEditingLecture(null);
      setFormData(emptyForm);

      await fetchData();
    } catch (err) {
      console.error("Save lecture error:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذه المحاضرة؟"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/schedules/${id}`);
      setSuccess("تم حذف المحاضرة بنجاح.");
      await fetchData();
    } catch (err) {
      console.error("Delete lecture error:", err);
      setError(getErrorMessage(err));
    }
  };

  const getDayLectures = (day) =>
    displayedLectures
      .filter((lecture) => lecture.day === day)
      .sort((a, b) =>
        (a.startTime || "").localeCompare(b.startTime || "")
      );

  const getSubjectName = (lecture) => {
    if (lecture.subject && typeof lecture.subject === "object") {
      return lecture.subject.name || lecture.title;
    }

    return lecture.title;
  };

  const getType = (type) =>
    lectureTypes.find((item) => item.value === type) || lectureTypes[0];

  const getSemesterLabel = (semester) =>
    semesters.find((item) => item.value === semester)?.label || semester;

  const totalLectures = displayedLectures.length;

  const activeDays = days.filter(
    (day) => getDayLectures(day.en).length > 0
  ).length;

  return (
    <div
      className={`schedule-page ${isDarkMode ? "schedule-dark" : "schedule-light"}`}
      data-theme={isDarkMode ? "dark" : "light"}
      dir="rtl"
    >
      <div className="schedule-header">
        <div className="schedule-header-content">
          <div>
            <div className="schedule-eyebrow">
              <i className="bi bi-calendar3"></i>
              البوابة الجامعية
            </div>

            <h2>
              {isAdmin ? "إدارة الجدول الجامعي" : "جدولي الجامعي"}
            </h2>

            <p>
              {isAdmin
                ? "نظّم المحاضرات والمواعيد الدراسية وتابع تفاصيلها بسهولة."
                : "كل محاضراتك ومواعيدك الدراسية في مكان واحد."}
            </p>
          </div>

          {isAdmin && (
            <button className="schedule-add-btn" onClick={handleAdd}>
              <i className="bi bi-plus-lg"></i>
              إضافة محاضرة
            </button>
          )}
        </div>

        <div className="schedule-stats">
          <div className="schedule-stat">
            <div className="stat-icon stat-blue">
              <i className="bi bi-journal-bookmark"></i>
            </div>
            <div>
              <span>إجمالي المحاضرات</span>
              <strong>{totalLectures}</strong>
            </div>
          </div>

          <div className="schedule-stat">
            <div className="stat-icon stat-green">
              <i className="bi bi-calendar-check"></i>
            </div>
            <div>
              <span>أيام الدراسة</span>
              <strong>{activeDays}</strong>
            </div>
          </div>

          <div className="schedule-stat">
            <div className="stat-icon stat-orange">
              <i className="bi bi-book"></i>
            </div>
            <div>
              <span>المواد الدراسية</span>
              <strong>{displayedSubjects.length}</strong>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="schedule-alert schedule-error">
          <i className="bi bi-exclamation-circle"></i>
          {error}
          <button onClick={() => setError("")} aria-label="إغلاق">
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {success && (
        <div className="schedule-alert schedule-success">
          <i className="bi bi-check-circle"></i>
          {success}
          <button onClick={() => setSuccess("")} aria-label="إغلاق">
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {loading ? (
        <div className="schedule-loading">
          <div className="spinner-border text-primary"></div>
          <p>جاري تحميل الجدول الجامعي...</p>
        </div>
      ) : (
        <>
          {showForm && isAdmin && (
            <section className="schedule-form-card">
              <div className="schedule-form-heading">
                <div>
                  <h5>
                    {editingLecture
                      ? "تعديل المحاضرة"
                      : "إضافة محاضرة جديدة"}
                  </h5>
                  <p>أدخل بيانات المحاضرة وحدد موعدها الدراسي.</p>
                </div>

                <button
                  className="schedule-close-btn"
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="schedule-form-grid">
                  <div className="schedule-field">
                    <label>المادة الدراسية</label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    >
                      <option value="">اختر المادة</option>
                      {displayedSubjects.map((subject) => (
                        <option key={subject._id} value={subject._id}>
                          {subject.name} - {subject.code}
                        </option>
                      ))}
                    </select>

                    {displayedSubjects.length === 0 && (
                      <small className="schedule-field-error">
                        لا توجد مواد مسجلة. أضف مادة أولاً.
                      </small>
                    )}
                  </div>

                  <div className="schedule-field">
                    <label>عنوان المحاضرة</label>
                    <input
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="عنوان المحاضرة"
                      required
                    />
                  </div>

                  <div className="schedule-field">
                    <label>اسم الدكتور</label>
                    <input
                      name="instructor"
                      value={formData.instructor}
                      onChange={handleChange}
                      placeholder="اسم المحاضر"
                      required
                    />
                  </div>

                  <div className="schedule-field">
                    <label>اليوم</label>
                    <select
                      name="day"
                      value={formData.day}
                      onChange={handleChange}
                    >
                      {days.map((day) => (
                        <option key={day.en} value={day.en}>
                          {day.ar}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="schedule-field">
                    <label>مكان المحاضرة</label>
                    <input
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="مثال: قاعة 101"
                      required
                    />
                  </div>

                  <div className="schedule-field">
                    <label>نوع المحاضرة</label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                    >
                      {lectureTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="schedule-field">
                    <label>السنة الدراسية</label>
                    <input
                      name="academicYear"
                      value={formData.academicYear}
                      onChange={handleChange}
                      placeholder="مثال: Second Year"
                      required
                    />
                  </div>

                  <div className="schedule-field">
                    <label>الفصل الدراسي</label>
                    <select
                      name="semester"
                      value={formData.semester}
                      onChange={handleChange}
                    >
                      {semesters.map((semester) => (
                        <option
                          key={semester.value}
                          value={semester.value}
                        >
                          {semester.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="schedule-field">
                    <label>وقت البداية</label>
                    <input
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="schedule-field">
                    <label>وقت النهاية</label>
                    <input
                      type="time"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="schedule-form-actions">
                  <button
                    type="submit"
                    className="schedule-add-btn"
                    disabled={saving || displayedSubjects.length === 0}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm"></span>
                        جاري الحفظ...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check2-circle"></i>
                        {editingLecture ? "حفظ التعديلات" : "إضافة المحاضرة"}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="schedule-cancel-btn"
                    disabled={saving}
                    onClick={() => {
                      setShowForm(false);
                      setEditingLecture(null);
                      setFormData(emptyForm);
                    }}
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </section>
          )}

          {!isAdmin && (
            <div className="schedule-info">
              <i className="bi bi-info-circle"></i>
              يعرض الجدول المحاضرات المطابقة لقسمك وسنتك الدراسية وفصلك.
            </div>
          )}

          <div className="schedule-section-heading">
            <div>
              <h4>التوزيع الأسبوعي</h4>
              <p>تابع محاضراتك ومواعيدك على مدار الأسبوع.</p>
            </div>
            <span>7 أيام</span>
          </div>

          <div className="schedule-days-grid">
            {days.map((day, index) => {
              const dayLectures = getDayLectures(day.en);

              return (
                <section className="schedule-day-card" key={day.en}>
                  <div className="schedule-day-heading">
                    <div className="schedule-day-icon">
                      <i className={`bi ${day.icon}`}></i>
                    </div>

                    <div className="schedule-day-title">
                      <h5>{day.ar}</h5>
                      <span>اليوم {index + 1} من الأسبوع</span>
                    </div>

                    <span className="schedule-day-count">
                      {dayLectures.length}
                    </span>
                  </div>

                  <div className="schedule-day-content">
                    {dayLectures.length > 0 ? (
                      dayLectures.map((lecture) => {
                        const type = getType(lecture.type);

                        return (
                          <article
                            className={`schedule-lecture-card type-${type.color}`}
                            key={lecture._id}
                          >
                            <div className="lecture-top">
                              <span className={`lecture-type type-label-${type.color}`}>
                                <i className={`bi ${type.icon}`}></i>
                                {type.label}
                              </span>

                              <span className="lecture-time">
                                <i className="bi bi-clock"></i>
                                {lecture.startTime} - {lecture.endTime}
                              </span>
                            </div>

                            <h6>{getSubjectName(lecture)}</h6>

                            <p className="lecture-instructor">
                              <i className="bi bi-person"></i>
                              {lecture.instructor}
                            </p>

                            <div className="lecture-details">
                              <span>
                                <i className="bi bi-geo-alt"></i>
                                {lecture.location}
                              </span>

                              <span>
                                <i className="bi bi-bookmark"></i>
                                {getSemesterLabel(lecture.semester)}
                              </span>
                            </div>

                            {isAdmin && (
                              <div className="lecture-actions">
                                <button
                                  className="lecture-edit-btn"
                                  onClick={() => handleEdit(lecture)}
                                >
                                  <i className="bi bi-pencil"></i>
                                  تعديل
                                </button>

                                <button
                                  className="lecture-delete-btn"
                                  onClick={() => handleDelete(lecture._id)}
                                >
                                  <i className="bi bi-trash"></i>
                                  حذف
                                </button>
                              </div>
                            )}
                          </article>
                        );
                      })
                    ) : (
                      <div className="schedule-empty-day">
                        <i className="bi bi-calendar2-x"></i>
                        <span>لا توجد محاضرات اليوم</span>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          {displayedLectures.length === 0 && (
            <div className="schedule-empty-main">
              <div className="schedule-empty-icon">
                <i className="bi bi-calendar2-week"></i>
              </div>

              <h5>الجدول فارغ حالياً</h5>

              <p>
                {isAdmin
                  ? "ابدأ بإضافة أول محاضرة إلى الجدول الجامعي."
                  : "لا توجد محاضرات مسجلة تناسب بياناتك الدراسية حالياً."}
              </p>

              {isAdmin && (
                <button className="schedule-add-btn" onClick={handleAdd}>
                  <i className="bi bi-plus-lg"></i>
                  إضافة أول محاضرة
                </button>
              )}
            </div>
          )}
        </>
      )}

      <style>{`
        .schedule-page {
          --schedule-bg: #f5f7fb;
          --schedule-card: #ffffff;
          --schedule-text: #182230;
          --schedule-muted: #778397;
          --schedule-border: #e6eaf0;
          --schedule-input: #ffffff;
          --schedule-soft: #f1f4f9;
          --schedule-shadow: 0 5px 22px rgba(25, 42, 70, 0.045);
          color: var(--schedule-text);
          padding: 8px 4px 32px;
          transition: background .2s ease, color .2s ease;
        }

        .schedule-page.schedule-dark {
          --schedule-bg: #111827;
          --schedule-card: #1b2638;
          --schedule-text: #edf2fa;
          --schedule-muted: #a1aec1;
          --schedule-border: #344155;
          --schedule-input: #121c2c;
          --schedule-soft: #253247;
          --schedule-shadow: 0 6px 24px rgba(0, 0, 0, .18);
        }

        .schedule-header {
          background: var(--schedule-card);
          border: 1px solid var(--schedule-border);
          border-radius: 20px;
          padding: 28px;
          margin-bottom: 28px;
          box-shadow: var(--schedule-shadow);
        }

        .schedule-header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }

        .schedule-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #3975d7;
          background: rgba(55, 117, 215, .10);
          border-radius: 30px;
          padding: 7px 13px;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 15px;
        }

        .schedule-header h2 {
          font-size: clamp(23px, 3vw, 30px);
          font-weight: 800;
          margin: 0 0 9px;
          color: var(--schedule-text);
        }

        .schedule-header p,
        .schedule-section-heading p {
          color: var(--schedule-muted);
          margin: 0;
          font-size: 14px;
        }

        .schedule-add-btn {
          border: 0;
          background: #2868d7;
          color: white;
          border-radius: 11px;
          padding: 12px 19px;
          font-size: 14px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          transition: .2s ease;
          white-space: nowrap;
        }

        .schedule-add-btn:hover {
          background: #1d55b7;
          transform: translateY(-1px);
        }

        .schedule-add-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
          transform: none;
        }

        .schedule-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin-top: 28px;
          padding-top: 22px;
          border-top: 1px solid var(--schedule-border);
        }

        .schedule-stat {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
        }

        .stat-icon {
          width: 46px;
          height: 46px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 13px;
          font-size: 20px;
        }

        .stat-blue { background: rgba(48, 113, 220, .13); color: #4385ed; }
        .stat-green { background: rgba(25, 160, 105, .13); color: #20a879; }
        .stat-orange { background: rgba(230, 146, 44, .14); color: #e69a35; }

        .schedule-stat span {
          display: block;
          color: var(--schedule-muted);
          font-size: 12px;
          margin-bottom: 3px;
        }

        .schedule-stat strong {
          display: block;
          color: var(--schedule-text);
          font-size: 23px;
          font-weight: 800;
          line-height: 1.2;
        }

        .schedule-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 30px 0 17px;
        }

        .schedule-section-heading h4 {
          color: var(--schedule-text);
          font-size: 19px;
          font-weight: 800;
          margin: 0 0 6px;
        }

        .schedule-section-heading > span {
          color: var(--schedule-muted);
          background: var(--schedule-card);
          border: 1px solid var(--schedule-border);
          border-radius: 30px;
          padding: 7px 14px;
          font-size: 12px;
          font-weight: 700;
        }

        .schedule-days-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 17px;
          align-items: start;
        }

        .schedule-day-card {
          background: var(--schedule-card);
          border: 1px solid var(--schedule-border);
          border-radius: 17px;
          overflow: hidden;
          box-shadow: var(--schedule-shadow);
          min-width: 0;
        }

        .schedule-day-heading {
          padding: 17px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid var(--schedule-border);
        }

        .schedule-day-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: rgba(48, 113, 220, .12);
          color: #4c87e8;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          flex-shrink: 0;
        }

        .schedule-day-title {
          flex: 1;
          min-width: 0;
        }

        .schedule-day-title h5 {
          font-size: 15px;
          font-weight: 800;
          color: var(--schedule-text);
          margin: 0 0 4px;
        }

        .schedule-day-title span {
          color: var(--schedule-muted);
          font-size: 11px;
        }

        .schedule-day-count {
          min-width: 29px;
          height: 29px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 9px;
          background: var(--schedule-soft);
          color: var(--schedule-text);
          font-weight: 800;
          font-size: 12px;
        }

        .schedule-day-content {
          padding: 13px;
        }

        .schedule-lecture-card {
          padding: 15px;
          border: 1px solid var(--schedule-border);
          border-right: 3px solid #4385ed;
          border-radius: 12px;
          background: var(--schedule-bg);
          margin-bottom: 11px;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .schedule-lecture-card:last-child {
          margin-bottom: 0;
        }

        .schedule-lecture-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--schedule-shadow);
        }

        .type-green { border-right-color: #20a879; }
        .type-orange { border-right-color: #e69a35; }

        .lecture-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        }

        .lecture-type,
        .lecture-time {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          font-weight: 700;
        }

        .type-label-blue { color: #5590ed; }
        .type-label-green { color: #26ad7d; }
        .type-label-orange { color: #e6a044; }

        .lecture-time {
          color: var(--schedule-muted);
          direction: ltr;
        }

        .schedule-lecture-card h6 {
          color: var(--schedule-text);
          font-size: 15px;
          font-weight: 800;
          margin: 0 0 9px;
          line-height: 1.5;
        }

        .lecture-instructor {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--schedule-muted);
          font-size: 12px;
          margin: 0 0 13px;
        }

        .lecture-details {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          padding-top: 11px;
          border-top: 1px solid var(--schedule-border);
        }

        .lecture-details span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--schedule-muted);
          font-size: 11px;
        }

        .lecture-details i,
        .lecture-instructor i {
          color: #568be0;
        }

        .lecture-actions {
          display: flex;
          gap: 8px;
          margin-top: 13px;
          padding-top: 12px;
          border-top: 1px solid var(--schedule-border);
        }

        .lecture-actions button {
          flex: 1;
          border-radius: 8px;
          padding: 7px;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          background: transparent;
        }

        .lecture-edit-btn {
          color: #4385ed;
          border: 1px solid rgba(67, 133, 237, .4);
        }

        .lecture-delete-btn {
          color: #e05e67;
          border: 1px solid rgba(224, 94, 103, .4);
        }

        .lecture-edit-btn:hover { background: rgba(67, 133, 237, .1); }
        .lecture-delete-btn:hover { background: rgba(224, 94, 103, .1); }

        .schedule-empty-day {
          min-height: 125px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: var(--schedule-muted);
          font-size: 12px;
        }

        .schedule-empty-day i {
          font-size: 25px;
          opacity: .65;
        }

        .schedule-empty-main,
        .schedule-loading {
          background: var(--schedule-card);
          border: 1px solid var(--schedule-border);
          border-radius: 17px;
          text-align: center;
          padding: 45px 20px;
          margin-top: 20px;
          box-shadow: var(--schedule-shadow);
        }

        .schedule-empty-icon {
          width: 65px;
          height: 65px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 18px;
          background: var(--schedule-soft);
          color: var(--schedule-muted);
          font-size: 28px;
          margin: 0 auto 15px;
        }

        .schedule-empty-main h5 {
          color: var(--schedule-text);
          font-weight: 800;
        }

        .schedule-empty-main p,
        .schedule-loading p {
          color: var(--schedule-muted);
          font-size: 13px;
          margin: 8px 0 18px;
        }

        .schedule-loading {
          color: var(--schedule-muted);
        }

        .schedule-loading p {
          margin: 14px 0 0;
        }

        .schedule-alert,
        .schedule-info {
          display: flex;
          align-items: center;
          gap: 10px;
          border-radius: 11px;
          padding: 13px 15px;
          margin-bottom: 17px;
          font-size: 13px;
        }

        .schedule-alert button {
          margin-right: auto;
          border: 0;
          background: transparent;
          color: inherit;
        }

        .schedule-error {
          color: #e36a73;
          background: rgba(220, 65, 75, .1);
          border: 1px solid rgba(220, 65, 75, .2);
        }

        .schedule-success {
          color: #20a879;
          background: rgba(32, 168, 121, .1);
          border: 1px solid rgba(32, 168, 121, .2);
        }

        .schedule-info {
          color: #4385ed;
          background: rgba(67, 133, 237, .1);
          border: 1px solid rgba(67, 133, 237, .2);
        }

        .schedule-form-card {
          background: var(--schedule-card);
          border: 1px solid var(--schedule-border);
          border-radius: 17px;
          padding: 22px;
          margin-bottom: 25px;
          box-shadow: var(--schedule-shadow);
        }

        .schedule-form-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 22px;
        }

        .schedule-form-heading h5 {
          color: var(--schedule-text);
          font-size: 17px;
          font-weight: 800;
          margin: 0 0 6px;
        }

        .schedule-form-heading p {
          color: var(--schedule-muted);
          font-size: 12px;
          margin: 0;
        }

        .schedule-close-btn {
          width: 34px;
          height: 34px;
          border: 1px solid var(--schedule-border);
          border-radius: 9px;
          background: var(--schedule-soft);
          color: var(--schedule-muted);
        }

        .schedule-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px;
        }

        .schedule-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }

        .schedule-field label {
          color: var(--schedule-text);
          font-size: 12px;
          font-weight: 700;
        }

        .schedule-field input,
        .schedule-field select {
          width: 100%;
          min-height: 44px;
          padding: 9px 12px;
          border-radius: 9px;
          border: 1px solid var(--schedule-border);
          background: var(--schedule-input);
          color: var(--schedule-text);
          outline: none;
          font-size: 13px;
          color-scheme: light;
        }

        .schedule-dark .schedule-field input,
        .schedule-dark .schedule-field select {
          color-scheme: dark;
        }

        .schedule-field input:focus,
        .schedule-field select:focus {
          border-color: #4385ed;
          box-shadow: 0 0 0 3px rgba(67, 133, 237, .13);
        }

        .schedule-field input::placeholder {
          color: var(--schedule-muted);
          opacity: .8;
        }

        .schedule-field-error {
          color: #e36a73;
          font-size: 11px;
        }

        .schedule-form-actions {
          display: flex;
          gap: 10px;
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px solid var(--schedule-border);
        }

        .schedule-cancel-btn {
          border: 1px solid var(--schedule-border);
          background: var(--schedule-soft);
          color: var(--schedule-text);
          border-radius: 10px;
          padding: 10px 20px;
          font-size: 13px;
          font-weight: 700;
        }

        @media (max-width: 1100px) {
          .schedule-days-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .schedule-page {
            padding: 4px 0 24px;
          }

          .schedule-header {
            padding: 20px 16px;
            border-radius: 15px;
          }

          .schedule-header-content {
            align-items: stretch;
            flex-direction: column;
          }

          .schedule-add-btn {
            width: 100%;
          }

          .schedule-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px 10px;
            margin-top: 21px;
          }

          .schedule-stat {
            gap: 9px;
          }

          .stat-icon {
            width: 39px;
            height: 39px;
            font-size: 17px;
          }

          .schedule-stat span {
            font-size: 10px;
          }

          .schedule-stat strong {
            font-size: 19px;
          }

          .schedule-days-grid {
            grid-template-columns: 1fr;
            gap: 13px;
          }

          .schedule-form-card {
            padding: 17px 13px;
          }

          .schedule-form-grid {
            grid-template-columns: 1fr;
            gap: 14px;
          }

          .schedule-section-heading h4 {
            font-size: 17px;
          }

          .schedule-form-actions {
            flex-direction: column;
          }

          .schedule-form-actions button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

export default Schedule;
