
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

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

      if (user.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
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
    <div className="auth-page">
      <div className="auth-card">

        <div className="text-center mb-4">
          <div className="auth-logo">
            <i className="bi bi-mortarboard-fill"></i>
          </div>

          <h3 className="fw-bold mt-3">
            مرحباً بعودتك
          </h3>

          <p className="text-secondary">
            سجل دخولك لمتابعة رحلتك الجامعية
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">
              البريد الإلكتروني
            </label>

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

          <div className="mb-4">
            <label className="form-label">
              كلمة المرور
            </label>

            <input
              type="password"
              name="password"
              className="form-control auth-input"
              placeholder="أدخل كلمة المرور"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 auth-button"
            disabled={loading}
          >
            {loading
              ? "جاري تسجيل الدخول..."
              : "تسجيل الدخول"}
          </button>
        </form>

        <div className="text-center mt-4">
          <span className="text-secondary">
            ليس لديك حساب؟
          </span>

          <Link to="/register" className="auth-link me-1">
            إنشاء حساب جديد
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Login;
