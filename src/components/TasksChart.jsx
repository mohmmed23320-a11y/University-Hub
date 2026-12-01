
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

function TasksChart({ completed, pending }) {
  const data = [
    {
      name: "مهام مكتملة",
      value: completed,
      color: "#38bdf8",
    },
    {
      name: "مهام متبقية",
      value: pending,
      color: "#64748b",
    },
  ];

  const total = completed + pending;

  const completionRate =
    total > 0
      ? Math.round((completed / total) * 100)
      : 0;

  return (
    <div className="card dashboard-card tasks-chart-card h-100">
      <div className="card-body">
        <div className="dashboard-section-header">
          <div>
            <span className="dashboard-section-label">
              إحصائياتك
            </span>
            <h5>مستوى إنجاز المهام</h5>
          </div>

          <div className="chart-icon">
            <i className="bi bi-pie-chart-fill"></i>
          </div>
        </div>

        <div className="tasks-chart-wrapper">
          {total > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={4}
                  stroke="none"
                >
                  {data.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "12px",
                    color: "var(--text-primary)",
                  }}
                  itemStyle={{
                    color: "var(--text-primary)",
                  }}
                  formatter={(value) => [
                    value,
                    "عدد المهام",
                  ]}
                />

                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  formatter={(value) => (
                    <span className="chart-legend-text">
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="dashboard-empty">
              <i className="bi bi-pie-chart"></i>
              <p>لا توجد مهام لعرضها</p>
            </div>
          )}
        </div>

        <div className="chart-completion">
          <h3>{completionRate}%</h3>
          <p>نسبة إنجاز المهام</p>
        </div>
      </div>
    </div>
  );
}

export default TasksChart;
