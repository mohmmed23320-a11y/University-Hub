
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateProfile } from "../services/authService";

function Profile() {
  const { user, updateUser } = useAuth();

  const isStudent = user?.role === "student";

  const roleLabels = {
    super_admin: "السوبر أدمن",
    department_admin: "أدمن القسم",
    student: "طالب جامعي",
  };

  const semesterLabels = {
    First: "الترم الأول",
    Second: "الترم الثاني",
    Summer: "الترم الصيفي",
  };

  const [formData, setFormData] = useState({
    name: user?.name || "",
    department: user?.department || "",
    academicYear: user?.academicYear || "",
    semester: user?.semester || "First",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFormData({
      name: user?.name || "",
      department: user?.department || "",
      academicYear: user?.academicYear || "",
      semester: user?.semester || "First",
    });
  }, [
    user?.name,
    user?.department,
    user?.academicYear,
    user?.semester,
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setMessage("من فضلك أدخل الاسم بالكامل");
      setMessageType("danger");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const profileData = {
        name: formData.name.trim(),
      };

      // Only students can update academic information.
      if (isStudent) {
        profileData.department = formData.department.trim();
        profileData.academicYear = formData.academicYear;
        profileData.semester = formData.semester;
      }

      const response = await updateProfile(profileData);

      const updatedUser = response.user;

      if (!updatedUser) {
        throw new Error("User data not found");
      }

      updateUser(updatedUser);

      setFormData({
        name: updatedUser.name || "",
        department: updatedUser.department || "",
        academicYear: updatedUser.academicYear || "",
        semester: updatedUser.semester || "First",
      });

      setMessage("تم تحديث بياناتك بنجاح");
      setMessageType("success");
    } catch (error) {
      console.error("Update Profile Error:", error);

      setMessage(
        error.response?.data?.message ||
        error.message ||
        "حدث خطأ أثناء تحديث البيانات"
      );

      setMessageType("danger");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid">

      <div className="mb-4">
        <h3 className="fw-bold">الملف الشخصي</h3>
        <p className="text-muted">
          يمكنك عرض وتعديل بياناتك الشخصية
        </p>
      </div>

      <div className="row g-4">

        {/* User Card */}

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm text-center">
            <div className="card-body py-5">

              <div className="profile-avatar mx-auto mb-3">
                <i className="bi bi-person-fill"></i>
              </div>

              <h5 className="fw-bold">
                {user?.name || "مستخدم"}
              </h5>

              <p className="text-muted">
                {user?.email}
              </p>

              <span className="badge text-bg-primary">
                {roleLabels[user?.role] || "مستخدم"}
              </span>

              <hr />

              <p className="mb-2">
                <strong>القسم:</strong>{" "}
                {user?.managedDepartment || user?.department || "غير محدد"}
              </p>

              <p className="mb-2">
                <strong>السنة الدراسية:</strong>{" "}
                {user?.academicYear || "غير محددة"}
              </p>

              <p className="mb-0">
                <strong>الفصل الدراسي:</strong>{" "}
                {semesterLabels[user?.semester] || "غير محدد"}
              </p>

            </div>
          </div>
        </div>

        {/* Edit Profile Form */}

        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">

              <h5 className="fw-bold mb-4">
                تعديل البيانات الشخصية
              </h5>

              {message && (
                <div className={`alert alert-${messageType}`}>
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                <div className="row g-3">

                  {/* Name */}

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
                      disabled={saving}
                    />
                  </div>

                  {/* Email */}

                  <div className="col-md-6">
                    <label className="form-label">
                      البريد الإلكتروني
                    </label>

                    <input
                      type="email"
                      className="form-control"
                      value={user?.email || ""}
                      disabled
                    />

                    <small className="text-muted">
                      لا يمكن تعديل البريد الإلكتروني حاليًا
                    </small>
                  </div>

                  {/* Student Academic Information */}

                  {isStudent && (
                    <>
                      <div className="col-md-6">
                        <label className="form-label">
                          القسم الدراسي
                        </label>

                        <input
                          type="text"
                          name="department"
                          className="form-control"
                          value={formData.department}
                          onChange={handleChange}
                          disabled={saving}
                          placeholder="أدخل القسم الدراسي"
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">
                          السنة الدراسية
                        </label>

                        <select
                          name="academicYear"
                          className="form-select"
                          value={formData.academicYear}
                          onChange={handleChange}
                          disabled={saving}
                        >
                          <option value="">
                            اختر السنة الدراسية
                          </option>

                          <option value="First Year">
                            الفرقة الأولى
                          </option>

                          <option value="Second Year">
                            الفرقة الثانية
                          </option>

                          <option value="Third Year">
                            الفرقة الثالثة
                          </option>

                          <option value="Fourth Year">
                            الفرقة الرابعة
                          </option>
                        </select>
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
                          disabled={saving}
                        >
                          <option value="First">
                            الترم الأول
                          </option>

                          <option value="Second">
                            الترم الثاني
                          </option>

                          <option value="Summer">
                            الترم الصيفي
                          </option>
                        </select>
                      </div>
                    </>
                  )}

                  {!isStudent && (
                    <div className="col-12">
                      <div className="alert alert-info mb-0">
                        يمكنك تعديل اسمك فقط. بيانات القسم والصلاحيات
                        يديرها مسؤول النظام.
                      </div>
                    </div>
                  )}

                  {/* Save Button */}

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={saving}
                    >
                      {saving ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          جاري الحفظ...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-lg me-2"></i>
                          حفظ التعديلات
                        </>
                      )}
                    </button>
                  </div>

                </div>

              </form>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Profile;
