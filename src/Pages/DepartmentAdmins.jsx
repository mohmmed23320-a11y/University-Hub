
import { useEffect, useMemo, useState } from "react";

import {
  getAllStudents,
  getDepartmentAdmins,
  createDepartmentAdmin,
  updateDepartmentAdmin,
  deleteDepartmentAdmin,
} from "../services/adminService";

import {
  ShieldCheck,
  Users,
  Building2,
  GraduationCap,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Crown,
  Mail,
  UserRound,
} from "lucide-react";

function DepartmentAdmins() {
  const [admins, setAdmins] = useState([]);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initialForm = {
    email: "",
    name: "",
    department: "",
  };

  const [formData, setFormData] = useState(initialForm);

  // ==================================
  // تحميل مسؤولي الأقسام
  // ==================================

  const loadAdmins = async () => {
    const data = await getDepartmentAdmins();

    setAdmins(data.departmentAdmins || data.admins || []);
  };

  // ==================================
  // تحميل الطلاب
  // ==================================

  const loadStudents = async () => {
    const data = await getAllStudents();

    setStudents(data.students || []);
  };

  // ==================================
  // تحميل البيانات عند فتح الصفحة
  // ==================================

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        loadAdmins(),
        loadStudents(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء تحميل البيانات"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ==================================
  // الإحصائيات
  // ==================================

  const departmentsCount = useMemo(() => {
    return new Set(
      admins
        .map(
          (admin) =>
            admin.managedDepartment || admin.department
        )
        .filter(Boolean)
    ).size;
  }, [admins]);

  // ==================================
  // البحث
  // ==================================

  const filteredAdmins = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return admins;

    return admins.filter((admin) =>
      [
        admin.name,
        admin.email,
        admin.department,
        admin.managedDepartment,
      ]
        .filter(Boolean)
        .some((item) =>
          String(item).toLowerCase().includes(value)
        )
    );
  }, [admins, search]);

  // ==================================
  // تحديث النموذج
  // ==================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==================================
  // إعادة النموذج
  // ==================================

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  // ==================================
  // ترقية طالب أو تعديل مسؤول
  // ==================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      if (editingId) {
        // تعديل مسؤول قسم موجود
        await updateDepartmentAdmin(editingId, {
          name: formData.name.trim(),
          email: formData.email.trim(),
          department: formData.department.trim(),
        });

        setSuccess("تم تحديث بيانات مسؤول القسم بنجاح");
      } else {
        // ترقية طالب موجود بالإيميل فقط
        const result = await createDepartmentAdmin({
          email: formData.email.trim(),
        });

        setSuccess(
          result.message || "تمت ترقية الطالب بنجاح"
        );
      }

      resetForm();
      await loadData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء تنفيذ العملية"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==================================
  // تعديل مسؤول
  // ==================================

  const handleEdit = (admin) => {
    setEditingId(admin._id);

    setFormData({
      name: admin.name || "",
      email: admin.email || "",
      department:
        admin.managedDepartment || admin.department || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==================================
  // حذف مسؤول
  // ==================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف مسؤول القسم؟"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteDepartmentAdmin(id);

      setSuccess("تم حذف مسؤول القسم بنجاح");

      if (editingId === id) {
        resetForm();
      }

      await loadData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء حذف المسؤول"
      );
    }
  };

  // ==================================
  // الأحرف الأولى للاسم
  // ==================================

  const getInitial = (name) =>
    name?.trim()?.charAt(0)?.toUpperCase() || "؟";

  // ==================================
  // واجهة الصفحة
  // ==================================

  return (
    <div className="super-admin-page" dir="rtl">
      <style>{`
        .super-admin-page {
          --sa-text: #172033;
          --sa-muted: #7b879a;
          --sa-card: #fff;
          --sa-surface: #f6f9fd;
          --sa-border: #e6ebf2;
          --sa-primary: #08a9e8;
          --sa-shadow: 0 8px 30px rgba(20,35,60,.055);
          color: var(--sa-text);
          padding: 28px;
          width: 100%;
          min-height: 100%;
          font-family: inherit;
        }

        .super-admin-page * {
          box-sizing: border-box;
        }

        .sa-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          flex-wrap: wrap;
          margin-bottom: 25px;
        }

        .sa-heading {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .sa-heading-icon {
          width: 56px;
          height: 56px;
          border-radius: 17px;
          display: grid;
          place-items: center;
          color: #fff;
          background: linear-gradient(135deg,#13b8ed,#087bc5);
        }

        .sa-heading h2 {
          font-size: 25px;
          font-weight: 800;
          margin: 0 0 6px;
          color: var(--sa-text);
        }

        .sa-heading p {
          font-size: 13px;
          margin: 0;
          color: var(--sa-muted);
        }

        .sa-role {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(8,169,232,.11);
          border: 1px solid rgba(8,169,232,.2);
          color: var(--sa-primary);
          padding: 10px 15px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 800;
        }

        .sa-stats {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 16px;
          margin-bottom: 23px;
        }

        .sa-stat {
          background: var(--sa-card);
          border: 1px solid var(--sa-border);
          box-shadow: var(--sa-shadow);
          border-radius: 17px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .sa-stat-icon {
          width: 49px;
          height: 49px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 14px;
        }

        .sa-blue {
          background: rgba(8,169,232,.12);
          color: #08a9e8;
        }

        .sa-purple {
          background: rgba(139,104,232,.12);
          color: #8b68e8;
        }

        .sa-green {
          background: rgba(22,167,121,.12);
          color: #16a779;
        }

        .sa-stat-label {
          font-size: 12px;
          color: var(--sa-muted);
          margin-bottom: 5px;
        }

        .sa-stat-number {
          font-size: 26px;
          font-weight: 800;
          color: var(--sa-text);
        }

        .sa-panel {
          background: var(--sa-card);
          border: 1px solid var(--sa-border);
          box-shadow: var(--sa-shadow);
          border-radius: 18px;
          overflow: hidden;
          margin-bottom: 22px;
        }

        .sa-panel-head {
          padding: 20px 22px;
          border-bottom: 1px solid var(--sa-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        .sa-panel-title {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 16px;
          font-weight: 800;
          color: var(--sa-text);
          margin: 0;
        }

        .sa-panel-body {
          padding: 22px;
        }

        .sa-note {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          background: rgba(8,169,232,.07);
          border: 1px solid rgba(8,169,232,.17);
          border-radius: 12px;
          padding: 13px 15px;
          color: var(--sa-muted);
          font-size: 12px;
          line-height: 1.8;
          margin-bottom: 20px;
        }

        .sa-form-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 17px;
        }

        .sa-field label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          color: var(--sa-muted);
          margin-bottom: 8px;
        }

        .sa-control-wrap {
          position: relative;
        }

        .sa-field-icon {
          position: absolute;
          right: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--sa-muted);
          pointer-events: none;
        }

        .sa-control {
          width: 100%;
          height: 45px;
          border: 1px solid var(--sa-border);
          border-radius: 11px;
          background: var(--sa-card);
          color: var(--sa-text);
          outline: none;
          padding: 0 13px;
          font-family: inherit;
          font-size: 13px;
          transition: .2s;
        }

        .sa-control.with-icon {
          padding-right: 40px;
        }

        .sa-control:focus {
          border-color: var(--sa-primary);
          box-shadow: 0 0 0 3px rgba(8,169,232,.1);
        }

        .sa-control:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .sa-help {
          display: block;
          font-size: 11px;
          color: var(--sa-muted);
          margin-top: 7px;
        }

        .sa-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 22px;
        }

        .sa-btn {
          border-radius: 10px;
          padding: 11px 18px;
          min-height: 42px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          font-family: inherit;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .sa-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .sa-btn-primary {
          border: 1px solid var(--sa-primary);
          color: #fff;
          background: var(--sa-primary);
        }

        .sa-btn-primary:hover {
          background: #078bc4;
        }

        .sa-btn-secondary {
          background: var(--sa-surface);
          border: 1px solid var(--sa-border);
          color: var(--sa-text);
        }

        .sa-alert {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 15px;
          border-radius: 11px;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 17px;
        }

        .sa-alert.success {
          color: #15956d;
          background: rgba(22,167,121,.1);
          border: 1px solid rgba(22,167,121,.2);
        }

        .sa-alert.error {
          color: #dc3545;
          background: rgba(220,53,69,.09);
          border: 1px solid rgba(220,53,69,.2);
        }

        .sa-alert button {
          margin-right: auto;
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
          display: flex;
        }

        .sa-search {
          width: 100%;
          max-width: 320px;
        }

        .sa-table-wrap {
          overflow-x: auto;
        }

        .sa-table {
          width: 100%;
          min-width: 720px;
          border-collapse: separate;
          border-spacing: 0;
          text-align: right;
        }

        .sa-table th {
          padding: 15px;
          background: var(--sa-surface);
          border-bottom: 1px solid var(--sa-border);
          color: var(--sa-muted);
          font-size: 12px;
          white-space: nowrap;
        }

        .sa-table td {
          padding: 14px 15px;
          border-bottom: 1px solid var(--sa-border);
          color: var(--sa-text);
          font-size: 13px;
        }

        .sa-table tbody tr:hover {
          background: var(--sa-surface);
        }

        .sa-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .sa-person {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .sa-avatar {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          background: rgba(8,169,232,.12);
          color: var(--sa-primary);
          font-weight: 800;
        }

        .sa-person-name {
          font-weight: 800;
          margin-bottom: 3px;
        }

        .sa-person-sub {
          color: var(--sa-muted);
          font-size: 11px;
        }

        .sa-chip {
          display: inline-flex;
          padding: 6px 9px;
          border-radius: 8px;
          color: var(--sa-primary);
          background: rgba(8,169,232,.1);
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
        }

        .sa-icon-btn {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          display: grid;
          place-items: center;
          cursor: pointer;
          background: transparent;
          transition: .2s;
        }

        .sa-icon-btn.edit {
          border: 1px solid rgba(8,169,232,.35);
          color: var(--sa-primary);
        }

        .sa-icon-btn.edit:hover {
          background: rgba(8,169,232,.12);
        }

        .sa-icon-btn.delete {
          border: 1px solid rgba(220,53,69,.28);
          color: #dc5361;
        }

        .sa-icon-btn.delete:hover {
          background: rgba(220,53,69,.1);
        }

        .sa-table-actions {
          display: flex;
          gap: 7px;
        }

        .sa-empty {
          text-align: center;
          padding: 48px 20px;
          color: var(--sa-muted);
        }

        .sa-empty svg {
          margin-bottom: 12px;
          opacity: .6;
        }

        .sa-empty strong {
          display: block;
          color: var(--sa-text);
          margin-bottom: 7px;
        }

        .sa-spin {
          animation: sa-spin 1s linear infinite;
        }

        @keyframes sa-spin {
          to { transform: rotate(360deg); }
        }

        body.dark-mode .super-admin-page,
        body[data-theme="dark"] .super-admin-page,
        .dark-mode .super-admin-page,
        [data-theme="dark"] .super-admin-page,
        body.theme-dark .super-admin-page {
          --sa-text: #edf4fc;
          --sa-muted: #9aaac0;
          --sa-card: #172538;
          --sa-surface: #1d2d42;
          --sa-border: #293a50;
          --sa-shadow: 0 8px 30px rgba(0,0,0,.12);
        }

        @media(max-width: 800px) {
          .sa-stats,
          .sa-form-grid {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 600px) {
          .super-admin-page {
            padding: 16px 12px;
          }

          .sa-heading h2 {
            font-size: 20px;
          }

          .sa-panel-body {
            padding: 15px;
          }

          .sa-panel-head {
            padding: 16px;
          }

          .sa-search {
            max-width: 100%;
          }
        }
      `}</style>

      {/* رأس الصفحة */}
      <div className="sa-header">
        <div className="sa-heading">
          <div className="sa-heading-icon">
            <Crown size={27} />
          </div>

          <div>
            <h2>إدارة مسؤولي الأقسام</h2>
            <p>
              ترقية الطلاب المسجلين وإدارة مسؤولي الأقسام
            </p>
          </div>
        </div>

        <div className="sa-role">
          <ShieldCheck size={17} />
          Super Administrator
        </div>
      </div>

      {/* رسائل النظام */}
      {error && (
        <div className="sa-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="sa-alert success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* الإحصائيات */}
      <div className="sa-stats">
        <div className="sa-stat">
          <div className="sa-stat-icon sa-blue">
            <Users size={24} />
          </div>
          <div>
            <div className="sa-stat-label">
              إجمالي مسؤولي الأقسام
            </div>
            <div className="sa-stat-number">
              {admins.length}
            </div>
          </div>
        </div>

        <div className="sa-stat">
          <div className="sa-stat-icon sa-purple">
            <Building2 size={24} />
          </div>
          <div>
            <div className="sa-stat-label">
              الأقسام التي لديها مسؤولون
            </div>
            <div className="sa-stat-number">
              {departmentsCount}
            </div>
          </div>
        </div>

        <div className="sa-stat">
          <div className="sa-stat-icon sa-green">
            <GraduationCap size={24} />
          </div>
          <div>
            <div className="sa-stat-label">
              الطلاب المتاحون للترقية
            </div>
            <div className="sa-stat-number">
              {students.length}
            </div>
          </div>
        </div>
      </div>

      {/* ترقية طالب أو تعديل مسؤول */}
      <div className="sa-panel">
        <div className="sa-panel-head">
          <h3 className="sa-panel-title">
            {editingId ? (
              <Pencil size={19} />
            ) : (
              <GraduationCap size={20} />
            )}

            {editingId
              ? "تعديل بيانات مسؤول القسم"
              : "ترقية طالب إلى مسؤول قسم"}
          </h3>
        </div>

        <div className="sa-panel-body">
          {!editingId && (
            <div className="sa-note">
              <GraduationCap size={19} />
              <span>
                اختر الطالب من القائمة. سيتم أخذ القسم المسجل في
                حسابه تلقائيًا، وترقيته إلى مسؤول قسم مع الاحتفاظ
                بكلمة المرور وبيانات حسابه.
              </span>
            </div>
          )}

          {editingId && (
            <div className="sa-note">
              <Pencil size={18} />
              <span>
                أنت الآن تعدّل بيانات مسؤول قسم موجود.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {!editingId ? (
              <div className="sa-field">
                <label>اختر الطالب المراد ترقيته</label>

                <div className="sa-control-wrap">
                  <Mail
                    className="sa-field-icon"
                    size={17}
                  />

                  <select
                    className="sa-control with-icon"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={loading || students.length === 0}
                  >
                    <option value="">
                      {loading
                        ? "جاري تحميل الطلاب..."
                        : students.length === 0
                        ? "لا يوجد طلاب متاحون للترقية"
                        : "اختر الطالب من القائمة"}
                    </option>

                    {students.map((student) => (
                      <option
                        key={student._id}
                        value={student.email}
                      >
                        {student.name} — {student.email}
                        {student.department
                          ? ` — ${student.department}`
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <span className="sa-help">
                  سيتم تحديد القسم تلقائيًا من بيانات الطالب.
                </span>
              </div>
            ) : (
              <div className="sa-form-grid">
                <div className="sa-field">
                  <label>الاسم بالكامل</label>

                  <div className="sa-control-wrap">
                    <UserRound
                      className="sa-field-icon"
                      size={17}
                    />

                    <input
                      className="sa-control with-icon"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="sa-field">
                  <label>البريد الإلكتروني</label>

                  <div className="sa-control-wrap">
                    <Mail
                      className="sa-field-icon"
                      size={17}
                    />

                    <input
                      className="sa-control with-icon"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="sa-field">
                  <label>القسم</label>

                  <div className="sa-control-wrap">
                    <Building2
                      className="sa-field-icon"
                      size={17}
                    />

                    <input
                      className="sa-control with-icon"
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="sa-actions">
              <button
                type="submit"
                className="sa-btn sa-btn-primary"
                disabled={
                  submitting ||
                  (!editingId &&
                    (loading || students.length === 0))
                }
              >
                {submitting ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="sa-spin"
                    />
                    جاري التنفيذ...
                  </>
                ) : editingId ? (
                  <>
                    <Save size={16} />
                    حفظ التعديلات
                  </>
                ) : (
                  <>
                    <GraduationCap size={17} />
                    ترقية الطالب إلى مسؤول قسم
                  </>
                )}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="sa-btn sa-btn-secondary"
                  onClick={resetForm}
                  disabled={submitting}
                >
                  <X size={16} />
                  إلغاء التعديل
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* جدول مسؤولي الأقسام */}
      <div className="sa-panel">
        <div className="sa-panel-head">
          <h3 className="sa-panel-title">
            <Users size={19} />
            مسؤولو الأقسام

            <span className="sa-chip">
              {admins.length}
            </span>
          </h3>

          <input
            className="sa-control sa-search"
            type="search"
            placeholder="ابحث بالاسم أو البريد أو القسم..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="sa-empty">
            <RefreshCw
              size={25}
              className="sa-spin"
            />
            <p>جاري تحميل البيانات...</p>
          </div>
        ) : filteredAdmins.length === 0 ? (
          <div className="sa-empty">
            <Users size={35} />

            <strong>
              {admins.length === 0
                ? "لا يوجد مسؤولو أقسام حتى الآن"
                : "لا توجد نتائج مطابقة"}
            </strong>

            <span>
              {admins.length === 0
                ? "يمكنك ترقية طالب موجود من النموذج أعلاه"
                : "جرّب البحث باستخدام بيانات أخرى"}
            </span>
          </div>
        ) : (
          <div className="sa-table-wrap">
            <table className="sa-table">
              <thead>
                <tr>
                  <th>المسؤول</th>
                  <th>البريد الإلكتروني</th>
                  <th>القسم</th>
                  <th>الصلاحية</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>

              <tbody>
                {filteredAdmins.map((admin) => (
                  <tr key={admin._id}>
                    <td>
                      <div className="sa-person">
                        <div className="sa-avatar">
                          {getInitial(admin.name)}
                        </div>

                        <div>
                          <div className="sa-person-name">
                            {admin.name || "بدون اسم"}
                          </div>

                          <div className="sa-person-sub">
                            مسؤول جامعي
                          </div>
                        </div>
                      </div>
                    </td>

                    <td
                      style={{
                        direction: "ltr",
                        textAlign: "right",
                      }}
                    >
                      {admin.email}
                    </td>

                    <td>
                      {admin.managedDepartment ||
                        admin.department ||
                        "غير محدد"}
                    </td>

                    <td>
                      <span className="sa-chip">
                        Department Admin
                      </span>
                    </td>

                    <td>
                      <div className="sa-table-actions">
                        <button
                          type="button"
                          className="sa-icon-btn edit"
                          title="تعديل"
                          onClick={() => handleEdit(admin)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="sa-icon-btn delete"
                          title="حذف"
                          onClick={() =>
                            handleDelete(admin._id)
                          }
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default DepartmentAdmins;
