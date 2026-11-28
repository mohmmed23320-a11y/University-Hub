
function CourseCard({ course, onEdit, onDelete }) {
  return (
    <div className="col-md-6 col-xl-4">
      <div className="card course-card h-100 border-0 shadow-sm">

        <div className="card-body">

          <div className="d-flex justify-content-between align-items-center mb-4">

            <div className={`course-icon bg-${course.color}-subtle text-${course.color}`}>
              <i className={`bi ${course.icon}`}></i>
            </div>

            <div className="dropdown">
              <button
                className="btn btn-light"
                data-bs-toggle="dropdown"
              >
                <i className="bi bi-three-dots"></i>
              </button>

              <ul className="dropdown-menu">
                <li>
                  <button
                    className="dropdown-item"
                    onClick={() => onEdit(course)}
                  >
                    <i className="bi bi-pencil me-2"></i>
                    تعديل
                  </button>
                </li>

                <li>
                  <button
                    className="dropdown-item text-danger"
                    onClick={() => onDelete(course.id)}
                  >
                    <i className="bi bi-trash me-2"></i>
                    حذف
                  </button>
                </li>
              </ul>
            </div>

          </div>

          <h5 className="fw-bold">{course.title}</h5>

          <p className="text-muted mb-2">
            <i className="bi bi-person me-2"></i>
            {course.instructor}
          </p>

          <small className="text-muted">
            كود المادة: {course.code}
          </small>

          <div className="mt-4">

            <div className="d-flex justify-content-between mb-2">
              <span>نسبة التقدم</span>
              <strong>{course.progress}%</strong>
            </div>

            <div className="progress" style={{ height: "8px" }}>
              <div
                className={`progress-bar bg-${course.color}`}
                style={{ width: `${course.progress}%` }}
              ></div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

export default CourseCard;
