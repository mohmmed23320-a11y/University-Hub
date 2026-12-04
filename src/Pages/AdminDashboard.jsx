
import { useEffect, useState } from "react";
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

import {
  Users,
  ShieldCheck,
  GraduationCap,
  Building2,
  RefreshCw,
  TrendingUp,
  CalendarDays,
  UserRound,
} from "lucide-react";

import { getAdminDashboard } from "../services/adminService";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const COLORS = [
    "#38bdf8",
    "#818cf8",
    "#34d399",
    "#fbbf24",
    "#f472b6",
    "#a78bfa",
    "#fb923c",
  ];

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminDashboard();

      if (!response.success) {
        throw new Error(response.message || "فشل تحميل الإحصائيات");
      }

      setDashboard(response);
    } catch (err) {
      console.error("Dashboard Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "حدث خطأ أثناء تحميل البيانات"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = dashboard?.stats || {};

  const departmentData = (dashboard?.studentsByDepartment || []).map(
    (item) => ({
      name: item._id || "غير محدد",
      students: item.count || 0,
    })
  );

  const yearData = (dashboard?.studentsByYear || []).map((item) => ({
    name: item._id || "غير محدد",
    students: item.count || 0,
  }));

  const recentStudents = dashboard?.recentStudents || [];

  const formatDate = (date) => {
    if (!date) return "غير متاح";

    return new Date(date).toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const statCards = [
    {
      title: "إجمالي الطلاب",
      value: stats.totalStudents ?? 0,
      icon: GraduationCap,
      color: "#38bdf8",
      description: "جميع الطلاب المسجلين",
    },
    {
      title: "مسؤولو الأقسام",
      value: stats.totalDepartmentAdmins ?? 0,
      icon: ShieldCheck,
      color: "#a78bfa",
      description: "المسؤولون عن الأقسام",
    },
    {
      title: "Super Admin",
      value: stats.totalSuperAdmins ?? 0,
      icon: Users,
      color: "#34d399",
      description: "مديرو النظام",
    },
    {
      title: "الأقسام الأكاديمية",
      value: stats.totalDepartments ?? 0,
      icon: Building2,
      color: "#fbbf24",
      description: "الأقسام التي بها طلاب",
    },
  ];

  if (loading) {
    return (
      <div className="admin-overview" dir="rtl">
        <style>{styles}</style>

        <div className="admin-loading">
          <div className="admin-spinner"></div>
          <h3>جاري تحميل لوحة التحكم...</h3>
          <p>نجهز لك أحدث إحصائيات الجامعة</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-overview" dir="rtl">
        <style>{styles}</style>

        <div className="admin-error">
          <div className="error-icon">!</div>
          <h2>تعذر تحميل لوحة التحكم</h2>
          <p>{error}</p>

          <button onClick={fetchDashboard} className="refresh-button">
            <RefreshCw size={17} />
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-overview" dir="rtl">
      <style>{styles}</style>

      {/* Header */}
      <div className="overview-header">
        <div>
          <div className="overview-label">
            <span className="status-dot"></span>
            SUPER ADMIN CONTROL CENTER
          </div>

          <h1>لوحة التحكم الرئيسية</h1>

          <p>
            مرحباً بك في مركز إدارة University Hub، إليك نظرة عامة على
            الجامعة.
          </p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchDashboard}
          title="تحديث البيانات"
        >
          <RefreshCw size={17} />
          تحديث البيانات
        </button>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        {statCards.map((card, index) => {
          const Icon = card.icon;

          return (
            <div className="overview-stat-card" key={index}>
              <div
                className="stat-icon"
                style={{
                  color: card.color,
                  background: `${card.color}18`,
                }}
              >
                <Icon size={25} />
              </div>

              <div className="stat-content">
                <span>{card.title}</span>

                <strong>
                  {card.value.toLocaleString("en-US")}
                </strong>

                <small>{card.description}</small>
              </div>

              <div
                className="stat-decoration"
                style={{ background: card.color }}
              ></div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Department Chart */}
        <div className="overview-panel">
          <div className="panel-header">
            <div className="panel-icon blue">
              <Building2 size={20} />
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

        {/* Academic Year Chart */}
        <div className="overview-panel">
          <div className="panel-header">
            <div className="panel-icon purple">
              <GraduationCap size={20} />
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
                        fill={COLORS[index % COLORS.length]}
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

      {/* Recent Students */}
      <div className="overview-panel recent-panel">
        <div className="panel-header recent-header">
          <div className="panel-icon green">
            <TrendingUp size={20} />
          </div>

          <div>
            <h3>أحدث الطلاب المسجلين</h3>
            <p>آخر الطلاب الذين انضموا إلى المنصة</p>
          </div>

          <span className="recent-count">
            {recentStudents.length} طلاب
          </span>
        </div>

        {recentStudents.length > 0 ? (
          <div className="students-table-wrapper">
            <table className="recent-students-table">
              <thead>
                <tr>
                  <th>الطالب</th>
                  <th>البريد الإلكتروني</th>
                  <th>القسم</th>
                  <th>السنة الدراسية</th>
                  <th>تاريخ التسجيل</th>
                </tr>
              </thead>

              <tbody>
                {recentStudents.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <div className="student-name-cell">
                        <div className="student-avatar">
                          <UserRound size={18} />
                        </div>

                        <strong>{student.name}</strong>
                      </div>
                    </td>

                    <td>{student.email}</td>

                    <td>
                      <span className="department-badge">
                        {student.department || "غير محدد"}
                      </span>
                    </td>

                    <td>{student.academicYear || "غير محدد"}</td>

                    <td>
                      <span className="date-cell">
                        <CalendarDays size={14} />
                        {formatDate(student.createdAt)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-chart">
            لا يوجد طلاب مسجلون حتى الآن
          </div>
        )}
      </div>

      <div className="overview-footer">
        <span>University Hub</span>
        <span>Super Admin Dashboard</span>
      </div>
    </div>
  );
}

const styles = `
.admin-overview {
  --panel: #111c2d;
  --panel-soft: #162338;
  --text: #e8f1ff;
  --muted: #8fa3bd;
  --border: rgba(148, 163, 184, 0.14);
  --chart-grid: rgba(148, 163, 184, 0.12);

  color: var(--text);
  width: 100%;
  min-height: 100%;
  padding: 25px;
  font-family: inherit;
}

[data-theme="light"] .admin-overview,
.light-theme .admin-overview,
body.light .admin-overview {
  --panel: #ffffff;
  --panel-soft: #f3f7fc;
  --text: #17263b;
  --muted: #718096;
  --border: rgba(30, 64, 100, 0.12);
  --chart-grid: rgba(30, 64, 100, 0.10);
}

.overview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.overview-label {
  color: #38bdf8;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.5px;
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 12px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 12px #34d399;
}

.overview-header h1 {
  color: var(--text);
  font-size: clamp(23px, 3vw, 30px);
  font-weight: 800;
  margin: 0 0 9px;
}

.overview-header p {
  color: var(--muted);
  margin: 0;
  font-size: 14px;
}

.refresh-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  border: 1px solid rgba(56, 189, 248, 0.35);
  background: rgba(56, 189, 248, 0.09);
  color: #38bdf8;
  border-radius: 11px;
  padding: 11px 17px;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
  transition: 0.2s;
}

.refresh-button:hover {
  background: rgba(56, 189, 248, 0.18);
  transform: translateY(-2px);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 17px;
  margin-bottom: 22px;
}

.overview-stat-card {
  position: relative;
  overflow: hidden;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 17px;
  padding: 22px;
  display: flex;
  align-items: flex-start;
  gap: 15px;
  min-height: 145px;
  transition: 0.25s;
}

.overview-stat-card:hover {
  transform: translateY(-4px);
  border-color: rgba(56, 189, 248, 0.35);
}

.stat-icon {
  width: 49px;
  height: 49px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 14px;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.stat-content span {
  color: var(--muted);
  font-size: 13px;
}

.stat-content strong {
  font-size: 27px;
  color: var(--text);
  line-height: 1.2;
  font-weight: 800;
}

.stat-content small {
  color: var(--muted);
  font-size: 11px;
}

.stat-decoration {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 35%;
  height: 3px;
  opacity: 0.8;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 18px;
  margin-bottom: 20px;
}

.overview-panel {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 17px;
  padding: 22px;
  min-width: 0;
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.panel-header h3 {
  color: var(--text);
  font-size: 15px;
  font-weight: 800;
  margin: 0 0 5px;
}

.panel-header p {
  color: var(--muted);
  font-size: 12px;
  margin: 0;
}

.panel-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  flex-shrink: 0;
}

.panel-icon.blue {
  background: rgba(56, 189, 248, 0.12);
  color: #38bdf8;
}

.panel-icon.purple {
  background: rgba(167, 139, 250, 0.13);
  color: #a78bfa;
}

.panel-icon.green {
  background: rgba(52, 211, 153, 0.12);
  color: #34d399;
}

.chart-container {
  width: 100%;
  height: 300px;
  direction: ltr;
}

.empty-chart {
  min-height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
  font-size: 13px;
}

.recent-panel {
  margin-bottom: 20px;
}

.recent-header {
  margin-bottom: 22px;
}

.recent-count {
  margin-right: auto;
  background: rgba(56, 189, 248, 0.1);
  color: #38bdf8;
  padding: 7px 12px;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 700;
}

.students-table-wrapper {
  width: 100%;
  overflow-x: auto;
}

.recent-students-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 720px;
  text-align: right;
}

.recent-students-table th {
  color: var(--muted);
  font-size: 12px;
  font-weight: 700;
  padding: 14px 12px;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

.recent-students-table td {
  padding: 14px 12px;
  border-bottom: 1px solid var(--border);
  color: var(--text);
  font-size: 12px;
  white-space: nowrap;
}

.recent-students-table tbody tr:last-child td {
  border-bottom: none;
}

.recent-students-table tbody tr:hover {
  background: var(--panel-soft);
}

.student-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.student-avatar {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: rgba(56, 189, 248, 0.12);
  color: #38bdf8;
}

.student-name-cell strong {
  font-size: 12px;
}

.department-badge {
  background: rgba(56, 189, 248, 0.1);
  color: #38bdf8;
  border-radius: 7px;
  padding: 6px 9px;
  font-size: 11px;
}

.date-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
}

.overview-footer {
  display: flex;
  justify-content: space-between;
  color: var(--muted);
  font-size: 11px;
  padding: 5px 3px 15px;
}

.admin-loading,
.admin-error {
  min-height: 65vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  gap: 12px;
}

.admin-loading h3,
.admin-error h2 {
  color: var(--text);
  font-size: 19px;
  margin: 5px 0 0;
}

.admin-loading p,
.admin-error p {
  color: var(--muted);
  font-size: 13px;
  margin: 0;
}

.admin-spinner {
  width: 43px;
  height: 43px;
  border: 3px solid var(--border);
  border-top-color: #38bdf8;
  border-radius: 50%;
  animation: adminSpin 0.8s linear infinite;
}

@keyframes adminSpin {
  to { transform: rotate(360deg); }
}

.error-icon {
  width: 45px;
  height: 45px;
  display: grid;
  place-items: center;
  background: rgba(248, 113, 113, 0.12);
  color: #f87171;
  border-radius: 50%;
  font-size: 25px;
  font-weight: 800;
}

@media (max-width: 1100px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .admin-overview {
    padding: 15px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .overview-stat-card {
    min-height: 115px;
    padding: 17px;
  }

  .overview-header {
    align-items: flex-start;
  }

  .overview-header .refresh-button {
    width: 100%;
  }

  .overview-panel {
    padding: 15px;
  }

  .chart-container {
    height: 270px;
  }

  .overview-footer {
    flex-direction: column;
    gap: 7px;
  }
}
`;

export default AdminDashboard;
