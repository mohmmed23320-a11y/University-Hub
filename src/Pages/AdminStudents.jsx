import { useEffect, useMemo, useState } from "react";
import {
  getAllStudents,
  updateStudent,
  deleteStudent,
} from "../services/adminService";

import {
  Users,
  GraduationCap,
  Building2,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Save,
  ChevronRight,
  ChevronLeft,
  Filter,
  BookOpen,
  Mail,
  UserRound,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const PAGE_SIZE = 8;

function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingStudent, setEditingStudent] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);

  // تحميل الطلاب
  const loadStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllStudents();
      setStudents(data.students || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "فشل تحميل بيانات الطلاب"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  // استخراج الأقسام والسنوات والفصول الموجودة بالفعل
  const departments = useMemo(
    () =>
      [...new Set(students.map((s) => s.department).filter(Boolean))].sort(),
    [students]
  );

  const academicYears = useMemo(
    () =>
      [...new Set(students.map((s) => s.academicYear).filter(Boolean))].sort(),
    [students]
  );

  const semesters = useMemo(
    () =>
      [...new Set(students.map((s) => s.semester).filter(Boolean))].sort(),
    [students]
  );

  // تصفية الطلاب
  const filteredStudents = useMemo(() => {
    const value = search.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        !value ||
        [
          student.name,
          student.email,
          student.department,
          student.academicYear,
          student.semester,
        ]
          .filter(Boolean)
          .some((item) => String(item).toLowerCase().includes(value));

      const matchesDepartment =
        !departmentFilter || student.department === departmentFilter;

      const matchesYear =
        !yearFilter || student.academicYear === yearFilter;

      const matchesSemester =
        !semesterFilter || student.semester === semesterFilter;

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesYear &&
        matchesSemester
      );
    });
  }, [
    students,
    search,
    departmentFilter,
    yearFilter,
    semesterFilter,
  ]);

  // إحصائيات الصفحة
  const stats = useMemo(() => {
    return {
      total: students.length,
      departments: departments.length,
      filtered: filteredStudents.length,
    };
  }, [students, departments, filteredStudents]);

  // ترقيم الصفحات
  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / PAGE_SIZE)
  );

  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, departmentFilter, yearFilter, semesterFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // فتح نموذج التعديل
  const handleEdit = (student) => {
    setEditingStudent({
      _id: student._id,
      name: student.name || "",
      email: student.email || "",
      department: student.department || "",
      academicYear: student.academicYear || "",
      semester: student.semester || "",
    });

    setError("");
    setSuccess("");
  };

  // تحديث حقول النموذج
  const handleChange = (e) => {
    const { name, value } = e.target;

    setEditingStudent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // حفظ التعديلات
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const { _id, ...studentData } = editingStudent;

      await updateStudent(_id, studentData);

      setEditingStudent(null);
      setSuccess("تم تحديث بيانات الطالب بنجاح");

      await loadStudents();
    } catch (err) {
      setError(
        err.response?.data?.message || "فشل تحديث بيانات الطالب"
      );
    } finally {
      setSaving(false);
    }
  };

  // حذف طالب
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذا الطالب؟ لا يمكن التراجع عن هذه العملية."
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await deleteStudent(id);

      setSuccess("تم حذف الطالب بنجاح");

      if (editingStudent?._id === id) {
        setEditingStudent(null);
      }

      await loadStudents();
    } catch (err) {
      setError(
        err.response?.data?.message || "فشل حذف الطالب"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // مسح الفلاتر
  const clearFilters = () => {
    setSearch("");
    setDepartmentFilter("");
    setYearFilter("");
    setSemesterFilter("");
    setCurrentPage(1);
  };

  const getInitial = (name) => {
    return name?.trim()?.charAt(0)?.toUpperCase() || "؟";
  };

  return (
    <div className="admin-students-page" dir="rtl">
      <style>{`
        .admin-students-page {
          --as-primary: #08a9e8;
          --as-primary-dark: #078bc4;
          --as-text: #172033;
          --as-muted: #758197;
          --as-border: #e7ebf1;
          --as-card: #ffffff;
          --as-surface: #f7f9fc;
          --as-input: #ffffff;
          --as-shadow: 0 8px 30px rgba(20, 35, 60, .055);
          color: var(--as-text);
          width: 100%;
          min-height: 100%;
          padding: 28px;
          font-family: inherit;
        }

        .admin-students-page * {
          box-sizing: border-box;
        }

        .as-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          flex-wrap: wrap;
          margin-bottom: 26px;
        }

        .as-heading {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .as-heading-icon {
          width: 54px;
          height: 54px;
          border-radius: 17px;
          display: grid;
          place-items: center;
          color: white;
          background: linear-gradient(135deg, #12b9ef, #087bc5);
          box-shadow: 0 8px 20px rgba(8, 169, 232, .22);
        }

        .as-heading h2 {
          font-size: 25px;
          font-weight: 800;
          margin: 0 0 6px;
          color: var(--as-text);
        }

        .as-heading p {
          margin: 0;
          color: var(--as-muted);
          font-size: 13px;
        }

        .as-refresh {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid var(--as-border);
          background: var(--as-card);
          color: var(--as-text);
          border-radius: 12px;
          padding: 11px 16px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .as-refresh:hover {
          border-color: var(--as-primary);
          color: var(--as-primary);
          transform: translateY(-1px);
        }

        .as-refresh:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .as-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 22px;
        }

        .as-stat-card {
          background: var(--as-card);
          border: 1px solid var(--as-border);
          border-radius: 17px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 15px;
          box-shadow: var(--as-shadow);
          min-width: 0;
        }

        .as-stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .as-stat-icon.blue {
          color: #079bd8;
          background: rgba(8, 169, 232, .12);
        }

        .as-stat-icon.purple {
          color: #8b68e8;
          background: rgba(139, 104, 232, .12);
        }

        .as-stat-icon.green {
          color: #16a779;
          background: rgba(22, 167, 121, .12);
        }

        .as-stat-label {
          font-size: 12px;
          color: var(--as-muted);
          margin-bottom: 5px;
        }

        .as-stat-value {
          font-size: 25px;
          line-height: 1.2;
          font-weight: 800;
          color: var(--as-text);
        }

        .as-panel {
          background: var(--as-card);
          border: 1px solid var(--as-border);
          border-radius: 18px;
          box-shadow: var(--as-shadow);
          margin-bottom: 22px;
          overflow: hidden;
        }

        .as-panel-header {
          padding: 20px 22px;
          border-bottom: 1px solid var(--as-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        .as-panel-title {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 16px;
          font-weight: 800;
          color: var(--as-text);
          margin: 0;
        }

        .as-panel-body {
          padding: 22px;
        }

        .as-filters {
          display: grid;
          grid-template-columns: minmax(220px, 2fr) repeat(3, minmax(140px, 1fr));
          gap: 12px;
        }

        .as-field {
          min-width: 0;
        }

        .as-field label {
          display: block;
          color: var(--as-muted);
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .as-input-wrap {
          position: relative;
        }

        .as-input-icon {
          position: absolute;
          right: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--as-muted);
          pointer-events: none;
        }

        .as-control {
          width: 100%;
          height: 44px;
          border: 1px solid var(--as-border);
          background: var(--as-input);
          color: var(--as-text);
          border-radius: 11px;
          padding: 0 13px;
          font-family: inherit;
          font-size: 13px;
          outline: none;
          transition: .2s;
        }

        .as-control:focus {
          border-color: var(--as-primary);
          box-shadow: 0 0 0 3px rgba(8, 169, 232, .10);
        }

        .as-search-input {
          padding-right: 40px;
        }

        .as-filter-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 16px;
        }

        .as-results-count {
          color: var(--as-muted);
          font-size: 12px;
        }

        .as-clear-btn {
          border: 0;
          background: transparent;
          color: var(--as-primary);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          padding: 5px;
        }

        .as-alert {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 16px;
          border-radius: 12px;
          margin-bottom: 18px;
          font-size: 13px;
          font-weight: 600;
        }

        .as-alert.success {
          background: rgba(22, 167, 121, .10);
          border: 1px solid rgba(22, 167, 121, .22);
          color: #15956d;
        }

        .as-alert.error {
          background: rgba(220, 53, 69, .09);
          border: 1px solid rgba(220, 53, 69, .20);
          color: #dc3545;
        }

        .as-alert button {
          margin-right: auto;
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
          display: flex;
        }

        .as-edit-form {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .as-edit-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 20px;
        }

        .as-btn {
          min-height: 40px;
          border-radius: 10px;
          padding: 9px 16px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .as-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .as-btn-primary {
          border: 1px solid var(--as-primary);
          background: var(--as-primary);
          color: white;
        }

        .as-btn-primary:hover {
          background: var(--as-primary-dark);
        }

        .as-btn-secondary {
          border: 1px solid var(--as-border);
          background: var(--as-surface);
          color: var(--as-text);
        }

        .as-table-wrap {
          overflow-x: auto;
          width: 100%;
        }

        .as-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          min-width: 850px;
          text-align: right;
        }

        .as-table th {
          background: var(--as-surface);
          color: var(--as-muted);
          font-size: 12px;
          font-weight: 800;
          padding: 15px 16px;
          white-space: nowrap;
          border-bottom: 1px solid var(--as-border);
        }

        .as-table td {
          padding: 14px 16px;
          border-bottom: 1px solid var(--as-border);
          color: var(--as-text);
          font-size: 13px;
          vertical-align: middle;
        }

        .as-table tbody tr {
          transition: background .15s;
        }

        .as-table tbody tr:hover {
          background: var(--as-surface);
        }

        .as-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .as-student {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 180px;
        }

        .as-avatar {
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          border-radius: 12px;
          display: grid;
          place-items: center;
          color: #078bc4;
          background: rgba(8, 169, 232, .12);
          font-size: 15px;
          font-weight: 800;
        }

        .as-student-name {
          font-weight: 800;
          color: var(--as-text);
          margin-bottom: 3px;
        }

        .as-student-sub {
          font-size: 11px;
          color: var(--as-muted);
        }

        .as-email {
          color: var(--as-muted);
          direction: ltr;
          text-align: right;
          white-space: nowrap;
        }

        .as-chip {
          display: inline-flex;
          align-items: center;
          border-radius: 8px;
          padding: 6px 9px;
          background: var(--as-surface);
          border: 1px solid var(--as-border);
          color: var(--as-text);
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
        }

        .as-actions {
          display: flex;
          gap: 7px;
          align-items: center;
        }

        .as-icon-btn {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: .2s;
          background: transparent;
        }

        .as-icon-btn.edit {
          border: 1px solid rgba(8, 169, 232, .35);
          color: var(--as-primary);
        }

        .as-icon-btn.edit:hover {
          background: rgba(8, 169, 232, .12);
        }

        .as-icon-btn.delete {
          border: 1px solid rgba(220, 53, 69, .28);
          color: #dc5361;
        }

        .as-icon-btn.delete:hover {
          background: rgba(220, 53, 69, .10);
        }

        .as-empty,
        .as-loading {
          text-align: center;
          padding: 55px 20px;
          color: var(--as-muted);
        }

        .as-empty-icon {
          width: 58px;
          height: 58px;
          border-radius: 18px;
          display: grid;
          place-items: center;
          margin: 0 auto 15px;
          color: var(--as-muted);
          background: var(--as-surface);
        }

        .as-empty h4 {
          font-size: 15px;
          color: var(--as-text);
          font-weight: 800;
          margin-bottom: 7px;
        }

        .as-empty p {
          font-size: 12px;
          margin: 0;
        }

        .as-table-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 17px 22px;
          border-top: 1px solid var(--as-border);
          flex-wrap: wrap;
        }

        .as-pagination {
          display: flex;
          align-items: center;
          gap: 6px;
          direction: ltr;
        }

        .as-page-btn {
          min-width: 34px;
          height: 34px;
          border-radius: 9px;
          border: 1px solid var(--as-border);
          color: var(--as-text);
          background: var(--as-card);
          cursor: pointer;
          display: grid;
          place-items: center;
          font-size: 12px;
        }

        .as-page-btn.active {
          color: white;
          border-color: var(--as-primary);
          background: var(--as-primary);
        }

        .as-page-btn:disabled {
          opacity: .4;
          cursor: not-allowed;
        }

        @keyframes as-spin {
          to { transform: rotate(360deg); }
        }

        .as-spin {
          animation: as-spin 1s linear infinite;
        }

        /* الوضع الداكن */
        body.dark-mode .admin-students-page,
        body[data-theme="dark"] .admin-students-page,
        .dark-mode .admin-students-page,
        [data-theme="dark"] .admin-students-page,
        body.theme-dark .admin-students-page {
          --as-text: #edf4fc;
          --as-muted: #9aaac0;
          --as-border: #26364b;
          --as-card: #172538;
          --as-surface: #1d2d42;
          --as-input: #122034;
          --as-shadow: 0 8px 30px rgba(0, 0, 0, .12);
        }

        @media (max-width: 1000px) {
          .as-filters {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .admin-students-page {
            padding: 17px 12px;
          }

          .as-stats {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .as-stat-card {
            padding: 15px;
          }

          .as-heading h2 {
            font-size: 21px;
          }

          .as-filters {
            grid-template-columns: 1fr;
          }

          .as-panel-body {
            padding: 15px;
          }

          .as-panel-header {
            padding: 16px;
          }

          .as-edit-form {
            grid-template-columns: 1fr;
          }

          .as-table-footer {
            padding: 14px;
          }
        }
      `}</style>

      {/* رأس الصفحة */}
      <div className="as-header">
        <div className="as-heading">
          <div className="as-heading-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>إدارة الطلاب</h2>
            <p>إدارة ومتابعة بيانات طلاب الجامعة</p>
          </div>
        </div>

        <button
          className="as-refresh"
          onClick={loadStudents}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "as-spin" : ""} />
          تحديث البيانات
        </button>
      </div>

      {/* رسائل التنبيه */}
      {error && (
        <div className="as-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="as-alert success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* الإحصائيات */}
      <div className="as-stats">
        <div className="as-stat-card">
          <div className="as-stat-icon blue">
            <Users size={23} />
          </div>
          <div>
            <div className="as-stat-label">إجمالي الطلاب</div>
            <div className="as-stat-value">{stats.total}</div>
          </div>
        </div>

        <div className="as-stat-card">
          <div className="as-stat-icon purple">
            <Building2 size={23} />
          </div>
          <div>
            <div className="as-stat-label">الأقسام الدراسية</div>
            <div className="as-stat-value">{stats.departments}</div>
          </div>
        </div>

        <div className="as-stat-card">
          <div className="as-stat-icon green">
            <Filter size={23} />
          </div>
          <div>
            <div className="as-stat-label">نتائج البحث الحالية</div>
            <div className="as-stat-value">{stats.filtered}</div>
          </div>
        </div>
      </div>

      {/* البحث والفلاتر */}
      <div className="as-panel">
        <div className="as-panel-header">
          <h3 className="as-panel-title">
            <Search size={18} />
            البحث وتصفية الطلاب
          </h3>
        </div>

        <div className="as-panel-body">
          <div className="as-filters">
            <div className="as-field">
              <label>البحث عن طالب</label>
              <div className="as-input-wrap">
                <Search className="as-input-icon" size={17} />
                <input
                  className="as-control as-search-input"
                  type="search"
                  placeholder="الاسم أو البريد الإلكتروني..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="as-field">
              <label>القسم الدراسي</label>
              <select
                className="as-control"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                <option value="">كل الأقسام</option>
                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>

            <div className="as-field">
              <label>السنة الدراسية</label>
              <select
                className="as-control"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              >
                <option value="">كل السنوات</option>
                {academicYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div className="as-field">
              <label>الفصل الدراسي</label>
              <select
                className="as-control"
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
              >
                <option value="">كل الفصول</option>
                {semesters.map((semester) => (
                  <option key={semester} value={semester}>
                    {semester}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="as-filter-footer">
            <span className="as-results-count">
              يتم عرض {filteredStudents.length} من أصل {students.length} طالب
            </span>

            <button className="as-clear-btn" onClick={clearFilters}>
              مسح جميع الفلاتر
            </button>
          </div>
        </div>
      </div>

      {/* نموذج تعديل الطالب */}
      {editingStudent && (
        <div className="as-panel">
          <div className="as-panel-header">
            <h3 className="as-panel-title">
              <Pencil size={18} />
              تعديل بيانات الطالب
            </h3>

            <button
              className="as-icon-btn delete"
              onClick={() => setEditingStudent(null)}
              type="button"
              title="إغلاق"
            >
              <X size={17} />
            </button>
          </div>

          <div className="as-panel-body">
            <form onSubmit={handleUpdate}>
              <div className="as-edit-form">
                <div className="as-field">
                  <label>اسم الطالب</label>
                  <div className="as-input-wrap">
                    <UserRound className="as-input-icon" size={16} />
                    <input
                      className="as-control"
                      style={{ paddingRight: 40 }}
                      type="text"
                      name="name"
                      value={editingStudent.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="as-field">
                  <label>البريد الإلكتروني</label>
                  <div className="as-input-wrap">
                    <Mail className="as-input-icon" size={16} />
                    <input
                      className="as-control"
                      style={{ paddingRight: 40 }}
                      type="email"
                      name="email"
                      value={editingStudent.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="as-field">
                  <label>القسم الدراسي</label>
                  <input
                    className="as-control"
                    type="text"
                    name="department"
                    value={editingStudent.department}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="as-field">
                  <label>السنة الدراسية</label>
                  <input
                    className="as-control"
                    type="text"
                    name="academicYear"
                    value={editingStudent.academicYear}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="as-field">
                  <label>الفصل الدراسي</label>
                  <input
                    className="as-control"
                    type="text"
                    name="semester"
                    value={editingStudent.semester}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="as-edit-actions">
                <button
                  className="as-btn as-btn-primary"
                  type="submit"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
                </button>

                <button
                  className="as-btn as-btn-secondary"
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  disabled={saving}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* جدول الطلاب */}
      <div className="as-panel">
        <div className="as-panel-header">
          <h3 className="as-panel-title">
            <Users size={19} />
            قائمة الطلاب
          </h3>

          <span className="as-chip">
            {filteredStudents.length} طالب
          </span>
        </div>

        {loading ? (
          <div className="as-loading">
            <RefreshCw size={25} className="as-spin" />
            <p style={{ marginTop: 12 }}>جاري تحميل بيانات الطلاب...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="as-empty">
            <div className="as-empty-icon">
              <Users size={27} />
            </div>
            <h4>لا توجد نتائج</h4>
            <p>لم يتم العثور على طلاب مطابقين لعملية البحث أو الفلترة</p>
          </div>
        ) : (
          <>
            <div className="as-table-wrap">
              <table className="as-table">
                <thead>
                  <tr>
                    <th>الطالب</th>
                    <th>البريد الإلكتروني</th>
                    <th>القسم</th>
                    <th>السنة الدراسية</th>
                    <th>الفصل الدراسي</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedStudents.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <div className="as-student">
                          <div className="as-avatar">
                            {getInitial(student.name)}
                          </div>

                          <div>
                            <div className="as-student-name">
                              {student.name || "بدون اسم"}
                            </div>
                            <div className="as-student-sub">
                              طالب جامعي
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="as-email">
                          {student.email || "—"}
                        </div>
                      </td>

                      <td>
                        <span className="as-chip">
                          {student.department || "غير محدد"}
                        </span>
                      </td>

                      <td>
                        {student.academicYear || "—"}
                      </td>

                      <td>
                        {student.semester || "—"}
                      </td>

                      <td>
                        <div className="as-actions">
                          <button
                            className="as-icon-btn edit"
                            title="تعديل بيانات الطالب"
                            onClick={() => handleEdit(student)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="as-icon-btn delete"
                            title="حذف الطالب"
                            onClick={() => handleDelete(student._id)}
                            disabled={deletingId === student._id}
                          >
                            {deletingId === student._id ? (
                              <RefreshCw size={15} className="as-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* أسفل الجدول */}
            <div className="as-table-footer">
              <span className="as-results-count">
                عرض {(currentPage - 1) * PAGE_SIZE + 1} -{" "}
                {Math.min(currentPage * PAGE_SIZE, filteredStudents.length)}
                {" "}من {filteredStudents.length} طالب
              </span>

              <div className="as-pagination">
                <button
                  className="as-page-btn"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  title="الصفحة السابقة"
                >
                  <ChevronRight size={17} />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (page) =>
                      page === 1 ||
                      page === totalPages ||
                      Math.abs(page - currentPage) <= 1
                  )
                  .map((page, index, pages) => (
                    <span
                      key={page}
                      style={{ display: "contents" }}
                    >
                      {index > 0 && page - pages[index - 1] > 1 && (
                        <span style={{ color: "var(--as-muted)" }}>...</span>
                      )}

                      <button
                        className={`as-page-btn ${
                          currentPage === page ? "active" : ""
                        }`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    </span>
                  ))}

                <button
                  className="as-page-btn"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  title="الصفحة التالية"
                >
                  <ChevronLeft size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminStudents;