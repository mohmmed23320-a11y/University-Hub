
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getAllResources,
  createResource,
  deleteResource,
} from "../services/resourceService";
import { getAllSubjects } from "../services/subjectService";

function Resources() {
  const { user } = useAuth();

  const isAdmin = ["super_admin", "department_admin"].includes(
    user?.role
  );
  const isSuperAdmin = user?.role === "super_admin";

  const [resources, setResources] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [subjectsLoading, setSubjectsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const uploadLockRef = useRef(false);
  const [deletingId, setDeletingId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    subject: "",
    academicYear: "",
    semester: "",
    type: "Other",
    file: null,
  });

  // ==================================
  // Fetch Resources
  // ==================================

  const fetchResources = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getAllResources();

      setResources(
        Array.isArray(data?.resources) ? data.resources : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "تعذر تحميل الموارد الدراسية"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================================
  // Fetch Subjects
  // ==================================

  const fetchSubjects = useCallback(async () => {
    if (!isAdmin) return;

    try {
      setSubjectsLoading(true);

      const data = await getAllSubjects();

      const subjectList = Array.isArray(data)
        ? data
        : Array.isArray(data?.subjects)
          ? data.subjects
          : Array.isArray(data?.data?.subjects)
            ? data.data.subjects
            : [];

      setSubjects(subjectList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "تعذر تحميل المواد الدراسية"
      );
    } finally {
      setSubjectsLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchResources();
    fetchSubjects();
  }, [fetchResources, fetchSubjects]);

  // ==================================
  // Handle Subject Selection
  // ==================================

  const handleSubjectChange = (subjectId) => {
    const selectedSubject = subjects.find(
      (subject) => subject._id === subjectId
    );

    setForm((prev) => ({
      ...prev,
      subject: subjectId,
      academicYear: selectedSubject?.academicYear || "",
      semester: selectedSubject?.semester || "",
    }));
  };

  // ==================================
  // Create Resource
  // ==================================

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (uploadLockRef.current) return;

    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.subject || !form.academicYear || !form.file) {
      setError("من فضلك أدخل اسم المورد واختر المادة والسنة الدراسية والملف");
      return;
    }

    if (form.file.size > 10 * 1024 * 1024) {
      setError("حجم الملف أكبر من الحد المسموح وهو 10 ميجابايت");
      return;
    }

    const selectedSubject = subjects.find((subject) => subject._id === form.subject);
    if (!selectedSubject) {
      setError("المادة المختارة غير موجودة");
      return;
    }

    const payload = new FormData();
    payload.append("title", form.title.trim());
    payload.append("description", form.description.trim());
    payload.append("subject", form.subject);
    payload.append("academicYear", form.academicYear);
    payload.append("semester", form.semester || selectedSubject.semester || "");
    payload.append("type", form.type);
    payload.append("file", form.file);

    let uploadSucceeded = false;
    uploadLockRef.current = true;
    try {
      setSaving(true);
      setProgress(0);
      await createResource(payload, setProgress);
      uploadSucceeded = true;

      setForm({
        title: "",
        description: "",
        subject: "",
        academicYear: "",
        semester: "",
        type: "Other",
        file: null,
      });
      const fileInput = document.getElementById("resource-file-input");
      if (fileInput) fileInput.value = "";
      setSuccess("تم رفع المورد بنجاح");
    } catch (err) {
      const status = err.response?.status;
      const apiMessage = err.response?.data?.message;
      const code = err.code;
      const uncertain = [500, 502, 504].includes(status) ||
        ["ECONNABORTED", "ETIMEDOUT", "ERR_NETWORK"].includes(code) || !err.response;

      if (status === 413) {
        setError("حجم الطلب أكبر من الحد الذي يقبله الخادم أو منصة الاستضافة. جرّب ملفًا أصغر.");
      } else if (status === 400) {
        setError("الملف أو البيانات المُرسلة غير صالحة. راجع البيانات ونوع الملف وحجمه ثم حاول مرة أخرى.");
      } else if (status === 401) {
        setError("انتهت صلاحية تسجيل الدخول. سجّل الدخول مرة أخرى ثم حاول رفع الملف.");
      } else if (status === 403) {
        setError("ليست لديك صلاحية لرفع مورد لهذه المادة.");
      } else if (/cloudinary/i.test(apiMessage || "")) {
        setError(`تعذر إتمام الرفع بسبب إعدادات Cloudinary: ${apiMessage}`);
      } else if (status === 500) {
        setError(`حدث خطأ أثناء معالجة الملف على الخادم.${uncertain ? " نتيجة الرفع غير مؤكدة؛ حدّث قائمة الموارد قبل إعادة المحاولة لتجنب التكرار." : ""}`);
      } else if (status === 502 || status === 504) {
        setError("انتهت مهلة الخادم أو البوابة أثناء الرفع. نتيجة الرفع غير مؤكدة؛ حدّث قائمة الموارد قبل إعادة المحاولة لتجنب التكرار.");
      } else if (["ECONNABORTED", "ETIMEDOUT"].includes(code)) {
        setError("انتهت مهلة الاتصال أثناء الرفع. نتيجة الرفع غير مؤكدة؛ حدّث قائمة الموارد قبل إعادة المحاولة لتجنب التكرار.");
      } else if (code === "ERR_NETWORK" || !err.response) {
        setError("تعذر الاتصال بالخادم. نتيجة الرفع غير مؤكدة؛ حدّث قائمة الموارد قبل إعادة المحاولة لتجنب التكرار.");
      } else {
        setError(apiMessage || "تعذر رفع المورد. راجع الاتصال وحاول مرة أخرى.");
      }
    } finally {
      uploadLockRef.current = false;
      setSaving(false);
      setProgress(0);
    }

    // Refresh is independent of the upload result; fetchResources reports its own errors.
    if (uploadSucceeded) await fetchResources();
  };

  // ==================================
  // Delete Resource
  // ==================================

  const handleDelete = async (resource) => {
    if (!window.confirm("هل تريد حذف هذا المورد؟")) return;

    try {
      setDeletingId(resource._id);
      setError("");
      setSuccess("");

      await deleteResource(resource._id);

      setResources((prev) =>
        prev.filter((item) => item._id !== resource._id)
      );

      setSuccess("تم حذف المورد بنجاح");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "تعذر حذف المورد"
      );
    } finally {
      setDeletingId("");
    }
  };

  // ==================================
  // Helpers
  // ==================================

  const getFileUrl = (resource) =>
    resource.fileUrl ||
    resource.url ||
    resource.secure_url ||
    resource.file?.url ||
    "";

  const getSubjectName = (resource) => {
    if (resource.subject && typeof resource.subject === "object") {
      return resource.subject.name || "مادة غير محددة";
    }

    return "مادة غير محددة";
  };

  // ==================================
  // Render
  // ==================================

  return (
    <div className="container-fluid" dir="rtl">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">
            الموارد الدراسية
          </h3>

          <p className="text-muted mb-0">
            ملفات ومراجع تساعدك في دراستك
          </p>
        </div>

        <button
          className="btn btn-outline-primary"
          onClick={fetchResources}
          disabled={loading}
        >
          <i className="bi bi-arrow-clockwise ms-1"></i>
          تحديث
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      {/* Upload Form */}

      {isAdmin && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h5 className="fw-bold mb-3">
              رفع مورد دراسي جديد
            </h5>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                {/* Title */}

                <div className="col-md-6">
                  <label className="form-label">
                    اسم المورد
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    placeholder="مثال: محاضرة الوحدة الأولى"
                    required
                  />
                </div>

                {/* Subject */}

                <div className="col-md-6">
                  <label className="form-label">
                    المادة الدراسية
                  </label>

                  <select
                    className="form-select"
                    value={form.subject}
                    onChange={(e) =>
                      handleSubjectChange(e.target.value)
                    }
                    required
                    disabled={subjectsLoading}
                  >
                    <option value="">
                      {subjectsLoading
                        ? "جاري تحميل المواد..."
                        : "اختر المادة"}
                    </option>

                    {subjects.map((subject) => (
                      <option
                        key={subject._id}
                        value={subject._id}
                      >
                        {subject.name}
                        {subject.code
                          ? ` - ${subject.code}`
                          : ""}
                      </option>
                    ))}
                  </select>

                  {!subjectsLoading && subjects.length === 0 && (
                    <small className="text-danger d-block mt-1">
                      لا توجد مواد متاحة للرفع
                    </small>
                  )}
                </div>

                {/* Academic Year */}

                <div className="col-md-6">
                  <label className="form-label">
                    السنة الدراسية
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={form.academicYear}
                    readOnly
                    placeholder="تتحدد تلقائيًا عند اختيار المادة"
                    required
                  />
                </div>

                {/* Semester */}

                <div className="col-md-6">
                  <label className="form-label">
                    الفصل الدراسي
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    value={form.semester}
                    readOnly
                    placeholder="يتحدد تلقائيًا عند اختيار المادة"
                  />
                </div>

                {/* Resource Type */}

                <div className="col-md-6">
                  <label className="form-label">
                    نوع المورد
                  </label>

                  <select
                    className="form-select"
                    value={form.type}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        type: e.target.value,
                      }))
                    }
                  >
                    <option value="Other">أخرى</option>
                    <option value="Lecture">محاضرة</option>
                    <option value="Book">كتاب</option>
                    <option value="Summary">ملخص</option>
                    <option value="Exam">امتحان</option>
                    <option value="Reference">مرجع</option>
                  </select>
                </div>

                {/* File */}

                <div className="col-md-6">
                  <label className="form-label">
                    الملف
                  </label>

                  <input
                    id="resource-file-input"
                    type="file"
                    className="form-control"
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        file: e.target.files?.[0] || null,
                      }))
                    }
                    required
                  />
                </div>

                {/* Description */}

                <div className="col-12">
                  <label className="form-label">
                    الوصف
                  </label>

                  <textarea
                    className="form-control"
                    rows="3"
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="وصف مختصر للمورد الدراسي..."
                  />
                </div>

                {/* Submit */}

                <div className="col-12">
                  {saving && (
                    <div className="mb-3" aria-live="polite">
                      <div className="d-flex justify-content-between small mb-1">
                        <span>
                          {progress >= 100
                            ? "اكتمل إرسال الملف، في انتظار تأكيد السيرفر..."
                            : `جاري رفع الملف... ${progress}%`}
                        </span>
                        <span>{progress}%</span>
                      </div>
                      <div
                        className="progress"
                        role="progressbar"
                        aria-label="تقدم رفع الملف"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progress}
                        dir="rtl"
                      >
                        <div
                          className="progress-bar bg-primary"
                          style={{ width: `${progress}%`, transition: "width 0.3s ease" }}
                        />
                      </div>
                    </div>
                  )}
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={
                      saving ||
                      subjectsLoading ||
                      subjects.length === 0
                    }
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm ms-2"></span>
                        جاري الرفع...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-cloud-arrow-up ms-1"></i>
                        رفع المورد
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resources List */}

      {loading ? (
        <div className="text-center py-5">
          <div
            className="spinner-border text-primary"
            role="status"
          ></div>

          <p className="text-muted mt-2">
            جاري تحميل الموارد...
          </p>
        </div>
      ) : resources.length > 0 ? (
        <div className="row g-3">
          {resources.map((resource) => {
            const fileUrl = getFileUrl(resource);

            return (
              <div
                className="col-md-6 col-xl-4"
                key={resource._id}
              >
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                      <div className="rounded-3 bg-primary-subtle text-primary p-3">
                        <i className="bi bi-file-earmark-text fs-4"></i>
                      </div>

                      {isAdmin && (
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() =>
                            handleDelete(resource)
                          }
                          disabled={
                            deletingId === resource._id
                          }
                          aria-label="حذف المورد"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      )}
                    </div>

                    <h5 className="fw-bold">
                      {resource.title ||
                        resource.name ||
                        "مورد دراسي"}
                    </h5>

                    {resource.description && (
                      <p className="text-muted">
                        {resource.description}
                      </p>
                    )}

                    <div className="small text-muted mb-3">
                      <div>
                        المادة: {getSubjectName(resource)}
                      </div>

                      {resource.academicYear && (
                        <div>
                          السنة: {resource.academicYear}
                        </div>
                      )}

                      {resource.semester && (
                        <div>
                          الفصل الدراسي: {resource.semester}
                        </div>
                      )}

                      {resource.subject?.department && (
                        <div>
                          القسم: {resource.subject.department}
                        </div>
                      )}
                    </div>

                    <div className="mt-auto">
                      {fileUrl ? (
                        <a
                          className="btn btn-outline-primary w-100"
                          href={fileUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <i className="bi bi-download ms-1"></i>
                          فتح / تحميل الملف
                        </a>
                      ) : (
                        <span className="text-muted small">
                          رابط الملف غير متاح
                        </span>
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

            <h5 className="mt-3">
              لا توجد موارد دراسية حتى الآن
            </h5>
          </div>
        </div>
      )}
    </div>
  );
}

export default Resources;
