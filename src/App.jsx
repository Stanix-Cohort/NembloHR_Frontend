import { Navigate, Route, Routes } from "react-router-dom";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import CreateEmployee from "./pages/CreateEmployee";
import EditEmployee from "./pages/EditEmployee";
import ChangePassword from "./pages/ChangePassword";
import EmployeeAssets from "./pages/EmployeeAssets";
import EmployeePortal from "./pages/EmployeePortal";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminAssets from "./pages/AdminAssets";
import CreateAsset from "./pages/CreateAsset";
import ToastProvider from "./components/common/ToastProvider";
import AssignAsset from "./pages/AssignAsset";
import RetrieveAsset from "./pages/RetrieveAsset";
import AssetDetails from "./pages/AssetDetails";
import EditAsset from "./pages/EditAsset"; 
import AdminOverview from "./pages/AdminOverview";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import EmployeeAssetFeedback from "./pages/EmployeeAssetFeedback";
import EmployeeAttendance from "./pages/EmployeeAttendance";
import AdminAttendance from "./pages/AdminAttendance";
import DocumentTitle from "./components/common/DocumentTitle";

function App() {
  return (
    <>
      <DocumentTitle />
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<AdminLogin />} />

    {/* Protected Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin/dashboard" element={<AdminOverview />} />
        <Route path="/admin/employees" element={<AdminDashboard />} />
        <Route path="/admin/employees/new" element={<CreateEmployee />} />
        <Route path="/admin/employees/:id/edit" element={<EditEmployee />} />
        <Route path="/admin/attendance" element={<AdminAttendance />} />
        <Route path="/admin/assets" element={<AdminAssets />} />
        <Route path="/admin/assets/new" element={<CreateAsset />} />
        <Route path="/admin/assets/:id" element={<AssetDetails />} />
        <Route path="/admin/assets/:id/edit" element={<EditAsset />} />
        <Route path="/admin/assets/:id/assign" element={<AssignAsset />} />
        <Route path="/admin/assets/:id/retrieve" element={<RetrieveAsset />} />

        <Route
          path="/dashboard"
          element={<Navigate to="/admin/dashboard" replace />}
        />
      </Route>

        {/* Protected Employee routes */}
        <Route element={<ProtectedRoute allowedRoles={["EMPLOYEE"]} />}>
          <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
          <Route path="/employee/assets" element={<EmployeeAssets />} />
          <Route
          path="/employee/assets/:id/feedback"
          element={<EmployeeAssetFeedback />}
          />

          <Route
            path="/employee/dashboard"
            element={
              <EmployeePortal
                activeRoute="dashboard"
                sectionLabel="Dashboard"
                pageTitle="Dashboard"
              />
            }
          />

          <Route
            path="/employee/attendance"
            element={
              <EmployeeAttendance
                activeRoute="attendance"
                sectionLabel="Attendance"
                pageTitle="Attendance"
              />
            }
          />

          <Route
            path="/employee/leave-management"
            element={
              <EmployeePortal
                activeRoute="leave-management"
                sectionLabel="Leave Management"
                pageTitle="Leave Management"
              />
            }
          />
        </Route>

        {/* First-login password change */}
        <Route path="/change-password" element={<ChangePassword />} />

        <Route
          path="/unauthorized"
          element={
            <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
              <p className="text-[#64748B]">
                You are not authorised to access this page.
              </p>
            </div>
          }
        />

        {/* Default routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      <ToastProvider />
    </>
  );
}

export default App;
