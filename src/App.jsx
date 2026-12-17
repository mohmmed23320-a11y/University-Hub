
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";

// Route Protection
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

// Lazy-loaded Pages
const LandingPage = lazy(() => import("./Pages/LandingPage"));
const Dashboard = lazy(() => import("./Pages/Dashboard"));
const Login = lazy(() => import("./Pages/Login"));
const Register = lazy(() => import("./Pages/Register"));
const Unauthorized = lazy(() => import("./Pages/Unauthorized"));

const Courses = lazy(() => import("./Pages/Courses"));
const Schedule = lazy(() => import("./Pages/Schedule"));
const Tasks = lazy(() => import("./Pages/Tasks"));
const Profile = lazy(() => import("./Pages/Profile"));
const Settings = lazy(() => import("./Pages/Settings"));
const Notifications = lazy(() => import("./Pages/Notifications"));
const Resources = lazy(() => import("./Pages/Resources"));
const AIAssistant = lazy(() => import("./Pages/AIAssistant"));
const StudyHub = lazy(() => import("./Pages/StudyHub"));
const AcademicHub = lazy(() => import("./Pages/AcademicHub"));
const Library = lazy(() => import("./Pages/Library"));
const Fahim = lazy(() => import("./Pages/Fahim"));

// Admin Pages
const AdminSubjects = lazy(() => import("./Pages/AdminSubjects"));
const AdminDashboard = lazy(() => import("./Pages/AdminDashboard"));
const AdminStudents = lazy(() => import("./Pages/AdminStudents"));
const DepartmentAdmins = lazy(() => import("./Pages/DepartmentAdmins"));

// Loading Component
function PageLoader() {
  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      role="status"
      aria-label="Loading page"
    >
      <div className="text-center">
        <div
          className="spinner-border"
          style={{ color: "#08b9f5" }}
        />
        <p className="mt-3 mb-0 text-secondary">
          جاري تحميل الصفحة...
        </p>
      </div>
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/dashboard"
            element={
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            }
          />

          <Route
            path="/courses"
            element={
              <DashboardLayout>
                <Courses />
              </DashboardLayout>
            }
          />

          <Route
            path="/schedule"
            element={
              <DashboardLayout>
                <Schedule />
              </DashboardLayout>
            }
          />

          <Route
            path="/tasks"
            element={
              <DashboardLayout>
                <Tasks />
              </DashboardLayout>
            }
          />

          <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route path="/fahim" element={<DashboardLayout><Fahim /></DashboardLayout>} />
            <Route
              path="/library"
              element={
                <DashboardLayout>
                  <Library />
                </DashboardLayout>
              }
            />
            <Route
              path="/study"
              element={
                <DashboardLayout>
                  <StudyHub />
                </DashboardLayout>
              }
            />
            <Route
              path="/academic"
              element={
                <DashboardLayout>
                  <AcademicHub />
                </DashboardLayout>
              }
            />
          </Route>

          <Route
            path="/ai-assistant"
            element={
              <DashboardLayout>
                <AIAssistant />
              </DashboardLayout>
            }
          />

          <Route
            path="/profile"
            element={
              <DashboardLayout>
                <Profile />
              </DashboardLayout>
            }
          />

          <Route
            path="/settings"
            element={
              <DashboardLayout>
                <Settings />
              </DashboardLayout>
            }
          />

          <Route
            path="/notifications"
            element={
              <DashboardLayout>
                <Notifications />
              </DashboardLayout>
            }
          />

          <Route
            path="/resources"
            element={
              <DashboardLayout>
                <Resources />
              </DashboardLayout>
            }
          />

          {/* Super Admin Only */}
          <Route element={<AdminRoute allowedRoles={["super_admin"]} />}>
            <Route
              path="/admin"
              element={
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              }
            />

            <Route
              path="/admin/department-admins"
              element={
                <DashboardLayout>
                  <DepartmentAdmins />
                </DashboardLayout>
              }
            />

            <Route
              path="/admin/students"
              element={
                <DashboardLayout>
                  <AdminStudents />
                </DashboardLayout>
              }
            />
          </Route>

          {/* Super Admin + Department Admin */}
          <Route
            element={
              <AdminRoute
                allowedRoles={["super_admin", "department_admin"]}
              />
            }
          >
            <Route
              path="/admin/subjects"
              element={
                <DashboardLayout>
                  <AdminSubjects />
                </DashboardLayout>
              }
            />
          </Route>
        </Route>

        {/* Unknown Routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
