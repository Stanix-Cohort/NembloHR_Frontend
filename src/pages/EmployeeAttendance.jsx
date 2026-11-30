import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  AlertCircle,
  CalendarDays,
  LoaderCircle,
  LogIn,
  RotateCw,
  X,
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import { EMPLOYEE_NAV_ITEMS } from "../constants/employeeNav";
import { useAuth } from "../context/auth-context";
import {
  clockIn,
  clockOut,
  getMyAttendanceHistory,
  getTodayAttendance,
} from "../services/attendanceService";
import { getApiErrorMessage } from "../utils/apiError";
import presentTodayIcon from "../assets/icon-present-today.png";
import redClockIcon from "../assets/icon-red.svg";

const PAGE_SIZE = 7;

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

function formatLiveClock(date) {
  const hours24 = date.getHours();
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  const hours = String(hours12).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${hours}:${minutes}:${seconds} ${period}`;
}

function formatOrdinalDate(dateString) {
  if (!dateString) return "—";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "—";

  const day = parsed.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";

  const month = new Intl.DateTimeFormat("en-US", { month: "long" }).format(
    parsed,
  );
  const year = parsed.getFullYear();

  return `${day}${suffix} ${month} ${year}`;
}

function formatTime(dateString) {
  if (!dateString) return "";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(parsed);
}

function formatHoursWorked(record, clockInTs, clockOutTs) {
  if (!clockOutTs) return "In progress";

  if (typeof record?.hoursWorked === "string" && record.hoursWorked.trim()) {
    return record.hoursWorked;
  }

  const start = new Date(clockInTs);
  const end = new Date(clockOutTs);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "—";
  }

  const totalMinutes = Math.max(
    0,
    Math.round((end.getTime() - start.getTime()) / 60000),
  );
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes}min`;
  return `${hours}h ${minutes}min`;
}

function unwrapAttendanceRecord(payload) {
  if (!payload) return null;
  if (payload.attendance && typeof payload.attendance === "object") {
    return payload.attendance;
  }
  return payload;
}

function getClockInTimestamp(record) {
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

function getClockOutTimestamp(record) {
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

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, "...", totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [1, "...", totalPages - 2, totalPages - 1, totalPages];
  }

  return [1, "...", currentPage, "...", totalPages];
}

function AttendanceRowStatus({ isActive }) {
  if (isActive) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[12px] font-medium whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
        Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E2E8F0] text-[#475569] text-[12px] font-medium whitespace-nowrap">
      <span className="w-1.5 h-1.5 rounded-full bg-[#64748B]" />
      Complete
    </span>
  );
}

