import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getAllResources,
  createResource,
  deleteResource,
} from "../services/resourceService";

function Resources() {
  const { user } = useAuth();
  const isAdmin = ["super_admin", "department_admin"].includes(user?.role);
  const isSuperAdmin = user?.role === "super_admin";
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    department: user?.managedDepartment || user?.department || "",
    academicYear: "",
    file: null,
  });

  const fetchResources = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAllResources();
      setResources(data.resources);
    } catch (err) {
      setError(err.response?.data?.message || "تعذر تحميل الموارد الدراسية");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.file) {
      setError("أدخل اسم المورد واختر الملف المطلوب رفعه");
      return;
    }

    const payload = new FormData();
    payload.append("title", form.title.trim());
    payload.append("description", form.description.trim());
    payload.append("file", form.file);

    if (isSuperAdmin && form.department.trim()) {
      payload.append("department", form.department.trim());
    }
    if (form.academicYear) payload.append("academicYear", form.academicYear);

    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await createResource(payload);
      setForm((prev) => ({
        ...prev,
        title: "",
        description: "",
        academicYear: "",
        file: null,
      }));
      const fileInput = document.getElementById("resource-file-input");
      if (fileInput) fileInput.value = "";
      setSuccess("تم رفع المورد بنجاح");
      await fetchResources();
    } catch (err) {
      setError(err.response?.data?.message || "تعذر رفع المورد");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (resource) => {
    if (!window.confirm("هل تريد حذف هذا المورد؟")) return;
    try {
      setDeletingId(resource._id);
      setError("");
      await deleteResource(resource._id);
      setResources((prev) => prev.filter((item) => item._id !== resource._id));
      setSuccess("تم حذف المورد");
    } catch (err) {
      setError(err.response?.data?.message || "تعذر حذف المورد");
    } finally {
      setDeletingId("");
    }
  };

  const getFileUrl = (resource) =>
    resource.fileUrl || resource.url || resource.secure_url || resource.file?.url || "";

  return (
    <div className="container-fluid" dir="rtl">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">الموارد الدراسية</h3>
          <p className="text-muted mb-0">ملفات ومراجع تساعدك في دراستك</p>
        </div>
        <button className="btn btn-outline-primary" onClick={fetchResources} disabled={loading}>
          <i className="bi bi-arrow-clockwise ms-1"></i> تحديث
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {isAdmin && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h5 className="fw-bold mb-3">رفع مورد دراسي جديد</h5>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">اسم المورد</label>
                  <input
                    className="form-control"
                    value={form.title}
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">الملف</label>
                  <input
                    id="resource-file-input"
                    type="file"
                    className="form-control"
                    onChange={(e) => setForm((prev) => ({ ...prev, file: e.target.files?.[0] || null }))}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">الوصف</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </div>
                {isSuperAdmin && (
                  <div className="col-md-6">
                    <label className="form-label">القسم</label>
                    <input
                      className="form-control"
                      value={form.department}
                      onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
                      placeholder="اسم القسم"
                    />
                  </div>
                )}
                <div className="col-md-6">
                  <label className="form-label">السنة الدراسية (اختياري)</label>
                  <select
                    className="form-select"
                    value={form.academicYear}
                    onChange={(e) => setForm((prev) => ({ ...prev, academicYear: e.target.value }))}
                  >
                    <option value="">كل السنوات</option>
                    <option value="First Year">الفرقة الأولى</option>
                    <option value="Second Year">الفرقة الثانية</option>
                    <option value="Third Year">الفرقة الثالثة</option>
                    <option value="Fourth Year">الفرقة الرابعة</option>
                  </select>
                </div>
                <div className="col-12">
                  <button className="btn btn-primary" type="submit" disabled={saving}>
                    {saving ? "جاري الرفع..." : "رفع المورد"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="text-muted mt-2">جاري تحميل الموارد...</p>
        </div>
      ) : resources.length ? (
        <div className="row g-3">
          {resources.map((resource) => {
            const fileUrl = getFileUrl(resource);
            return (
              <div className="col-md-6 col-xl-4" key={resource._id}>
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                      <div className="rounded-3 bg-primary-subtle text-primary p-3">
                        <i className="bi bi-file-earmark-text fs-4"></i>
                      </div>
                      {isAdmin && (
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(resource)}
                          disabled={deletingId === resource._id}
                          aria-label="حذف المورد"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      )}
                    </div>
                    <h5 className="fw-bold">{resource.title || resource.name || "مورد دراسي"}</h5>
                    {resource.description && <p className="text-muted">{resource.description}</p>}
                    <div className="small text-muted mb-3">
                      {resource.department && <div>القسم: {resource.department}</div>}
                      {resource.academicYear && <div>السنة: {resource.academicYear}</div>}
                    </div>
                    <div className="mt-auto">
                      {fileUrl ? (
                        <a className="btn btn-outline-primary w-100" href={fileUrl} target="_blank" rel="noreferrer">
                          <i className="bi bi-download ms-1"></i> فتح / تحميل الملف
                        </a>
                      ) : (
                        <span className="text-muted small">رابط الملف غير متاح</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <i className="bi bi-folder2-open fs-1 text-muted"></i>
            <h5 className="mt-3">لا توجد موارد دراسية حتى الآن</h5>
          </div>
        </div>
      )}
    </div>
  );
}

export default Resources;
