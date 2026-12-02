import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, CalendarDays, Plane } from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import { useAuth } from "../context/auth-context";
import { getEmployees } from "../services/employeeService";
import { getAssets } from "../services/assetService";
import { getAttendanceLogs } from "../services/attendanceService";
import { getAllLeaveRequests } from "../services/leaveService";

import totalEmployeesIcon from "../assets/icon-total-employees.png";
import presentTodayIcon from "../assets/icon-present-today.png";
import pendingLeaveIcon from "../assets/icon-pending-leave.png";
import assignedAssetsIcon from "../assets/icon-dashboard-assigned-assets.png";

function formatHeaderDate(date = new Date()) {
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
  }).format(date);
  const day = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
  }).format(date);
  const month = new Intl.DateTimeFormat("en-US", {
    month: "short",
  }).format(date);
  const year = date.getFullYear();

  return `${weekday}, ${day} ${month} ${year}`;
}

function getLocalIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isSameLocalDay(dateString, todayIso) {
  if (!dateString) return false;
  if (String(dateString).startsWith(todayIso)) return true;
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return false;
  return getLocalIsoDate(parsed) === todayIso;
}

function formatTime(dateString) {
  if (!dateString) return "";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function formatShortLeaveDate(dateString) {
  if (!dateString) return "—";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "—";

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(
    parsed,
  );
  return `${day} ${month}`;
}

function getCheckInTimestamp(record) {
  return (
    record?.checkInAt ||
    record?.clockInAt ||
    record?.clockIn ||
    record?.clockInTime ||
    record?.checkIn ||
    record?.checkInTime ||
    null
  );
}

function getCheckOutTimestamp(record) {
  return (
    record?.checkOutAt ||
    record?.clockOutAt ||
    record?.clockOut ||
    record?.clockOutTime ||
    record?.checkOut ||
    record?.checkOutTime ||
    null
  );
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getFirstName(user) {
  const raw = user?.fullName || user?.username || "Admin";
  const first = raw.trim().split(/[\s@]+/)[0];
  if (!first) return "Admin";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function StatCardSkeleton() {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(15,23,42,0.03)] animate-pulse">
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-full bg-[#E2E8F0] shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="h-3 w-24 rounded bg-[#E2E8F0]" />
          <div className="mt-2 h-6 w-12 rounded bg-[#E2E8F0]" />
        </div>
      </div>
      <div className="mt-5 h-3 w-24 rounded bg-[#F1F5F9]" />
    </div>
  );
}

function ListRowSkeleton() {
  return (
    <div className="px-6 py-3.5 flex items-center justify-between gap-3 animate-pulse">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="w-9 h-9 rounded-full bg-[#E2E8F0] shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="h-3.5 w-36 max-w-full rounded bg-[#E2E8F0]" />
          <div className="mt-1.5 h-2.5 w-28 max-w-full rounded bg-[#F1F5F9]" />
        </div>
      </div>
      <div className="h-5 w-16 rounded-full bg-[#E2E8F0] shrink-0" />
    </div>
  );
}

function AdminOverview() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [presentToday, setPresentToday] = useState(0);
  const [pendingLeaveCount, setPendingLeaveCount] = useState(0);
  const [assignedAssets, setAssignedAssets] = useState(0);
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [pendingLeaveRequests, setPendingLeaveRequests] = useState([]);

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([
      getEmployees({ page: 1, limit: 100 }),
      getAssets(),
      getAttendanceLogs(),
      getAllLeaveRequests(),
    ])
      .then(([empResult, assetResult, attendanceResult, leaveResult]) => {
        if (!isMounted) return;

        if (empResult.status === "fulfilled" && empResult.value) {
          const data = empResult.value;
          const list = Array.isArray(data)
            ? data
            : data?.employees ?? data?.items ?? data?.records ?? [];
          const total =
            data?.summary?.total ??
            data?.counts?.total ??
            data?.total ??
            data?.pagination?.total ??
            list.length;
          setTotalEmployees(total);
        }

        if (
          assetResult.status === "fulfilled" &&
          Array.isArray(assetResult.value)
        ) {
          const assignedCount = assetResult.value.filter(
            (asset) => String(asset?.status || "").toUpperCase() === "ASSIGNED",
          ).length;
          setAssignedAssets(assignedCount);
        }

        if (
          attendanceResult.status === "fulfilled" &&
          Array.isArray(attendanceResult.value)
        ) {
          const list = attendanceResult.value;
          const todayIso = getLocalIsoDate();

          const todayCount = list.filter((rec) => {
            const ts = rec.date || getCheckInTimestamp(rec) || rec.createdAt;
            return isSameLocalDay(ts, todayIso);
          }).length;

          const sorted = [...list]
            .sort((a, b) => {
              const tsA =
                new Date(
                  getCheckInTimestamp(a) || a.date || a.createdAt || 0,
                ).getTime() || 0;
              const tsB =
                new Date(
                  getCheckInTimestamp(b) || b.date || b.createdAt || 0,
                ).getTime() || 0;
              return tsB - tsA;
            })
            .slice(0, 5);

          setPresentToday(todayCount);
          setRecentAttendance(sorted);
        }

        if (
          leaveResult.status === "fulfilled" &&
          Array.isArray(leaveResult.value)
        ) {
          const pending = leaveResult.value.filter(
            (req) => String(req?.status || "").toUpperCase() === "PENDING",
          );

          const sortedPending = [...pending]
            .sort((a, b) => {
              const tsA =
                new Date(a.createdAt || a.startDate || 0).getTime() || 0;
              const tsB =
                new Date(b.createdAt || b.startDate || 0).getTime() || 0;
              return tsB - tsA;
            })
            .slice(0, 5);

          setPendingLeaveCount(pending.length);
          setPendingLeaveRequests(sortedPending);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const handleSidebarNavigate = (item) => {
    if (
      item.id === "dashboard" ||
      item.id === "employees" ||
      item.id === "attendance" ||
      item.id === "assets" ||
      item.id === "leave-management"
    ) {
      navigate(item.path);
    }
  };

  const statCards = [
    {
      id: "total-employees",
      label: "Total Employees",
      value: totalEmployees,
      iconSrc: totalEmployeesIcon,
      iconAlt: "Total employees icon",
      actionLabel: "View Employees",
      onAction: () => navigate("/admin/employees"),
    },
    {
      id: "present-today",
      label: "Present Today",
      value: presentToday,
      iconSrc: presentTodayIcon,
      iconAlt: "Present today icon",
      actionLabel: "View Attendance",
      onAction: () => navigate("/admin/attendance"),
    },
    {
      id: "pending-leave",
      label: "Pending Leave Request",
      value: pendingLeaveCount,
      iconSrc: pendingLeaveIcon,
      iconAlt: "Pending leave request icon",
      actionLabel: "Review Requests",
      onAction: () => navigate("/admin/leave-management"),
    },
    {
      id: "assigned-assets",
      label: "Assigned Assets",
      value: assignedAssets,
      iconSrc: assignedAssetsIcon,
      iconAlt: "Assigned assets icon",
      actionLabel: "Manage Assets",
      onAction: () => navigate("/admin/assets"),
    },
  ];

  const firstName = getFirstName(user);
  const formattedToday = formatHeaderDate();

  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC] overflow-x-hidden">
      <Sidebar
        activeRoute="dashboard"
        onNavigate={handleSidebarNavigate}
        onLogout={handleLogout}
        user={user}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardHeader
          breadcrumbs={[]}
          user={user}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="w-full">
            {/* Greeting & Date Pill */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                  Welcome Back, {firstName}!
                </h1>
                <p className="mt-1 text-[13px] font-normal text-[#64748B]">
                  Here’s an overview of your organization’s workforce and HR
                  activities.
                </p>
              </div>

              <div className="inline-flex items-center gap-2.5 h-[40px] px-4 rounded-[8px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#0F172A] self-start sm:self-auto shrink-0">
                <CalendarDays
                  className="w-4 h-4 text-[#0F172A]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{formattedToday}</span>
              </div>
            </div>

            {/* 4 Overview Stat Cards */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {isLoading
                ? Array.from({ length: 4 }, (_, index) => (
                    <StatCardSkeleton key={index} />
                  ))
                : statCards.map(
                    ({
                      id,
                      label,
                      value,
                      iconSrc,
                      iconAlt,
                      actionLabel,
                      onAction,
                    }) => (
                      <div
                        key={id}
                        className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                      >
                        <div className="flex items-center gap-3.5">
                          <img
                            src={iconSrc}
                            alt={iconAlt}
                            className="w-11 h-11 rounded-full object-contain shrink-0 select-none"
                          />

                          <div className="min-w-0">
                            <p className="text-[12px] font-medium text-[#475569] truncate">
                              {label}
                            </p>
                            <p className="text-[22px] font-bold text-[#0F172A] leading-tight mt-0.5">
                              {value}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 pt-1">
                          <button
                            type="button"
                            onClick={onAction || undefined}
                            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0F766E] hover:text-[#115E59] cursor-pointer focus:outline-none focus-visible:underline"
                          >
                            <span>{actionLabel}</span>
                            <ArrowRight
                              className="w-3.5 h-3.5"
                              strokeWidth={2}
                            />
                          </button>
                        </div>
                      </div>
                    ),
                  )}
            </div>

            {/* Bottom 2-Column Panels */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Recent Attendance Records */}
              <section
                aria-label="Recent Attendance Records"
                className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-[12px] flex flex-col"
              >
                <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-[16px] font-bold text-[#0F172A] leading-snug">
                      Recent Attendance Records
                    </h2>
                    <p className="mt-1 text-[12px] text-[#64748B]">
                      Employee &bull; Clock In &bull; Clock Out &bull; Status
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/admin/attendance")}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0F766E] hover:text-[#115E59] shrink-0 cursor-pointer focus:outline-none focus-visible:underline"
                  >
                    <span>View All</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>

                {isLoading ? (
                  <div
                    aria-label="Loading recent attendance records"
                    className="divide-y divide-[#E2E8F0]"
                  >
                    {Array.from({ length: 4 }, (_, index) => (
                      <ListRowSkeleton key={index} />
                    ))}
                  </div>
                ) : recentAttendance.length > 0 ? (
                  <div className="divide-y divide-[#E2E8F0]">
                    {recentAttendance.map((record, index) => {
                      const empName =
                        record.employee?.fullName ||
                        record.employeeName ||
                        record.user?.fullName ||
                        "—";
                      const clockInTs = getCheckInTimestamp(record);
                      const clockOutTs = getCheckOutTimestamp(record);
                      const isMissingClockOut = Boolean(
                        clockInTs && !clockOutTs,
                      );

                      return (
                        <div
                          key={record.id || index}
                          className={`px-6 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${
                            isMissingClockOut ? "bg-[#FFFBEB]" : ""
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-[#DCE1E7] text-[#334155] text-[12px] font-semibold flex items-center justify-center shrink-0">
                              {getInitials(empName)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium text-[#0F172A] truncate">
                                {empName}
                              </p>
                              <p className="text-[11px] text-[#64748B] mt-0.5">
                                In: {formatTime(clockInTs) || "—"} &bull; Out:{" "}
                                {clockOutTs ? formatTime(clockOutTs) : "...."}
                              </p>
                            </div>
                          </div>

                          {isMissingClockOut ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[11px] font-medium whitespace-nowrap shrink-0">
                              <AlertCircle className="w-3 h-3" strokeWidth={2} />
                              Missing clock out
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-medium whitespace-nowrap shrink-0">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                              Present
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex-1 px-6 py-16 flex flex-col items-center justify-center text-center min-h-[280px]">
                    <div className="w-12 h-12 rounded-full bg-[#DCE1E7] flex items-center justify-center text-[#1E3247]">
                      <CalendarDays
                        className="w-5 h-5"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-3.5 text-[14px] font-medium text-[#475569] leading-snug max-w-[200px]">
                      No attendance records available yet.
                    </p>
                  </div>
                )}
              </section>

              {/* Pending Leave Requests */}
              <section
                aria-label="Pending Leave Requests"
                className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-[12px] flex flex-col"
              >
                <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-[16px] font-bold text-[#0F172A] leading-snug">
                      Pending Leave Requests
                    </h2>
                    <p className="mt-1 text-[12px] text-[#64748B]">
                      Requests waiting for admin review
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/admin/leave-management")}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0F766E] hover:text-[#115E59] shrink-0 cursor-pointer focus:outline-none focus-visible:underline"
                  >
                    <span>View All</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>

                {isLoading ? (
                  <div
                    aria-label="Loading pending leave requests"
                    className="divide-y divide-[#E2E8F0]"
                  >
                    {Array.from({ length: 4 }, (_, index) => (
                      <ListRowSkeleton key={index} />
                    ))}
                  </div>
                ) : pendingLeaveRequests.length > 0 ? (
                  <div className="divide-y divide-[#E2E8F0]">
                    {pendingLeaveRequests.map((req, index) => {
                      const empName =
                        req.employee?.fullName ||
                        req.employeeName ||
                        req.user?.fullName ||
                        "—";
                      const leaveType =
                        req.leaveType?.name ||
                        req.leaveTypeName ||
                        req.leaveType ||
                        "Leave";

                      return (
                        <button
                          key={req.id || index}
                          type="button"
                          onClick={() =>
                            navigate(`/admin/leave-management/${req.id}`, {
                              state: { request: req },
                            })
                          }
                          className="w-full px-6 py-3.5 text-left hover:bg-[#F8FAFC] flex items-center justify-between gap-3 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-[#DCE1E7] text-[#334155] text-[12px] font-semibold flex items-center justify-center shrink-0">
                              {getInitials(empName)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium text-[#0F172A] truncate">
                                {empName}
                              </p>
                              <p className="text-[11px] text-[#64748B] mt-0.5 truncate">
                                {leaveType} &bull;{" "}
                                {formatShortLeaveDate(req.startDate)} –{" "}
                                {formatShortLeaveDate(req.endDate)}
                              </p>
                            </div>
                          </div>

                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FEF3C7] text-[#B45309] text-[11px] font-medium whitespace-nowrap shrink-0">
                            Pending
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex-1 px-6 py-16 flex flex-col items-center justify-center text-center min-h-[280px]">
                    <div className="w-12 h-12 rounded-full bg-[#DCE1E7] flex items-center justify-center text-[#1E3247]">
                      <Plane
                        className="w-5 h-5"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-3.5 text-[14px] font-medium text-[#475569] leading-snug max-w-[210px]">
                      There are no pending leave requests.
                    </p>
                  </div>
                )}
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminOverview;