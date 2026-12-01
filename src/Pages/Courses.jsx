
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function getSemesterLabel(semester) {
  const semesters = {
    First: "الترم الأول",
    Second: "الترم الثاني",
    Summer: "الترم الصيفي",
  };

  return semesters[semester] || semester || "غير محدد";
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
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/subjects");

      const data = response.data.subjects;
      console.log("========== COURSES DEBUG ==========");

console.log(
  "STUDENT DATA:",
  JSON.stringify({
    role: user?.role,
    department: user?.department,
    academicYear: user?.academicYear,
    semester: user?.semester,
  }, null, 2)
);

console.log(
  "SUBJECTS FROM BACKEND:",
  JSON.stringify(response.data.subjects, null, 2)
);

console.log("==================================");
  
      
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

  // فلترة المواد حسب بيانات الطالب والبحث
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
    <div className="container-fluid courses-page">

      {/* Page Header */}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <span className="text-primary small fw-bold">
            بوابتك الجامعية
          </span>

          <h3 className="fw-bold mb-2 mt-1">
            المواد الدراسية
          </h3>

          <p className="text-muted mb-0">
            {isAdmin
              ? "عرض جميع المواد الدراسية المسجلة بالمنصة"
              : "المواد الدراسية الخاصة بقسمك وسنتك الدراسية"}
          </p>
        </div>

        {isAdmin && (
          <Link
            to="/admin/subjects"
            className="btn btn-primary"
          >
            <i className="bi bi-gear me-2"></i>
            إدارة المواد
          </Link>
        )}
      </div>

      {/* Student Information */}

      {!isAdmin && hasStudentInfo && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="row g-3">

              <div className="col-md-4">
                <small className="text-muted d-block mb-1">
                  القسم
                </small>

                <strong>{user.department}</strong>
              </div>

              <div className="col-md-4">
                <small className="text-muted d-block mb-1">
                  السنة الدراسية
                </small>

                <strong>{user.academicYear}</strong>
              </div>

              <div className="col-md-4">
                <small className="text-muted d-block mb-1">
                  الفصل الدراسي
                </small>

                <strong>
                  {getSemesterLabel(user.semester)}
                </strong>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Search */}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="input-group">
            <span className="input-group-text bg-body">
              <i className="bi bi-search"></i>
            </span>

            <input
              type="text"
              className="form-control"
              placeholder="ابحث باسم المادة أو الكود أو الدكتور..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={() => setSearch("")}
                title="مسح البحث"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error */}

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span>{error}</span>

          <button
            className="btn btn-sm btn-outline-danger"
            onClick={fetchSubjects}
          >
            <i className="bi bi-arrow-clockwise me-1"></i>
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* Loading */}

      {loading ? (
        <div className="text-center py-5">
          <div
            className="spinner-border text-primary"
            role="status"
          >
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
          {/* Missing Student Information */}

          {!isAdmin && !hasStudentInfo && (
            <div className="alert alert-warning">
              <i className="bi bi-exclamation-triangle me-2"></i>

              بيانات القسم أو السنة الدراسية أو الترم غير
              مكتملة في حسابك. يرجى تحديث بيانات الملف الشخصي
              حتى تظهر المواد المناسبة لك.
            </div>
          )}

          {/* Subjects Header */}

          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 className="fw-bold mb-1">
                قائمة المواد
              </h5>

              <small className="text-muted">
                المواد الدراسية المتاحة
              </small>
            </div>

            <span className="badge bg-primary rounded-pill px-3 py-2">
              {visibleSubjects.length} مادة
            </span>
          </div>

          {/* Subjects Grid */}

          <div className="row g-4">
            {visibleSubjects.length > 0 ? (
              visibleSubjects.map((subject) => (
                <div
                  className="col-12 col-md-6 col-xl-4"
                  key={subject._id}
                >
                  <div className="card border-0 shadow-sm h-100 courses-subject-card">
                    <div className="card-body d-flex flex-column">

                      {/* Card Header */}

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

                        <span className="badge bg-body-secondary text-body border">
                          {subject.code || "بدون كود"}
                        </span>
                      </div>

                      {/* Subject Name */}

                      <h5 className="fw-bold mb-3">
                        {subject.name}
                      </h5>

                      {/* Subject Details */}

                      <div className="text-muted small mb-2">
                        <i className="bi bi-person me-2"></i>
                        الدكتور: {subject.instructor || "غير محدد"}
                      </div>

                      <div className="text-muted small mb-2">
                        <i className="bi bi-building me-2"></i>
                        القسم: {subject.department || "غير محدد"}
                      </div>

                      <div className="text-muted small mb-2">
                        <i className="bi bi-mortarboard me-2"></i>
                        السنة: {subject.academicYear || "غير محدد"}
                      </div>

                      <div className="text-muted small mb-3">
                        <i className="bi bi-calendar3 me-2"></i>
                        {getSemesterLabel(subject.semester)}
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

                  {search && (
                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => setSearch("")}
                    >
                      عرض جميع المواد
                    </button>
                  )}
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
