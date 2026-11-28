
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
      color: "#198754",
    },
    {
      name: "مهام متبقية",
      value: pending,
      color: "#ffc107",
    },
  ];

  const total = completed + pending;

  const completionRate =
    total > 0
      ? Math.round((completed / total) * 100)
      : 0;

  return (
    <div className="card dashboard-card h-100">
      <div className="card-body">

        <h5 className="fw-bold mb-4">
          مستوى إنجاز المهام
        </h5>

        <div style={{ width: "100%", height: 280 }}>
          {total > 0 ? (
            <ResponsiveContainer>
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
                >
                  {data.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-100 d-flex align-items-center justify-content-center text-secondary">
              لا توجد مهام لعرضها
            </div>
          )}
        </div>

        <div className="text-center mt-2">
          <h3 className="fw-bold mb-1">
            {completionRate}%
          </h3>

          <p className="text-secondary mb-0">
            نسبة إنجاز المهام
          </p>
        </div>

      </div>
    </div>
  );
}

export default TasksChart;
