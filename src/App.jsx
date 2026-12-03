import { Navigate, Route, Routes } from "react-router-dom";

import AdminLogin from "./pages/AdminLogin";
import AdminOverview from "./pages/AdminOverview";
import AdminDashboard from "./pages/AdminDashboard";
import CreateEmployee from "./pages/CreateEmployee";
import EditEmployee from "./pages/EditEmployee";
import AdminAttendance from "./pages/AdminAttendance";
import AdminAssets from "./pages/AdminAssets";
import CreateAsset from "./pages/CreateAsset";
import AssetDetails from "./pages/AssetDetails";
import EditAsset from "./pages/EditAsset";
import AssignAsset from "./pages/AssignAsset";
import RetrieveAsset from "./pages/RetrieveAsset";
import AdminLeaveManagement from "./pages/AdminLeaveManagement";
import LeaveRequestDetails from "./pages/LeaveRequestDetails";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import EmployeeAttendance from "./pages/EmployeeAttendance";
import EmployeeAssets from "./pages/EmployeeAssets";
import EmployeeAssetFeedback from "./pages/EmployeeAssetFeedback";
import EmployeeLeave from "./pages/EmployeeLeave";
import SubmitLeaveRequest from "./pages/SubmitLeaveRequest";
import EmployeeLeaveDetails from "./pages/EmployeeLeaveDetails";
import ChangePassword from "./pages/ChangePassword";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import Terms from "./pages/Terms";
import ForgotPassword from "./pages/ForgotPassword";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import DocumentTitle from "./components/common/DocumentTitle";
import ToastProvider from "./components/common/ToastProvider";

function App() {
  return (
    <>
      <DocumentTitle />
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<AdminLogin />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />

        {/* Protected Admin routes */}
        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin/dashboard" element={<AdminOverview />} />
          <Route path="/admin/employees" element={<AdminDashboard />} />
          <Route path="/admin/notifications" element={<Notifications />} />
          <Route path="/admin/profile" element={<Profile />} />
          <Route path="/admin/employees/new" element={<CreateEmployee />} />
          <Route path="/admin/employees/:id/edit" element={<EditEmployee />} />
          <Route path="/admin/attendance" element={<AdminAttendance />} />
          <Route path="/admin/assets" element={<AdminAssets />} />
          <Route path="/admin/assets/new" element={<CreateAsset />} />
          <Route path="/admin/assets/:id" element={<AssetDetails />} />
          <Route path="/admin/assets/:id/edit" element={<EditAsset />} />
          <Route path="/admin/assets/:id/assign" element={<AssignAsset />} />
          <Route
            path="/admin/assets/:id/retrieve"
            element={<RetrieveAsset />}
          />
          <Route
            path="/admin/leave-management"
            element={<AdminLeaveManagement />}
          />
          <Route
            path="/admin/leave-management/:id"
            element={<LeaveRequestDetails />}
          />

          <Route
            path="/dashboard"
            element={<Navigate to="/admin/dashboard" replace />}
          />
        </Route>

        {/* Protected Employee routes */}
        <Route element={<ProtectedRoute allowedRoles={["EMPLOYEE"]} />}>
          <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
          <Route path="/employee/notifications" element={<Notifications />} />
          <Route path="/employee/profile" element={<Profile />} />
          <Route path="/employee/attendance" element={<EmployeeAttendance />} />
          <Route path="/employee/assets" element={<EmployeeAssets />} />
          <Route
            path="/employee/assets/:id/feedback"
            element={<EmployeeAssetFeedback />}
          />
          <Route
            path="/employee/leave-management"
            element={<EmployeeLeave />}
          />
          <Route
            path="/employee/leave-management/new"
            element={<SubmitLeaveRequest />}
          />
          <Route
            path="/employee/leave-management/:id"
            element={<EmployeeLeaveDetails />}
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
