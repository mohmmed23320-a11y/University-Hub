
import { useEffect, useState } from "react";
import {
  getAllSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} from "../services/subjectService";

const emptyForm = {
  name: "",
  code: "",
  department: "",
  academicYear: "",
  semester: "First",
  instructor: "",
  credits: 3,
  description: "",
};

function AdminSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSubjects = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAllSubjects();
      setSubjects(
        Array.isArray(response.subjects) ? response.subjects : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "حدث خطأ أثناء تحميل المواد."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (subject) => {
    setEditingId(subject._id);

    setFormData({
      name: subject.name || "",
      code: subject.code || "",
      department: subject.department || "",
      academicYear: subject.academicYear || "",
      semester: subject.semester || "First",
      instructor: subject.instructor || "",
      credits: subject.credits ?? 3,
      description: subject.description || "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      ...formData,
      name: formData.name.trim(),
      code: formData.code.trim().toUpperCase(),
      department: formData.department.trim(),
      academicYear: formData.academicYear.trim(),
      instructor: formData.instructor.trim(),
      credits: Number(formData.credits),
    };

    try {
      if (editingId) {
        await updateSubject(editingId, payload);
        setSuccess("تم تحديث المادة بنجاح.");
      } else {
        await createSubject(payload);
        setSuccess("تمت إضافة المادة بنجاح.");
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);

      await fetchSubjects();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "حدث خطأ أثناء حفظ المادة."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذه المادة؟"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteSubject(id);
      setSuccess("تم حذف المادة بنجاح.");
      await fetchSubjects();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "حدث خطأ أثناء حذف المادة."
      );
    }
  };

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">إدارة المواد الدراسية</h3>
          <p className="text-muted mb-0">
            إضافة وتعديل وحذف المواد الدراسية
          </p>
        </div>

        <button className="btn btn-primary" onClick={openAddForm}>
          <i className="bi bi-plus-lg me-2"></i>
          إضافة مادة
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {success && (
        <div className="alert alert-success">{success}</div>
      )}

      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <h5 className="fw-bold mb-3">
              {editingId ? "تعديل المادة" : "إضافة مادة جديدة"}
            </h5>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">اسم المادة</label>
                  <input
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">كود المادة</label>
                  <input
                    className="form-control"
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">القسم</label>
                  <input
                    className="form-control"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    placeholder="مثال: Chemistry"
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">السنة الدراسية</label>
                  <input
                    className="form-control"
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleChange}
                    placeholder="مثال: Second Year"
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">الترم</label>
                  <select
                    className="form-select"
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                  >
                    <option value="First">الترم الأول</option>
                    <option value="Second">الترم الثاني</option>
                    <option value="Summer">الترم الصيفي</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">الدكتور</label>
                  <input
                    className="form-control"
                    name="instructor"
                    value={formData.instructor}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">عدد الساعات</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    name="credits"
                    value={formData.credits}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">وصف المادة</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>

                <div className="col-12 d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving ? "جارٍ الحفظ..." : "حفظ"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-light"
                    disabled={saving}
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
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

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
          <p className="text-muted mt-3">جارٍ تحميل المواد...</p>
        </div>
      ) : subjects.length === 0 ? (
        <div className="alert alert-info text-center">
          لا توجد مواد مسجلة حتى الآن. أضف أول مادة دراسية.
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>المادة</th>
                  <th>الكود</th>
                  <th>القسم</th>
                  <th>السنة</th>
                  <th>الترم</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>

              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject._id}>
                    <td className="fw-bold">{subject.name}</td>
                    <td>{subject.code}</td>
                    <td>{subject.department}</td>
                    <td>{subject.academicYear}</td>
                    <td>{subject.semester}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => openEditForm(subject)}
                        >
                          تعديل
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(subject._id)}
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
        </div>
      )}
    </div>
  );
}

export default AdminSubjects;
