
import { useEffect, useMemo, useState } from "react";

import {
  getAllCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../services/courseService";

import { useAuth } from "../context/AuthContext";

const emptyForm = {
  title: "",
  code: "",
  department: "",
  academicYear: "",
  semester: "First",
  instructor: "",
  credits: 3,
  description: "",
  level: "Beginner",
};

const semesterLabels = {
  First: "الترم الأول",
  Second: "الترم الثاني",
  Summer: "الترم الصيفي",
};

const departments = [
  { value: "chemistry", label: "كيمياء" },
  { value: "physics", label: "فيزياء" },
  { value: "biology", label: "أحياء" },
  { value: "mathematics", label: "رياضيات" },
];

const academicYears = [
  { value: "First Year", label: "الفرقة الأولى" },
  { value: "Second Year", label: "الفرقة الثانية" },
  { value: "Third Year", label: "الفرقة الثالثة" },
  { value: "Fourth Year", label: "الفرقة الرابعة" },
];

function normalizeDepartment(value) {
  const aliases = {
    "كيمياء": "chemistry",
    "كمياء": "chemistry",
    "Chemistry": "chemistry",
    "فيزياء": "physics",
    "Physics": "physics",
    "أحياء": "biology",
    "احياء": "biology",
    "Biology": "biology",
    "رياضيات": "mathematics",
    "Mathematics": "mathematics",
  };

  const cleanValue = String(value || "").trim();

  return aliases[cleanValue] || cleanValue.toLowerCase();
}

function normalizeAcademicYear(value) {
  const aliases = {
    "الأولى": "First Year",
    "الاولى": "First Year",
    "الفرقة الأولى": "First Year",
    "الفرقة الاولى": "First Year",
    "التانية": "Second Year",
    "الثانية": "Second Year",
    "التانيه": "Second Year",
    "الفرقة الثانية": "Second Year",
    "الفرقة التانية": "Second Year",
    "التالته": "Third Year",
    "الثالثة": "Third Year",
    "الثالثه": "Third Year",
    "الفرقة الثالثة": "Third Year",
    "الفرقة التالته": "Third Year",
    "الرابعة": "Fourth Year",
    "الرابعه": "Fourth Year",
    "الفرقة الرابعة": "Fourth Year",
  };

  const cleanValue = String(value || "").trim();

  return aliases[cleanValue] || cleanValue;
}

function AdminSubjects() {
  const { user } = useAuth();

  const isSuperAdmin = user?.role === "super_admin";
  const isDepartmentAdmin = user?.role === "department_admin";
  const canManageCourses = isSuperAdmin || isDepartmentAdmin;

  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==================================
  // Load Courses
  // ==================================

  const fetchCourses = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAllCourses();

      setCourses(
        Array.isArray(response.courses) ? response.courses : []
      );
    } catch (err) {
      console.error("Courses loading error:", err);

      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء تحميل المواد."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // ==================================
  // Search
  // ==================================

  const filteredCourses = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return courses;

    return courses.filter((course) =>
      [
        course.title,
        course.code,
        course.department,
        course.academicYear,
        course.instructor,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [courses, searchTerm]);

  // ==================================
  // Statistics
  // ==================================

  const departmentsCount = new Set(
    courses
      .map((course) => normalizeDepartment(course.department))
      .filter(Boolean)
  ).size;

  const totalCredits = courses.reduce(
    (total, course) => total + (Number(course.credits) || 0),
    0
  );

  // ==================================
  // Form
  // ==================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);

    setFormData({
      ...emptyForm,
      department: isSuperAdmin
        ? ""
        : normalizeDepartment(
            user?.managedDepartment || user?.department
          ),
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (course) => {
    setEditingId(course._id);

    setFormData({
      title: course.title || "",
      code: course.code || "",
      department: normalizeDepartment(course.department),
      academicYear: normalizeAcademicYear(course.academicYear),
      semester: course.semester || "First",
      instructor: course.instructor || "",
      credits: course.credits ?? 3,
      description: course.description || "",
      level: course.level || "Beginner",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

  // ==================================
  // Create / Update
  // ==================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      title: formData.title.trim(),
      code: formData.code.trim().toUpperCase(),
      description: formData.description.trim(),
      instructor: formData.instructor.trim(),
      category: "General",
      level: formData.level,
      academicYear: normalizeAcademicYear(formData.academicYear),
      semester: formData.semester,
      credits: Number(formData.credits),
    };

    // Only Super Admin sends or changes the department
    if (isSuperAdmin) {
      payload.department = normalizeDepartment(formData.department);
    }

    try {
      if (editingId) {
        await updateCourse(editingId, payload);
        setSuccess("تم تحديث بيانات المادة بنجاح.");
      } else {
        await createCourse(payload);
        setSuccess("تمت إضافة المادة بنجاح.");
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);

      await fetchCourses();
    } catch (err) {
      console.error("Save course error:", err);

      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء حفظ المادة."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==================================
  // Delete
  // ==================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذه المادة؟ لا يمكن التراجع عن هذا الإجراء."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(id);

    try {
      await deleteCourse(id);

      setSuccess("تم حذف المادة بنجاح.");

      await fetchCourses();
    } catch (err) {
      console.error("Delete course error:", err);

      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء حذف المادة."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ==================================
  // Access Protection
  // ==================================

  if (!canManageCourses) {
    return (
      <div className="container py-5" dir="rtl">
        <div className="alert alert-danger">
          ليس لديك صلاحية الوصول إلى صفحة إدارة المواد.
        </div>
      </div>
    );
  }

  // ==================================
  // UI
  // ==================================

  return (
    <div className="admin-subjects-page" dir="rtl">

      {/* Page Header */}

      <div className="admin-subjects-header">
        <div className="admin-subjects-heading">
          <div className="admin-subjects-eyebrow">
            <span className="admin-subjects-eyebrow-dot"></span>
            {isSuperAdmin ? "لوحة تحكم السوبر أدمن" : "لوحة مسؤول القسم"}
          </div>

          <h1>إدارة المواد الدراسية</h1>

          <p>
            {isSuperAdmin
              ? "إدارة المواد الدراسية لجميع الأقسام."
              : `إدارة المواد الدراسية الخاصة بقسم ${
                  user?.managedDepartment || user?.department || ""
                }.`}
          </p>
        </div>

        <button
          type="button"
          className="admin-subjects-add-btn"
          onClick={openAddForm}
        >
          <i className="bi bi-plus-lg"></i>
          <span>إضافة مادة جديدة</span>
        </button>
      </div>

      {/* Alerts */}

      {error && (
        <div className="admin-subjects-alert admin-subjects-alert-error">
          <i className="bi bi-exclamation-circle"></i>
          <span>{error}</span>

          <button type="button" onClick={() => setError("")}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {success && (
        <div className="admin-subjects-alert admin-subjects-alert-success">
          <i className="bi bi-check-circle"></i>
          <span>{success}</span>

          <button type="button" onClick={() => setSuccess("")}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {/* Statistics */}

      <div className="admin-subjects-stats">
        <div className="admin-subject-stat">
          <div className="admin-subject-stat-icon stat-icon-blue">
            <i className="bi bi-journal-bookmark"></i>
          </div>

          <div>
            <span>إجمالي المواد</span>
            <strong>{courses.length}</strong>
          </div>

          <div className="admin-subject-stat-decoration">
            <i className="bi bi-journal-bookmark"></i>
          </div>
        </div>

        <div className="admin-subject-stat">
          <div className="admin-subject-stat-icon stat-icon-purple">
            <i className="bi bi-diagram-3"></i>
          </div>

          <div>
            <span>الأقسام الدراسية</span>
            <strong>{departmentsCount}</strong>
          </div>

          <div className="admin-subject-stat-decoration">
            <i className="bi bi-diagram-3"></i>
          </div>
        </div>

        <div className="admin-subject-stat">
          <div className="admin-subject-stat-icon stat-icon-green">
            <i className="bi bi-clock-history"></i>
          </div>

          <div>
            <span>إجمالي الساعات</span>
            <strong>{totalCredits}</strong>
          </div>

          <div className="admin-subject-stat-decoration">
            <i className="bi bi-clock-history"></i>
          </div>
        </div>
      </div>

      {/* Add / Edit Form */}

      {showForm && (
        <section className="admin-subject-form-section">
          <div className="admin-subject-form-header">
            <div className="admin-subject-form-title">
              <div className="admin-subject-form-icon">
                <i
                  className={`bi ${
                    editingId
                      ? "bi-pencil-square"
                      : "bi-journal-plus"
                  }`}
                ></i>
              </div>

              <div>
                <h2>
                  {editingId
                    ? "تعديل بيانات المادة"
                    : "إضافة مادة جديدة"}
                </h2>

                <p>
                  أدخل بيانات المادة ثم احفظ التغييرات.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="admin-subject-close-btn"
              onClick={closeForm}
              disabled={saving}
              aria-label="إغلاق النموذج"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="admin-subject-form-grid">

              {/* Course Title */}

              <div className="admin-subject-field">
                <label htmlFor="subject-title">اسم المادة</label>

                <div className="admin-subject-input-wrap">
                  <i className="bi bi-book"></i>

                  <input
                    id="subject-title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="مثال: البرمجة"
                    required
                  />
                </div>
              </div>

              {/* Course Code */}

              <div className="admin-subject-field">
                <label htmlFor="subject-code">كود المادة</label>

                <div className="admin-subject-input-wrap">
                  <i className="bi bi-upc-scan"></i>

                  <input
                    id="subject-code"
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    placeholder="مثال: CS101"
                  />
                </div>
              </div>

              {/* Department: Super Admin Only */}

              {isSuperAdmin && (
                <div className="admin-subject-field">
                  <label htmlFor="subject-department">القسم</label>

                  <div className="admin-subject-input-wrap">
                    <i className="bi bi-diagram-3"></i>

                    <select
                      id="subject-department"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      required
                    >
                      <option value="">اختر القسم</option>

                      {departments.map((department) => (
                        <option
                          key={department.value}
                          value={department.value}
                        >
                          {department.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Department Admin Department Info */}

              {isDepartmentAdmin && (
                <div className="admin-subject-field">
                  <label>القسم المسؤول عنه</label>

                  <div className="admin-subject-input-wrap">
                    <i className="bi bi-diagram-3"></i>

                    <input
                      value={
                        user?.managedDepartment ||
                        user?.department ||
                        "غير محدد"
                      }
                      disabled
                      readOnly
                    />
                  </div>
                </div>
              )}

              {/* Academic Year */}

              <div className="admin-subject-field">
                <label htmlFor="subject-year">السنة الدراسية</label>

                <div className="admin-subject-input-wrap">
                  <i className="bi bi-calendar3"></i>

                  <select
                    id="subject-year"
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleChange}
                    required
                  >
                    <option value="">اختر السنة الدراسية</option>

                    {academicYears.map((year) => (
                      <option key={year.value} value={year.value}>
                        {year.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Semester */}

              <div className="admin-subject-field">
                <label htmlFor="subject-semester">الفصل الدراسي</label>

                <div className="admin-subject-input-wrap">
                  <i className="bi bi-calendar2-week"></i>

                  <select
                    id="subject-semester"
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                  >
                    <option value="First">الترم الأول</option>
                    <option value="Second">الترم الثاني</option>
                    <option value="Summer">الترم الصيفي</option>
                  </select>
                </div>
              </div>

              {/* Instructor */}

              <div className="admin-subject-field">
                <label htmlFor="subject-instructor">
                  الدكتور / المحاضر
                </label>

                <div className="admin-subject-input-wrap">
                  <i className="bi bi-person"></i>

                  <input
                    id="subject-instructor"
                    name="instructor"
                    value={formData.instructor}
                    onChange={handleChange}
                    placeholder="اسم الدكتور"
                    required
                  />
                </div>
              </div>

              {/* Credits */}

              <div className="admin-subject-field">
                <label htmlFor="subject-credits">عدد الساعات</label>

                <div className="admin-subject-input-wrap">
                  <i className="bi bi-hourglass-split"></i>

                  <input
                    id="subject-credits"
                    type="number"
                    min="1"
                    name="credits"
                    value={formData.credits}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Level */}

              <div className="admin-subject-field">
                <label htmlFor="subject-level">مستوى المادة</label>

                <div className="admin-subject-input-wrap">
                  <i className="bi bi-bar-chart"></i>

                  <select
                    id="subject-level"
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                  >
                    <option value="Beginner">مبتدئ</option>
                    <option value="Intermediate">متوسط</option>
                    <option value="Advanced">متقدم</option>
                  </select>
                </div>
              </div>

              {/* Description */}

              <div className="admin-subject-field admin-subject-field-full">
                <label htmlFor="subject-description">وصف المادة</label>

                <textarea
                  id="subject-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="اكتب نبذة مختصرة عن المادة..."
                  rows="3"
                  required
                />
              </div>
            </div>

            <div className="admin-subject-form-actions">
              <button
                type="submit"
                className="admin-subject-save-btn"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm"></span>
                    جارٍ الحفظ...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check2"></i>
                    {editingId ? "حفظ التعديلات" : "إضافة المادة"}
                  </>
                )}
              </button>

              <button
                type="button"
                className="admin-subject-cancel-btn"
                onClick={closeForm}
                disabled={saving}
              >
                إلغاء
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Courses Table */}

      <section className="admin-subjects-table-section">
        <div className="admin-subjects-table-header">
          <div>
            <h2>المواد المسجلة</h2>

            <p>
              {isSuperAdmin
                ? "عرض وإدارة المواد الموجودة في جميع الأقسام."
                : "عرض وإدارة المواد الخاصة بقسمك."}
            </p>
          </div>

          <div className="admin-subjects-search">
            <i className="bi bi-search"></i>

            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن مادة أو كود أو قسم..."
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="مسح البحث"
              >
                <i className="bi bi-x"></i>
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="admin-subjects-loading">
            <div className="spinner-border"></div>
            <p>جارٍ تحميل المواد الدراسية...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="admin-subjects-empty">
            <div className="admin-subjects-empty-icon">
              <i
                className={`bi ${
                  searchTerm ? "bi-search" : "bi-journal-x"
                }`}
              ></i>
            </div>

            <h3>
              {searchTerm
                ? "لا توجد نتائج مطابقة"
                : "لا توجد مواد حتى الآن"}
            </h3>

            <p>
              {searchTerm
                ? "جرّب البحث باستخدام اسم أو كود مختلف."
                : "ابدأ بإضافة أول مادة دراسية."}
            </p>

            {!searchTerm && (
              <button
                type="button"
                className="admin-subjects-add-btn"
                onClick={openAddForm}
              >
                <i className="bi bi-plus-lg"></i>
                إضافة أول مادة
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="admin-subjects-results">
              عرض <strong>{filteredCourses.length}</strong> من أصل{" "}
              <strong>{courses.length}</strong> مادة
            </div>

            <div className="table-responsive admin-subjects-table-wrap">
              <table className="admin-subjects-table">
                <thead>
                  <tr>
                    <th>المادة الدراسية</th>
                    <th>كود المادة</th>
                    <th>القسم</th>
                    <th>السنة</th>
                    <th>الفصل الدراسي</th>
                    <th>الساعات</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCourses.map((course) => (
                    <tr key={course._id}>
                      <td>
                        <div className="admin-subject-name-cell">
                          <div className="admin-subject-row-icon">
                            <i className="bi bi-book-half"></i>
                          </div>

                          <div>
                            <strong>{course.title}</strong>

                            <span>
                              {course.instructor || "لم يتم تحديد المحاضر"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="admin-subject-code">
                          {course.code || "—"}
                        </span>
                      </td>

                      <td>
                        {departments.find(
                          (department) =>
                            department.value ===
                            normalizeDepartment(course.department)
                        )?.label || course.department || "—"}
                      </td>

                      <td>
                        {academicYears.find(
                          (year) =>
                            year.value ===
                            normalizeAcademicYear(course.academicYear)
                        )?.label || course.academicYear || "—"}
                      </td>

                      <td>
                        <span className="admin-subject-semester">
                          {semesterLabels[course.semester] ||
                            course.semester ||
                            "—"}
                        </span>
                      </td>

                      <td>
                        <span className="admin-subject-credits">
                          {course.credits ?? 0} ساعة
                        </span>
                      </td>

                      <td>
                        <div className="admin-subject-actions">
                          <button
                            type="button"
                            className="admin-subject-action edit"
                            onClick={() => openEditForm(course)}
                            title="تعديل المادة"
                            aria-label={`تعديل ${course.title}`}
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>

                          <button
                            type="button"
                            className="admin-subject-action delete"
                            onClick={() => handleDelete(course._id)}
                            disabled={deletingId === course._id}
                            title="حذف المادة"
                            aria-label={`حذف ${course.title}`}
                          >
                            {deletingId === course._id ? (
                              <span className="spinner-border spinner-border-sm"></span>
                            ) : (
                              <i className="bi bi-trash3"></i>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default AdminSubjects;
