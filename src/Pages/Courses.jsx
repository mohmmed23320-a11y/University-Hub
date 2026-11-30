
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function Courses() {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // تحميل المواد من قاعدة البيانات
  const fetchSubjects = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/subjects");

      const data = response.data.subjects;

      setSubjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Subjects loading error:", err);

      setError(
        err.response?.data?.message ||
          "حدث خطأ أثناء تحميل المواد الدراسية."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // التأكد من اكتمال بيانات الطالب
  const hasStudentInfo =
    Boolean(user?.department) &&
    Boolean(user?.academicYear) &&
    Boolean(user?.semester);

  // فلترة المواد حسب بيانات الطالب
  const visibleSubjects = useMemo(() => {
    let result = [...subjects];

    if (!isAdmin) {
      if (!hasStudentInfo) {
        return [];
      }

      result = result.filter((subject) => {
        return (
          normalize(subject.department) ===
            normalize(user.department) &&
          normalize(subject.academicYear) ===
            normalize(user.academicYear) &&
          normalize(subject.semester) ===
            normalize(user.semester)
        );
      });
    }

    const searchValue = normalize(search);

    if (searchValue) {
      result = result.filter((subject) => {
        return (
          normalize(subject.name).includes(searchValue) ||
          normalize(subject.code).includes(searchValue) ||
          normalize(subject.instructor).includes(searchValue) ||
          normalize(subject.department).includes(searchValue)
        );
      });
    }

    return result;
  }, [subjects, user, isAdmin, hasStudentInfo, search]);

  return (
    <div className="container-fluid">

      {/* عنوان الصفحة */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-2">
            المواد الدراسية
          </h3>

          <p className="text-muted mb-0">
            {isAdmin
              ? "عرض جميع المواد الدراسية المسجلة بالمنصة"
              : "المواد الدراسية الخاصة بقسمك وسنتك الدراسية"}
          </p>
        </div>

        {isAdmin && (
          <a
            href="/admin/subjects"
            className="btn btn-primary"
          >
            <i className="bi bi-gear me-2"></i>
            إدارة المواد
          </a>
        )}
      </div>

      {/* بيانات الطالب */}
      {!isAdmin && hasStudentInfo && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-4">
                <small className="text-muted d-block">
                  القسم
                </small>
                <strong>{user.department}</strong>
              </div>

              <div className="col-md-4">
                <small className="text-muted d-block">
                  السنة الدراسية
                </small>
                <strong>{user.academicYear}</strong>
              </div>

              <div className="col-md-4">
                <small className="text-muted d-block">
                  الفصل الدراسي
                </small>
                <strong>
                  {user.semester === "First"
                    ? "الترم الأول"
                    : user.semester === "Second"
                    ? "الترم الثاني"
                    : user.semester === "Summer"
                    ? "الترم الصيفي"
                    : user.semester}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* البحث */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="input-group">
            <span className="input-group-text bg-white">
              <i className="bi bi-search"></i>
            </span>

            <input
              type="text"
              className="form-control"
              placeholder="ابحث باسم المادة أو الكود أو الدكتور..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* رسائل الخطأ */}
      {error && (
        <div className="alert alert-danger">
          {error}

          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={fetchSubjects}
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* تحميل البيانات */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary">
            <span className="visually-hidden">
              جاري التحميل...
            </span>
          </div>

          <p className="text-muted mt-3">
            جاري تحميل المواد الدراسية...
          </p>
        </div>
      ) : (
        <>
          {!isAdmin && !hasStudentInfo && (
            <div className="alert alert-warning">
              بيانات القسم أو السنة الدراسية أو الترم غير مكتملة في حسابك.
              يرجى تحديث بيانات الملف الشخصي حتى تظهر المواد المناسبة لك.
            </div>
          )}

          {/* عدد المواد */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">
              قائمة المواد
            </h5>

            <span className="badge bg-primary">
              {visibleSubjects.length} مادة
            </span>
          </div>

          {/* قائمة المواد */}
          <div className="row g-4">
            {visibleSubjects.length > 0 ? (
              visibleSubjects.map((subject) => (
                <div
                  className="col-12 col-md-6 col-xl-4"
                  key={subject._id}
                >
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body d-flex flex-column">

                      <div className="d-flex align-items-start justify-content-between mb-3">
                        <div
                          className="rounded-3 bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center"
                          style={{
                            width: "48px",
                            height: "48px",
                          }}
                        >
                          <i className="bi bi-book-half fs-4"></i>
                        </div>

                        <span className="badge bg-light text-dark border">
                          {subject.code}
                        </span>
                      </div>

                      <h5 className="fw-bold mb-3">
                        {subject.name}
                      </h5>

                      <div className="text-muted small mb-2">
                        <i className="bi bi-person me-2"></i>
                        الدكتور: {subject.instructor || "غير محدد"}
                      </div>

                      <div className="text-muted small mb-2">
                        <i className="bi bi-building me-2"></i>
                        القسم: {subject.department}
                      </div>

                      <div className="text-muted small mb-2">
                        <i className="bi bi-mortarboard me-2"></i>
                        السنة: {subject.academicYear}
                      </div>

                      <div className="text-muted small mb-3">
                        <i className="bi bi-calendar3 me-2"></i>
                        {subject.semester === "First"
                          ? "الترم الأول"
                          : subject.semester === "Second"
                          ? "الترم الثاني"
                          : subject.semester === "Summer"
                          ? "الترم الصيفي"
                          : subject.semester || "غير محدد"}
                      </div>

                      {subject.credits !== undefined && (
                        <div className="text-muted small mb-3">
                          <i className="bi bi-award me-2"></i>
                          الساعات المعتمدة: {subject.credits}
                        </div>
                      )}

                      {subject.description && (
                        <p className="text-muted small mt-auto mb-0">
                          {subject.description}
                        </p>
                      )}

                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12">
                <div className="text-center py-5">
                  <i className="bi bi-journal-x fs-1 text-muted"></i>

                  <h5 className="mt-3 fw-bold">
                    لا توجد مواد دراسية
                  </h5>

                  <p className="text-muted">
                    {search
                      ? "لم يتم العثور على مادة تطابق بحثك."
                      : "لا توجد مواد مسجلة تطابق بياناتك الدراسية حاليًا."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Courses;
