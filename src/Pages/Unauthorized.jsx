
import { Link } from "react-router-dom";

function Unauthorized() {
  return (
    <div
      className="min-vh-100 d-flex justify-content-center align-items-center text-center p-4"
      style={{
        background: "#080d18",
        color: "#ffffff",
      }}
    >
      <div style={{ maxWidth: "500px" }}>
        <div
          className="mb-4"
          style={{
            fontSize: "90px",
            color: "#38bdf8",
          }}
        >
          <i className="bi bi-shield-lock"></i>
        </div>

        <h1 className="fw-bold mb-3">
          403 - Access Denied
        </h1>

        <h4 className="mb-3">
          عذرًا، ليس لديك صلاحية الوصول
        </h4>

        <p className="text-secondary mb-4">
          لا يمكنك الوصول إلى هذه الصفحة باستخدام حسابك الحالي.
          إذا كنت تعتقد أن هذا خطأ، يرجى التواصل مع مسؤول النظام.
        </p>

        <Link
          to="/"
          className="btn btn-primary px-4 py-2"
        >
          <i className="bi bi-house me-2"></i>
          العودة للرئيسية
        </Link>
      </div>
    </div>
  );
}

export default Unauthorized;
