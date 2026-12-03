
import { useEffect, useState } from "react";
import {
  getDepartmentAdmins,
  createDepartmentAdmin,
  updateDepartmentAdmin,
  deleteDepartmentAdmin,
} from "../services/adminService";

function AdminDashboard() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initialForm = {
    name: "",
    email: "",
    password: "",
    department: "",
  };

  const [formData, setFormData] = useState(initialForm);

  const loadAdmins = async () => {
    try {
      setLoading(true);
      const data = await getDepartmentAdmins();
      setAdmins(data.admins || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء تحميل مسؤولي الأقسام"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await updateDepartmentAdmin(editingId, {
          name: formData.name,
          email: formData.email,
          department: formData.department,
        });

        setSuccess("تم تحديث بيانات مسؤول القسم بنجاح");
      } else {
        await createDepartmentAdmin(formData);
        setSuccess("تم إنشاء مسؤول القسم بنجاح");
      }

      resetForm();
      await loadAdmins();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء حفظ البيانات"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (admin) => {
    setEditingId(admin._id);

    setFormData({
      name: admin.name || "",
      email: admin.email || "",
      password: "",
      department:
        admin.managedDepartment || admin.department || "",
    });

    setSuccess("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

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

      await loadAdmins();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء حذف المسؤول"
      );
    }
  };

  return (
    <div className="container-fluid py-4" dir="rtl">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">لوحة تحكم الجامعة</h2>
          <p className="text-secondary mb-0">
            إدارة مسؤولي الأقسام والتحكم في النظام
          </p>
        </div>

        <span className="badge bg-primary fs-6 p-2">
          Super Admin
        </span>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {success && (
        <div className="alert alert-success">{success}</div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-2">
                إجمالي مسؤولي الأقسام
              </p>
              <h2 className="fw-bold mb-0">{admins.length}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-2">
                الأقسام التي لديها مسؤولون
              </p>
              <h2 className="fw-bold mb-0">
                {
                  new Set(
                    admins
                      .map(
                        (admin) =>
                          admin.managedDepartment ||
                          admin.department
                      )
                      .filter(Boolean)
                  ).size
                }
              </h2>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-4">
            {editingId
              ? "تعديل بيانات مسؤول القسم"
              : "إضافة مسؤول قسم جديد"}
          </h5>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">
                  الاسم بالكامل
                </label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              {!editingId && (
                <div className="col-md-6">
                  <label className="form-label">
                    كلمة المرور
                  </label>
                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                  />
                </div>
              )}

              <div className="col-md-6">
                <label className="form-label">
                  القسم
                </label>
                <input
                  type="text"
                  name="department"
                  className="form-control"
                  placeholder="مثال: Chemistry"
                  value={formData.department}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary px-4"
                disabled={submitting}
              >
                {submitting
                  ? "جاري الحفظ..."
                  : editingId
                  ? "حفظ التعديلات"
                  : "إنشاء المسؤول"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetForm}
                >
                  إلغاء التعديل
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-4">
            مسؤولو الأقسام
          </h5>

          {loading ? (
            <div className="text-center py-4">
              جاري تحميل البيانات...
            </div>
          ) : admins.length === 0 ? (
            <div className="text-center text-secondary py-4">
              لا يوجد مسؤولو أقسام حتى الآن
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>البريد الإلكتروني</th>
                    <th>القسم</th>
                    <th>الصلاحية</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>

                <tbody>
                  {admins.map((admin) => (
                    <tr key={admin._id}>
                      <td className="fw-semibold">
                        {admin.name}
                      </td>

                      <td>{admin.email}</td>

                      <td>
                        {admin.managedDepartment ||
                          admin.department ||
                          "غير محدد"}
                      </td>

                      <td>
                        <span className="badge bg-info text-dark">
                          Department Admin
                        </span>
                      </td>

                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEdit(admin)}
                          >
                            تعديل
                          </button>

                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() =>
                              handleDelete(admin._id)
                            }
                          >
                            حذف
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
    </div>
  );
}

export default AdminDashboard;
