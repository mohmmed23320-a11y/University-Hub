
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

function AdminDashboardCharts({
  departmentData,
  yearData,
  colors,
}) {
  return (
    <div className="charts-grid">
      <div className="overview-panel">
        <div className="panel-header">
          <div className="panel-icon blue">
            <i className="bi bi-building" />
          </div>

          <div>
            <h3>توزيع الطلاب حسب الأقسام</h3>
            <p>عدد الطلاب في كل قسم أكاديمي</p>
          </div>
        </div>

        {departmentData.length > 0 ? (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={departmentData}
                margin={{ top: 15, right: 5, left: 0, bottom: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid)"
                />

                <XAxis
                  dataKey="name"
                  stroke="var(--muted)"
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  stroke="var(--muted)"
                  tick={{ fontSize: 12 }}
                  allowDecimals={false}
                />

                <Tooltip
                  contentStyle={{
                    background: "var(--panel)",
                    border: "1px solid var(--border)",
                    borderRadius: "10px",
                    color: "var(--text)",
                  }}
                  formatter={(value) => [value, "عدد الطلاب"]}
                />

                <Bar
                  dataKey="students"
                  fill="#38bdf8"
                  radius={[7, 7, 0, 0]}
                  maxBarSize={55}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-chart">
            لا توجد بيانات للأقسام حتى الآن
          </div>
        )}
      </div>

      <div className="overview-panel">
        <div className="panel-header">
          <div className="panel-icon purple">
            <i className="bi bi-mortarboard" />
          </div>

          <div>
            <h3>توزيع السنوات الدراسية</h3>
            <p>نسبة الطلاب في كل سنة دراسية</p>
          </div>
        </div>

        {yearData.length > 0 ? (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={yearData}
                  dataKey="students"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={95}
                  innerRadius={55}
                  paddingAngle={4}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {yearData.map((item, index) => (
                    <Cell
                      key={item.name + index}
                      fill={colors[index % colors.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: "var(--panel)",
                    border: "1px solid var(--border)",
                    borderRadius: "10px",
                    color: "var(--text)",
                  }}
                  formatter={(value) => [value, "عدد الطلاب"]}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-chart">
            لا توجد بيانات للسنوات الدراسية
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboardCharts;
