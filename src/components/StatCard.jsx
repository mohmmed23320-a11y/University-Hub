
function StatCard({ title, value, icon, color, subtitle }) {
  return (
    <div className="card stat-card h-100">
      <div className="card-body">

        <div className="d-flex justify-content-between align-items-center">

          {/* Card Information */}

          <div>
            <p className="text-secondary mb-2">
              {title}
            </p>

            <h3 className="fw-bold mb-2">
              {value}
            </h3>

            <small className="text-secondary">
              {subtitle}
            </small>
          </div>

          {/* Card Icon */}

          <div className={`stat-icon ${color}`}>
            <i
              className={`bi ${icon}`}
              aria-hidden="true"
            ></i>
          </div>

        </div>

      </div>
    </div>
  );
}

export default StatCard;
