
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    department: "",
    academicYear: "",
    semester: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const {
      name,
      email,
      password,
      confirmPassword,
      department,
      academicYear,
      semester,
    } = formData;

    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword ||
      !department ||
      !academicYear ||
      !semester
    ) {
      setError("من فضلك أكمل جميع الحقول");
      return;
    }

    if (password.length < 8) {
      setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
      return;
    }

    if (password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }

    try {
      setLoading(true);

      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        department,
        academicYear,
        semester,
      });

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء إنشاء الحساب، حاول مرة أخرى"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="text-center mb-4">
          <div className="auth-logo">
            <i className="bi bi-mortarboard-fill"></i>
          </div>

          <h3 className="fw-bold mt-3">
            إنشاء حساب جديد
          </h3>

          <p className="text-secondary">
            ابدأ تنظيم حياتك الجامعية معنا
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">الاسم بالكامل</label>

            <input
              type="text"
              name="name"
              className="form-control auth-input"
              placeholder="أدخل اسمك"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">البريد الإلكتروني</label>

            <input
              type="email"
              name="email"
              className="form-control auth-input"
              placeholder="example@email.com"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">القسم الدراسي</label>

            <select
              name="department"
              className="form-select auth-input"
              value={formData.department}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">اختر القسم</option>
              <option value="Chemistry">كيمياء</option>
              <option value="Physics">فيزياء</option>
              <option value="Biology">أحياء</option>
              <option value="Mathematics">رياضيات</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">السنة الدراسية</label>

            <select
              name="academicYear"
              className="form-select auth-input"
              value={formData.academicYear}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">اختر السنة الدراسية</option>
              <option value="First Year">الفرقة الأولى</option>
              <option value="Second Year">الفرقة الثانية</option>
              <option value="Third Year">الفرقة الثالثة</option>
              <option value="Fourth Year">الفرقة الرابعة</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">الفصل الدراسي</label>

            <select
              name="semester"
              className="form-select auth-input"
              value={formData.semester}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="">اختر الفصل الدراسي</option>
              <option value="First">الفصل الدراسي الأول</option>
              <option value="Second">الفصل الدراسي الثاني</option>
              <option value="Summer">الفصل الصيفي</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">كلمة المرور</label>

            <input
              type="password"
              name="password"
              className="form-control auth-input"
              placeholder="8 أحرف على الأقل"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div className="mb-4">
            <label className="form-label">تأكيد كلمة المرور</label>

            <input
              type="password"
              name="confirmPassword"
              className="form-control auth-input"
              placeholder="أعد كتابة كلمة المرور"
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 auth-button"
            disabled={loading}
          >
            {loading ? "جاري إنشاء الحساب..." : "إنشاء الحساب"}
          </button>
        </form>

        <div className="text-center mt-4">
          <span className="text-secondary">
            لديك حساب بالفعل؟
          </span>

          <Link to="/login" className="auth-link me-1">
            تسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