function EmployeeAttendance() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const [todayRecord, setTodayRecord] = useState(null);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isClockSubmitting, setIsClockSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Live current-time clock ticking every second
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([getTodayAttendance(), getMyAttendanceHistory()])
      .then(([todayResult, historyResult]) => {
        if (!isMounted) return;

        if (todayResult.status === "fulfilled") {
          setTodayRecord(unwrapAttendanceRecord(todayResult.value));
        }

        if (historyResult.status === "fulfilled") {
          setHistory(
            Array.isArray(historyResult.value) ? historyResult.value : [],
          );
          setError("");
        } else {
          setError(
            getApiErrorMessage(
              historyResult.reason,
              "Unable to load attendance history.",
            ),
          );
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const sortedHistory = useMemo(() => {
    return [...history].sort((a, b) => {
      const tsA =
        new Date(
          getClockInTimestamp(a) || a?.date || a?.createdAt || 0,
        ).getTime() || 0;
      const tsB =
        new Date(
          getClockInTimestamp(b) || b?.date || b?.createdAt || 0,
        ).getTime() || 0;
      return tsB - tsA;
    });
  }, [history]);

  const clockInTs = getClockInTimestamp(todayRecord);
  const clockOutTs = getClockOutTimestamp(todayRecord);

  const isClockedIn = Boolean(clockInTs && !clockOutTs);
  const isClockedOut = Boolean(clockInTs && clockOutTs);

  const totalItems = sortedHistory.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(safePage * PAGE_SIZE, totalItems);
  const pages = buildPageNumbers(safePage, totalPages);

  const visibleHistory = sortedHistory.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);

    try {
      const [todayResult, historyResult] = await Promise.allSettled([
        getTodayAttendance(),
        getMyAttendanceHistory(),
      ]);

      if (todayResult.status === "fulfilled") {
        setTodayRecord(unwrapAttendanceRecord(todayResult.value));
      }

      if (historyResult.status === "fulfilled") {
        setHistory(
          Array.isArray(historyResult.value) ? historyResult.value : [],
        );
        setError("");
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleClockAction = async () => {
    if (isClockSubmitting || isClockedOut) return;

    setIsClockSubmitting(true);
    try {
      const response = isClockedIn ? await clockOut() : await clockIn();
      const updated = unwrapAttendanceRecord(response);
      setTodayRecord(updated);

      toast.success(
        isClockedIn ? "Clocked out successfully." : "Clocked in successfully.",
      );

      getMyAttendanceHistory()
        .then((records) => {
          if (Array.isArray(records)) {
            setHistory(records);
            setCurrentPage(1);
          }
        })
        .catch(() => {
          // Keep current list if background refresh fails
        });
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Unable to update attendance. Please try again."),
      );
    } finally {
      setIsClockSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const liveClockText = formatLiveClock(now);
  const headerDateText = formatHeaderDate(now);

  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC] overflow-x-hidden">
      <Sidebar
        portalLabel="Employee Portal"
        navItems={EMPLOYEE_NAV_ITEMS}
        activeRoute="attendance"
        onNavigate={(item) => navigate(item.path)}
        onLogout={handleLogout}
        user={user}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardHeader
          breadcrumbs={[{ label: "Employee" }, { label: "Attendance" }]}
          user={user}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="w-full">
            {/* Title & Top-Right Date Pill */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                  My Attendance
                </h1>
                <p className="mt-1 text-[13px] font-normal text-[#64748B]">
                  Manage your daily attendance and view your attendance history
                </p>
              </div>

              <div className="inline-flex items-center gap-2.5 h-[40px] px-4 rounded-[8px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#0F172A] self-start sm:self-auto shrink-0">
                <CalendarDays
                  className="w-4 h-4 text-[#0F172A]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{headerDateText}</span>
              </div>
            </div>

            {isLoading ? (
              <div className="mt-6 bg-white border border-[#E2E8F0] rounded-[12px] py-24 flex flex-col items-center justify-center text-[#64748B]">
                <LoaderCircle className="w-6 h-6 animate-spin mb-2 text-[#1E3247]" />
                <p className="text-[13px]">Loading your attendance...</p>
              </div>
            ) : (
              <>
                {/* Clock In / Clock Out Status Card */}
                <section
                  aria-label="Current Attendance Status"
                  className={`mt-6 rounded-[12px] border p-6 sm:px-8 sm:py-9 min-h-[156px] flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                    isClockedIn
                      ? "border-[#86EFAC] bg-gradient-to-r from-[#DCFCE7] via-[#ECFDF5] to-[#F7FEF9]"
                      : isClockedOut
                        ? "border-[#E2E8F0] bg-[#F8FAFC]"
                        : "border-[#FCA5A5] bg-gradient-to-r from-[#FEE2E2] via-[#FEF2F2] to-[#FFF5F5]"
                  }`}
                >
                  <div className="flex items-center gap-5 min-w-0">
                    <img
                      src={
                        isClockedIn || isClockedOut
                          ? presentTodayIcon
                          : redClockIcon
                      }
                      alt="Attendance status icon"
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-contain shrink-0 select-none"
                    />

                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[#0F172A]">
                        Current Status
                      </p>
                      <h2 className="mt-1 text-[24px] sm:text-[30px] font-bold text-[#0F172A] leading-tight">
                        {isClockedIn
                          ? "You’re clocked in"
                          : isClockedOut
                            ? "You’re clocked out"
                            : "Not clocked in"}
                      </h2>
                      <p className="mt-1 text-[13px] text-[#475569]">
                        {isClockedIn
                          ? `Your current session started ${formatTime(clockInTs)}.`
                          : isClockedOut
                            ? `Your workday ended at ${formatTime(clockOutTs)}.`
                            : "Clock in to start your workday."}
                      </p>
                    </div>
                  </div>

                  {/* Live Current Time + Action Button */}
                  <div className="flex items-center justify-between md:justify-end gap-5 sm:gap-7 shrink-0">
                    <p
                      aria-label="Current time"
                      className="text-[22px] sm:text-[26px] font-bold text-[#0F172A] tabular-nums tracking-tight whitespace-nowrap"
                    >
                      {liveClockText}
                    </p>

                    <span
                      aria-hidden="true"
                      className="hidden sm:block w-[1px] h-14 bg-[#94A3B8]/60"
                    />

                    {isClockedIn ? (
                      <button
                        type="button"
                        disabled={isClockSubmitting}
                        onClick={handleClockAction}
                        className="h-[48px] px-7 rounded-[10px] bg-[#B91C1C] hover:bg-[#991B1B] active:bg-[#7F1D1D] text-white text-[15px] font-medium inline-flex items-center gap-2.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/40 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isClockSubmitting ? (
                          <LoaderCircle className="w-4 h-4 animate-spin" />
                        ) : (
                          <X className="w-4 h-4" strokeWidth={2.2} />
                        )}
                        <span>
                          {isClockSubmitting ? "Clocking Out..." : "Clock Out"}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isClockedOut || isClockSubmitting}
                        onClick={handleClockAction}
                        className={`h-[48px] px-7 rounded-[10px] text-white text-[15px] font-medium inline-flex items-center gap-2.5 cursor-pointer focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed ${
                          isClockedOut
                            ? "bg-[#1E3247]"
                            : "bg-[#16A34A] hover:bg-[#15803D] active:bg-[#166534] focus-visible:ring-2 focus-visible:ring-[#16A34A]/40"
                        }`}
                      >
                        {isClockSubmitting ? (
                          <LoaderCircle className="w-4 h-4 animate-spin" />
                        ) : (
                          <LogIn className="w-4 h-4" strokeWidth={1.8} />
                        )}
                        <span>
                          {isClockSubmitting
                            ? "Clocking In..."
                            : isClockedOut
                              ? "Completed Today"
                              : "Clock In"}
                        </span>
                      </button>
                    )}
                  </div>
                </section>

                {/* Clocked-In Info Banner */}
                {isClockedIn && (
                  <div
                    role="status"
                    className="mt-4 rounded-[8px] border border-[#F59E0B]/60 bg-[#FEF3C7]/70 px-4 py-3 flex items-center gap-3 text-[13px] text-[#78350F]"
                  >
                    <AlertCircle
                      className="w-4 h-4 text-[#D97706] shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>
                      You are already clocked in. Clock out before starting
                      another session
                    </span>
                  </div>
                )}

                {/* Attendance History Header Bar */}
                <div className="mt-5 bg-white border border-[#E2E8F0] rounded-[12px] px-5 py-4 sm:px-6 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#0F172A] leading-snug">
                      Attendance History
                    </h2>
                    <p className="mt-0.5 text-[12px] text-[#64748B]">
                      Your most recent attendance appears first
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    className="h-[38px] px-4 rounded-[8px] border border-[#1E3247] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#0F172A] inline-flex items-center gap-2 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30 disabled:opacity-60"
                  >
                    <RotateCw
                      className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
                      strokeWidth={1.75}
                    />
                    <span>Refresh</span>
                  </button>
                </div>

                {/* History Table / Empty / Error */}
                <div className="mt-5">
                  {error && (
                    <div
                      role="alert"
                      className="mb-4 rounded-[8px] bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  {totalItems === 0 ? (
                    <div className="bg-white border border-[#E2E8F0] rounded-[12px] py-16 px-6 text-center">
                      <p className="text-[16px] font-semibold text-[#0F172A]">
                        No attendance records yet
                      </p>
                      <p className="mt-1 text-[13px] text-[#64748B]">
                        Your daily clock-in and clock-out logs will appear here.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Mobile Stacked Cards */}
                      <div className="md:hidden bg-white border border-[#E2E8F0] rounded-[12px] divide-y divide-[#E2E8F0] overflow-hidden">
                        {visibleHistory.map((record, index) => {
                          const recClockIn = getClockInTimestamp(record);
                          const recClockOut = getClockOutTimestamp(record);
                          const dateLabel = formatOrdinalDate(
                            record.date || recClockIn || record.createdAt,
                          );
                          const isActive = Boolean(recClockIn && !recClockOut);

                          return (
                            <div
                              key={record.id || index}
                              className="p-4 bg-white space-y-3"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <p className="text-[14px] font-bold text-[#0F172A]">
                                  {dateLabel}
                                </p>
                                <AttendanceRowStatus isActive={isActive} />
                              </div>

                              <div className="grid grid-cols-3 gap-3 text-[12px]">
                                <div>
                                  <p className="text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
                                    Clock in
                                  </p>
                                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                                    {formatTime(recClockIn) || "—"}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
                                    Clock out
                                  </p>
                                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                                    {recClockOut
                                      ? formatTime(recClockOut)
                                      : "..."}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
                                    Hours
                                  </p>
                                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                                    {formatHoursWorked(
                                      record,
                                      recClockIn,
                                      recClockOut,
                                    )}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Desktop Table */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full border-collapse min-w-[700px]">
                          <thead>
                            <tr className="text-left text-[13px] font-semibold text-[#1E293B]">
                              <th className="py-3.5 px-4">Date</th>
                              <th className="py-3.5 px-4">Clock in</th>
                              <th className="py-3.5 px-4">Clock out</th>
                              <th className="py-3.5 px-4">Hours worked</th>
                              <th className="py-3.5 px-4 text-right">Status</th>
                            </tr>
                          </thead>

                          <tbody>
                            {visibleHistory.map((record, index) => {
                              const recClockIn = getClockInTimestamp(record);
                              const recClockOut = getClockOutTimestamp(record);
                              const dateLabel = formatOrdinalDate(
                                record.date || recClockIn || record.createdAt,
                              );
                              const isActive = Boolean(
                                recClockIn && !recClockOut,
                              );

                              return (
                                <tr
                                  key={record.id || index}
                                  className={
                                    index % 2 === 0
                                      ? "bg-white"
                                      : "bg-[#F8FAFC]"
                                  }
                                >
                                  <td className="py-3.5 px-4 text-[13px] font-medium text-[#0F172A] whitespace-nowrap">
                                    {dateLabel}
                                  </td>

                                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                                    {formatTime(recClockIn) || "—"}
                                  </td>

                                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                                    {recClockOut
                                      ? formatTime(recClockOut)
                                      : "..."}
                                  </td>

                                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                                    {formatHoursWorked(
                                      record,
                                      recClockIn,
                                      recClockOut,
                                    )}
                                  </td>

                                  <td className="py-3.5 px-4 text-right">
                                    <AttendanceRowStatus isActive={isActive} />
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Pagination Footer */}
                      <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <p className="text-[13px] text-[#64748B]">
                          Showing {startItem}-{endItem} of {totalItems} records
                        </p>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setCurrentPage(safePage - 1)}
                            className="px-2 py-1 text-[13px] text-[#334155] hover:text-[#0F172A] disabled:text-[#CBD5E1] disabled:cursor-not-allowed cursor-pointer"
                          >
                            Previous
                          </button>

                          {pages.map((page, index) =>
                            page === "..." ? (
                              <span
                                key={`ellipsis-${index}`}
                                className="w-8 h-8 flex items-center justify-center text-[13px] text-[#64748B]"
                              >
                                ...
                              </span>
                            ) : (
                              <button
                                key={page}
                                type="button"
                                onClick={() => setCurrentPage(page)}
                                className={`w-8 h-8 rounded-[6px] text-[13px] font-medium flex items-center justify-center cursor-pointer ${
                                  page === safePage
                                    ? "bg-[#1E3247] text-white"
                                    : "border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155]"
                                }`}
                              >
                                {page}
                              </button>
                            ),
                          )}

                          <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setCurrentPage(safePage + 1)}
                            className="px-2 py-1 text-[13px] text-[#334155] hover:text-[#0F172A] disabled:text-[#CBD5E1] disabled:cursor-not-allowed cursor-pointer"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default EmployeeAttendance;