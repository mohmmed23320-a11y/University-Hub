
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AuthPages.css";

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

      // Public registration always creates a student account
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
    <main className="auth-modern-page register-page" dir="rtl">
      <div className="auth-background-glow glow-one"></div>
      <div className="auth-background-glow glow-two"></div>
      <div className="auth-grid-pattern"></div>

      <Link to="/" className="auth-home-link">
        <i className="bi bi-arrow-right"></i>
        العودة للرئيسية
      </Link>

      <div className="auth-modern-container register-container">
        <section className="auth-modern-card register-card">
          <div className="auth-modern-brand">
            <div className="auth-modern-logo">
              <i className="bi bi-mortarboard-fill"></i>
            </div>

            <div>
              <h2>UNIVERSITY <span>HUB</span></h2>
              <p>بوابتك الجامعية</p>
            </div>
          </div>

          <div className="auth-modern-heading">
            <span className="auth-eyebrow">انضم إلى مجتمعنا</span>
            <h1>أنشئ حسابك <span>الآن</span></h1>
            <p>أدخل بياناتك وابدأ تنظيم حياتك الجامعية معنا.</p>
          </div>

          {error && (
            <div className="auth-modern-error">
              <i className="bi bi-exclamation-circle"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="auth-register-grid">
              <div className="auth-modern-field">
                <label htmlFor="register-name">الاسم بالكامل</label>

                <div className="auth-modern-input-wrap">
                  <i className="bi bi-person"></i>
                  <input
                    id="register-name"
                    type="text"
                    name="name"
                    placeholder="أدخل اسمك بالكامل"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={loading}
                    autoComplete="name"
                  />
                </div>
              </div>

              <div className="auth-modern-field">
                <label htmlFor="register-email">البريد الإلكتروني</label>

                <div className="auth-modern-input-wrap">
                  <i className="bi bi-envelope"></i>
                  <input
                    id="register-email"
                    type="email"
                    name="email"
                    placeholder="example@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="auth-modern-field">
                <label htmlFor="register-department">القسم الدراسي</label>

                <div className="auth-modern-input-wrap">
                  <i className="bi bi-building"></i>
                  <select
                    id="register-department"
                    name="department"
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
              </div>

              <div className="auth-modern-field">
                <label htmlFor="register-year">السنة الدراسية</label>

                <div className="auth-modern-input-wrap">
                  <i className="bi bi-mortarboard"></i>
                  <select
                    id="register-year"
                    name="academicYear"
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
              </div>

              <div className="auth-modern-field">
                <label htmlFor="register-semester">الفصل الدراسي</label>

                <div className="auth-modern-input-wrap">
                  <i className="bi bi-calendar3"></i>
                  <select
                    id="register-semester"
                    name="semester"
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
              </div>

              <div className="auth-modern-field">
                <label htmlFor="register-password">كلمة المرور</label>

                <div className="auth-modern-input-wrap">
                  <i className="bi bi-lock"></i>
                  <input
                    id="register-password"
                    type="password"
                    name="password"
                    placeholder="8 أحرف على الأقل"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <div className="auth-modern-field auth-register-full">
                <label htmlFor="register-confirm-password">
                  تأكيد كلمة المرور
                </label>

                <div className="auth-modern-input-wrap">
                  <i className="bi bi-shield-lock"></i>
                  <input
                    id="register-confirm-password"
                    type="password"
                    name="confirmPassword"
                    placeholder="أعد كتابة كلمة المرور"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={loading}
                    autoComplete="new-password"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="auth-modern-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="auth-spinner"></span>
                  جاري إنشاء الحساب...
                </>
              ) : (
                <>
                  إنشاء الحساب
                  <i className="bi bi-arrow-left"></i>
                </>
              )}
            </button>
          </form>

          <div className="auth-modern-switch">
            لديك حساب بالفعل؟
            <Link to="/login">سجل الدخول</Link>
          </div>

          <div className="auth-modern-divider">
            <span>UNIVERSITY HUB</span>
          </div>
        </section>
      </div>

      <footer className="auth-modern-footer">
        © {new Date().getFullYear()} University Hub. جميع الحقوق محفوظة.
      </footer>
    </main>
  );
}

export default Register;
