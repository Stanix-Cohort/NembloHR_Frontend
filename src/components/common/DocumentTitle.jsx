import { useEffect } from "react";
import { matchPath, useLocation } from "react-router-dom";

const ROUTE_TITLES = [
  { path: "/login", title: "Sign In" },
  { path: "/forgot-password", title: "Forgot Password" },
  { path: "/change-password", title: "Update Password" },
  { path: "/privacy-policy", title: "Privacy Policy" },
  { path: "/terms", title: "Terms of Use" },
  { path: "/unauthorized", title: "Unauthorized" },

  // Admin routes (specific static paths before dynamic :id)
  { path: "/admin/dashboard", title: "Admin Dashboard" },
  { path: "/admin/employees/new", title: "Create Employee" },
  { path: "/admin/employees/:id/edit", title: "Edit Employee" },
  { path: "/admin/employees", title: "Employee Directory" },
  { path: "/admin/attendance", title: "Attendance Overview" },
  { path: "/admin/assets/new", title: "Add New Asset" },
  { path: "/admin/assets/:id/edit", title: "Edit Asset Details" },
  { path: "/admin/assets/:id/assign", title: "Assign Asset" },
  { path: "/admin/assets/:id/retrieve", title: "Retrieve Asset" },
  { path: "/admin/assets/:id", title: "Asset Details" },
  { path: "/admin/assets", title: "Assets" },
  { path: "/admin/leave-management/:id", title: "Leave Request Details" },
  { path: "/admin/leave-management", title: "Leave Management" },
  { path: "/admin/notifications", title: "Notifications" },
  { path: "/admin/profile", title: "Profile" },

  // Employee routes
  { path: "/employee/dashboard", title: "Dashboard" },
  { path: "/employee/attendance", title: "My Attendance" },
  { path: "/employee/assets/:id/feedback", title: "Give Feedback" },
  { path: "/employee/assets", title: "My Assets" },
  { path: "/employee/leave-management/new", title: "Submit Leave Request" },
  { path: "/employee/leave-management/:id", title: "Leave Request Details" },
  { path: "/employee/leave-management", title: "My Leave" },
  { path: "/employee/notifications", title: "Notifications" },
  { path: "/employee/profile", title: "Profile" },
];

function DocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const match = ROUTE_TITLES.find(({ path }) =>
      matchPath({ path, end: true }, pathname),
    );

    document.title = match ? `${match.title} | Nemblo HR` : "Nemblo HR";

    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
}

export default DocumentTitle;