
function StatCard({ title, value, icon, color, subtitle }) {
  return (
    <div className={`card stat-card stat-card-${color} h-100`}>
      <div className="card-body">
        <div className="stat-card-content">
          <div className="stat-card-info">
            <p className="stat-card-title">{title}</p>

            <h3 className="stat-card-value">{value}</h3>

            <small className="stat-card-subtitle">
              {subtitle}
            </small>
          </div>

          <div className="stat-icon">
            <i className={`bi ${icon}`} aria-hidden="true"></i>
          </div>
        </div>

        <div className="stat-card-bottom-line"></div>
      </div>
    </div>
  );
}

export default StatCard;
