
import { useEffect, useMemo, useState } from "react";
import {
  getAllStudents,
  updateStudent,
  deleteStudent,
} from "../services/adminService";

function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingStudent, setEditingStudent] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const data = await getAllStudents();
      setStudents(data.students || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "فشل تحميل الطلاب"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const filteredStudents = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return students;

    return students.filter((student) =>
      [
        student.name,
        student.email,
        student.department,
        student.academicYear,
        student.semester,
      ]
        .filter(Boolean)
        .some((item) =>
          String(item).toLowerCase().includes(value)
        )
    );
  }, [students, search]);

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

  const handleChange = (e) => {
    setEditingStudent({
      ...editingStudent,
      [e.target.name]: e.target.value,
    });
  };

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
        err.response?.data?.message ||
          "فشل تحديث بيانات الطالب"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا الطالب؟")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteStudent(id);

      setSuccess("تم حذف الطالب بنجاح");
      await loadStudents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "فشل حذف الطالب"
      );
    }
  };

  return (
    <div className="container-fluid py-4" dir="rtl">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">إدارة الطلاب</h2>
          <p className="text-secondary mb-0">
            عرض وإدارة بيانات طلاب الجامعة
          </p>
        </div>

        <span className="badge bg-primary fs-6 p-2">
          {students.length} طالب
        </span>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {success && (
        <div className="alert alert-success">{success}</div>
      )}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <label className="form-label fw-semibold">
            البحث عن طالب
          </label>

          <input
            type="search"
            className="form-control"
            placeholder="ابحث بالاسم أو البريد أو القسم أو السنة الدراسية..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {editingStudent && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h5 className="fw-bold mb-4">
              تعديل بيانات الطالب
            </h5>

            <form onSubmit={handleUpdate}>
              <div className="row g-3">
                {[
                  { name: "name", label: "اسم الطالب" },
                  { name: "email", label: "البريد الإلكتروني", type: "email" },
                  { name: "department", label: "القسم" },
                  { name: "academicYear", label: "السنة الدراسية" },
                  { name: "semester", label: "الفصل الدراسي" },
                ].map((field) => (
                  <div className="col-md-6" key={field.name}>
                    <label className="form-label">
                      {field.label}
                    </label>

                    <input
                      type={field.type || "text"}
                      name={field.name}
                      className="form-control"
                      value={editingStudent[field.name]}
                      onChange={handleChange}
                      required
                    />
                  </div>
                ))}
              </div>

              <div className="d-flex gap-2 mt-4">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setEditingStudent(null)}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">قائمة الطلاب</h5>

          {loading ? (
            <div className="text-center py-5">
              جاري تحميل الطلاب...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center text-secondary py-5">
              لا توجد نتائج مطابقة
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>البريد الإلكتروني</th>
                    <th>القسم</th>
                    <th>السنة الدراسية</th>
                    <th>الفصل</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student._id}>
                      <td className="fw-semibold">
                        {student.name}
                      </td>

                      <td>{student.email}</td>

                      <td>{student.department || "—"}</td>

                      <td>{student.academicYear || "—"}</td>

                      <td>{student.semester || "—"}</td>

                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => handleEdit(student)}
                          >
                            تعديل
                          </button>

                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() =>
                              handleDelete(student._id)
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

          {!loading && (
            <div className="text-secondary small mt-3">
              عدد النتائج: {filteredStudents.length}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminStudents;
