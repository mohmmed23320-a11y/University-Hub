
import { Routes, Route, Navigate } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";

// Components
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

// Pages
import LandingPage from "./Pages/LandingPage";
import Dashboard from "./Pages/Dashboard";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Courses from "./Pages/Courses";
import Schedule from "./Pages/Schedule";
import Tasks from "./Pages/Tasks";
import Profile from "./Pages/Profile";
import Settings from "./Pages/Settings";
import Notifications from "./Pages/Notifications";
import Resources from "./Pages/Resources";

import AdminSubjects from "./Pages/AdminSubjects";
import AdminDashboard from "./Pages/AdminDashboard";
import AdminStudents from "./Pages/AdminStudents";
import DepartmentAdmins from "./Pages/DepartmentAdmins";

import Unauthorized from "./Pages/Unauthorized";

function App() {
  return (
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
  );
}

export default App;
