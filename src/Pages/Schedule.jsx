
import { useEffect, useState } from "react";
import api from "../services/api";

const days = [
  { ar: "السبت", en: "Saturday" },
  { ar: "الأحد", en: "Sunday" },
  { ar: "الإثنين", en: "Monday" },
  { ar: "الثلاثاء", en: "Tuesday" },
  { ar: "الأربعاء", en: "Wednesday" },
  { ar: "الخميس", en: "Thursday" },
  { ar: "الجمعة", en: "Friday" },
];

const semesters = [
  { value: "First", label: "الترم الأول" },
  { value: "Second", label: "الترم الثاني" },
  { value: "Summer", label: "الترم الصيفي" },
];

const lectureTypes = [
  { value: "Lecture", label: "محاضرة" },
  { value: "Section", label: "سكشن" },
  { value: "Lab", label: "معمل" },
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

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
};

const getErrorMessage = (error) => {
  return (
    error.response?.data?.message ||
    error.response?.data?.errors?.[0]?.message ||
    "حدث خطأ، حاول مرة أخرى."
  );
};

function Schedule() {
  const [lectures, setLectures] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [user] = useState(getStoredUser);

  const isAdmin = user?.role === "admin";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingLecture, setEditingLecture] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  // تحميل المحاضرات والمواد
  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const requests = [
        api.get("/schedules"),
        api.get("/subjects"),
      ];

      const [schedulesResponse, subjectsResponse] =
        await Promise.all(requests);

      setLectures(
        Array.isArray(schedulesResponse.data.schedules)
          ? schedulesResponse.data.schedules
          : []
      );

      setSubjects(
        Array.isArray(subjectsResponse.data.subjects)
          ? subjectsResponse.data.subjects
          : []
      );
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

  // فلترة جدول الطالب حسب السنة والترم
  const displayedLectures = isAdmin
    ? lectures
    : lectures.filter((lecture) => {
        const matchesYear =
          !user?.academicYear ||
          lecture.academicYear === user.academicYear;

        const matchesSemester =
          !user?.semester ||
          lecture.semester === user.semester;

        return matchesYear && matchesSemester;
      });

  // تغيير بيانات الفورم
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "subject") {
      const selectedSubject = subjects.find(
        (subject) => subject._id === value
      );

      if (selectedSubject) {
        setFormData((prev) => ({
          ...prev,
          subject: value,
          title: selectedSubject.name,
          instructor: selectedSubject.instructor || prev.instructor,
          academicYear: selectedSubject.academicYear,
          semester: selectedSubject.semester || "First",
        }));
      }
    }

    setError("");
    setSuccess("");
  };

  // فتح فورم الإضافة
  const handleAdd = () => {
    setEditingLecture(null);

    setFormData({
      ...emptyForm,
      academicYear: user?.academicYear || "",
      semester: user?.semester || "First",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // اختيار بيانات المحاضرة للتعديل
  const handleEdit = (lecture) => {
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

  // إضافة أو تعديل محاضرة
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
        await api.put(
          `/schedules/${editingLecture._id}`,
          payload
        );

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

  // حذف محاضرة
  const handleDelete = async (id) => {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      "هل أنت متأكد من حذف المحاضرة؟"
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

  // ترتيب محاضرات اليوم
  const getDayLectures = (day) => {
    return displayedLectures
      .filter((lecture) => lecture.day === day)
      .sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      );
  };

  // اسم المادة
  const getSubjectName = (lecture) => {
    if (lecture.subject && typeof lecture.subject === "object") {
      return lecture.subject.name || lecture.title;
    }

    return lecture.title;
  };

  // اسم اليوم بالعربي
  const getArabicDay = (day) => {
    return days.find((item) => item.en === day)?.ar || day;
  };

  // اسم نوع المحاضرة
  const getTypeLabel = (type) => {
    return (
      lectureTypes.find((item) => item.value === type)?.label ||
      "محاضرة"
    );
  };

  // اسم الترم
  const getSemesterLabel = (semester) => {
    return (
      semesters.find((item) => item.value === semester)?.label ||
      semester
    );
  };

  return (
    <div className="container-fluid">

      {/* عنوان الصفحة */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold">جدول المحاضرات</h3>

          <p className="text-muted mb-0">
            تابع مواعيد محاضراتك خلال الأسبوع
          </p>
        </div>

        {isAdmin && (
          <button
            className="btn btn-primary"
            onClick={handleAdd}
          >
            <i className="bi bi-plus-lg me-2"></i>
            إضافة محاضرة
          </button>
        )}
      </div>

      {/* رسائل الخطأ والنجاح */}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="alert">
          {success}
        </div>
      )}

      {/* تحميل البيانات */}
      {loading ? (
        <div className="text-center py-5">
          <div
            className="spinner-border text-primary"
            role="status"
          >
            <span className="visually-hidden">Loading...</span>
          </div>

          <p className="text-muted mt-3">
            جاري تحميل الجدول الدراسي...
          </p>
        </div>
      ) : (
        <>
          {/* فورم الإضافة والتعديل */}
          {showForm && isAdmin && (
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h5 className="fw-bold mb-3">
                  {editingLecture
                    ? "تعديل المحاضرة"
                    : "إضافة محاضرة جديدة"}
                </h5>

                <form onSubmit={handleSubmit}>
                  <div className="row g-3">

                    <div className="col-md-6">
                      <label className="form-label">
                        المادة الدراسية
                      </label>

                      <select
                        name="subject"
                        className="form-select"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                      >
                        <option value="">
                          اختر المادة
                        </option>

                        {subjects.map((subject) => (
                          <option
                            key={subject._id}
                            value={subject._id}
                          >
                            {subject.name} - {subject.code}
                          </option>
                        ))}
                      </select>

                      {subjects.length === 0 && (
                        <small className="text-danger">
                          لا توجد مواد مسجلة. أضف مادة أولًا.
                        </small>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        عنوان المحاضرة
                      </label>

                      <input
                        type="text"
                        name="title"
                        className="form-control"
                        value={formData.title}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        اسم الدكتور
                      </label>

                      <input
                        type="text"
                        name="instructor"
                        className="form-control"
                        value={formData.instructor}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        اليوم
                      </label>

                      <select
                        name="day"
                        className="form-select"
                        value={formData.day}
                        onChange={handleChange}
                      >
                        {days.map((day) => (
                          <option
                            key={day.en}
                            value={day.en}
                          >
                            {day.ar}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        مكان المحاضرة
                      </label>

                      <input
                        type="text"
                        name="location"
                        className="form-control"
                        placeholder="مثال: قاعة 101"
                        value={formData.location}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        نوع المحاضرة
                      </label>

                      <select
                        name="type"
                        className="form-select"
                        value={formData.type}
                        onChange={handleChange}
                      >
                        {lectureTypes.map((type) => (
                          <option
                            key={type.value}
                            value={type.value}
                          >
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        السنة الدراسية
                      </label>

                      <input
                        type="text"
                        name="academicYear"
                        className="form-control"
                        placeholder="مثال: First Year"
                        value={formData.academicYear}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        الفصل الدراسي
                      </label>

                      <select
                        name="semester"
                        className="form-select"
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

                    <div className="col-md-6">
                      <label className="form-label">
                        وقت البداية
                      </label>

                      <input
                        type="time"
                        name="startTime"
                        className="form-control"
                        value={formData.startTime}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        وقت النهاية
                      </label>

                      <input
                        type="time"
                        name="endTime"
                        className="form-control"
                        value={formData.endTime}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-12 d-flex gap-2">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={saving || subjects.length === 0}
                      >
                        {saving ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            جاري الحفظ...
                          </>
                        ) : editingLecture ? (
                          "حفظ التعديلات"
                        ) : (
                          "إضافة المحاضرة"
                        )}
                      </button>

                      <button
                        type="button"
                        className="btn btn-light"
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

                  </div>
                </form>
              </div>
            </div>
          )}

          {/* معلومات الجدول */}
          {!isAdmin && (
            <div className="alert alert-info">
              <i className="bi bi-info-circle me-2"></i>
              يعرض الجدول المحاضرات المطابقة لسنتك الدراسية وترمك.
            </div>
          )}

          {/* الجدول الأسبوعي */}
          <div className="row g-3">
            {days.map((day) => {
              const dayLectures = getDayLectures(day.en);

              return (
                <div
                  className="col-12 col-md-6 col-xl-4"
                  key={day.en}
                >
                  <div className="card border-0 shadow-sm h-100">

                    <div className="card-header bg-white py-3">
                      <h5 className="fw-bold mb-0">
                        {day.ar}
                      </h5>

                      <small className="text-muted">
                        {dayLectures.length} محاضرة
                      </small>
                    </div>

                    <div className="card-body">
                      {dayLectures.length > 0 ? (
                        dayLectures.map((lecture) => (
                          <div
                            className="lecture-item border rounded-3 p-3 mb-3"
                            key={lecture._id}
                          >
                            <h6 className="fw-bold mb-2">
                              {getSubjectName(lecture)}
                            </h6>

                            <p className="text-muted small mb-2">
                              <i className="bi bi-person me-2"></i>
                              {lecture.instructor}
                            </p>

                            <p className="text-muted small mb-2">
                              <i className="bi bi-clock me-2"></i>
                              {lecture.startTime} - {lecture.endTime}
                            </p>

                            <p className="text-muted small mb-2">
                              <i className="bi bi-geo-alt me-2"></i>
                              {lecture.location}
                            </p>

                            <p className="text-muted small mb-3">
                              <i className="bi bi-bookmark me-2"></i>
                              {getTypeLabel(lecture.type)}
                              {" • "}
                              {getSemesterLabel(lecture.semester)}
                            </p>

                            {isAdmin && (
                              <div className="d-flex gap-2">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => handleEdit(lecture)}
                                >
                                  تعديل
                                </button>

                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() =>
                                    handleDelete(lecture._id)
                                  }
                                >
                                  حذف
                                </button>
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-muted text-center py-4 mb-0">
                          لا توجد محاضرات اليوم
                        </p>
                      )}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>

          {displayedLectures.length === 0 && (
            <div className="alert alert-secondary text-center mt-4">
              لا توجد محاضرات مسجلة لهذا الجدول حاليًا.
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Schedule;
