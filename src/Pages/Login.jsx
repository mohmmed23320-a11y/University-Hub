
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AuthPages.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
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

    if (!formData.email.trim() || !formData.password) {
      setError("من فضلك أدخل البريد الإلكتروني وكلمة المرور");
      return;
    }

    try {
      setLoading(true);

      const user = await login(
        formData.email,
        formData.password
      );

      // Redirect according to the official user role
      switch (user.role) {
        case "super_admin":
          navigate("/admin", { replace: true });
          break;

        case "department_admin":
          navigate("/admin/subjects", { replace: true });
          break;

        case "student":
        default:
          navigate("/dashboard", { replace: true });
          break;
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء تسجيل الدخول، حاول مرة أخرى"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-modern-page" dir="rtl">
      <div className="auth-background-glow glow-one"></div>
      <div className="auth-background-glow glow-two"></div>
      <div className="auth-grid-pattern"></div>

      <Link to="/" className="auth-home-link">
        <i className="bi bi-arrow-right"></i>
        العودة للرئيسية
      </Link>

      <div className="auth-modern-container">
        <section className="auth-modern-card">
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
            <span className="auth-eyebrow">مرحباً بعودتك</span>
            <h1>سجل دخولك <span>الآن</span></h1>
            <p>سجل دخولك لمتابعة رحلتك الجامعية وإدارة دراستك.</p>
          </div>

          {error && (
            <div className="auth-modern-error">
              <i className="bi bi-exclamation-circle"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="auth-modern-field">
              <label htmlFor="login-email">البريد الإلكتروني</label>

              <div className="auth-modern-input-wrap">
                <i className="bi bi-envelope"></i>
                <input
                  id="login-email"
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
              <label htmlFor="login-password">كلمة المرور</label>

              <div className="auth-modern-input-wrap">
                <i className="bi bi-lock"></i>
                <input
                  id="login-password"
                  type="password"
                  name="password"
                  placeholder="أدخل كلمة المرور"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  autoComplete="current-password"
                />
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
                  جاري تسجيل الدخول...
                </>
              ) : (
                <>
                  تسجيل الدخول
                  <i className="bi bi-arrow-left"></i>
                </>
              )}
            </button>
          </form>

          <div className="auth-modern-switch">
            ليس لديك حساب؟
            <Link to="/register">أنشئ حساباً جديداً</Link>
          </div>

          <div className="auth-modern-divider">
            <span>UNIVERSITY HUB</span>
          </div>
        </section>

        <aside className="auth-modern-side">
          <div className="auth-side-icon">
            <i className="bi bi-mortarboard"></i>
          </div>

          <span className="auth-eyebrow">YOUR UNIVERSITY LIFE</span>

          <h2>
            رحلتك الجامعية
            <br />
            تبدأ <span>من هنا</span>
          </h2>

          <p>
            كل أدواتك الأكاديمية في مكان واحد.
            نظم وقتك، تابع محاضراتك، وحقق أهدافك الدراسية.
          </p>

          <div className="auth-side-features">
            <div>
              <i className="bi bi-check-circle-fill"></i>
              <span>نظم موادك ومحاضراتك</span>
            </div>
            <div>
              <i className="bi bi-check-circle-fill"></i>
              <span>تابع مهامك وإنجازاتك</span>
            </div>
            <div>
              <i className="bi bi-check-circle-fill"></i>
              <span>كل تفاصيل دراستك في مكان واحد</span>
            </div>
          </div>
        </aside>
      </div>

      <footer className="auth-modern-footer">
        © {new Date().getFullYear()} University Hub. جميع الحقوق محفوظة.
      </footer>
    </main>
  );
}

export default Login;
