import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ChevronDown, LoaderCircle, Plane, RotateCw } from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import EmployeeLeaveTable from "../components/leave/EmployeeLeaveTable";
import CancelLeaveModal from "../components/leave/CancelLeaveModal";
import { EMPLOYEE_NAV_ITEMS } from "../constants/employeeNav";
import { useAuth } from "../context/auth-context";
import {
  cancelLeaveRequest,
  getAvailableLeaveTypes,
  getMyLeaveRequests,
  getMyLeaveSummary,
} from "../services/leaveService";
import { getApiErrorMessage } from "../utils/apiError";

import entitlementIcon from "../assets/entitlement.png";
import usedDaysIcon from "../assets/used_days.png";
import remainingIcon from "../assets/remaining.png";

const PAGE_SIZE = 5;

function parseSummaryTotals(summary) {
  if (!summary) {
    return { totalEntitlement: 0, usedDays: 0, remainingDays: 0 };
  }

  if (
    summary.totalEntitlement !== undefined ||
    summary.entitlement !== undefined ||
    summary.totalDays !== undefined
  ) {
    const total = Number(
      summary.totalEntitlement ?? summary.entitlement ?? summary.totalDays ?? 0,
    );
    const used = Number(summary.usedDays ?? summary.used ?? 0);
    const remaining = Number(
      summary.remainingDays ??
        summary.remaining ??
        summary.availableDays ??
        Math.max(0, total - used),
    );
    return { totalEntitlement: total, usedDays: used, remainingDays: remaining };
  }

  const balances = Array.isArray(summary)
    ? summary
    : summary.balances ?? summary.leaveBalances ?? [];

  if (Array.isArray(balances) && balances.length > 0) {
    return balances.reduce(
      (acc, item) => {
        const total = Number(
          item.totalEntitlement ?? item.entitlement ?? item.allocatedDays ?? 0,
        );
        const used = Number(item.usedDays ?? item.used ?? 0);
        const remaining = Number(
          item.remainingDays ??
            item.remaining ??
            Math.max(0, total - used),
        );
        return {
          totalEntitlement: acc.totalEntitlement + total,
          usedDays: acc.usedDays + used,
          remainingDays: acc.remainingDays + remaining,
        };
      },
      { totalEntitlement: 0, usedDays: 0, remainingDays: 0 },
    );
  }

  return { totalEntitlement: 0, usedDays: 0, remainingDays: 0 };
}

function EmployeeLeave() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [requests, setRequests] = useState([]);
  const [summary, setSummary] = useState(null);
  const [availableTypes, setAvailableTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [requestToCancel, setRequestToCancel] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([
      getMyLeaveRequests(),
      getMyLeaveSummary(),
      getAvailableLeaveTypes(),
    ])
      .then(([reqResult, summaryResult, typesResult]) => {
        if (!isMounted) return;

        if (reqResult.status === "fulfilled") {
          setRequests(Array.isArray(reqResult.value) ? reqResult.value : []);
          setError("");
        } else {
          setError(
            getApiErrorMessage(reqResult.reason, "Unable to load leave requests."),
          );
        }

        if (summaryResult.status === "fulfilled") {
          setSummary(summaryResult.value);
        }

        if (
          typesResult.status === "fulfilled" &&
          Array.isArray(typesResult.value)
        ) {
          setAvailableTypes(typesResult.value);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const { totalEntitlement, usedDays, remainingDays } = useMemo(
    () => parseSummaryTotals(summary),
    [summary],
  );

  const leaveTypeOptions = useMemo(() => {
    const fromTypes = availableTypes.map((t) => t?.name).filter(Boolean);
    const fromRequests = requests
      .map(
        (item) =>
          item.leaveType?.name || item.leaveTypeName || item.leaveType || "",
      )
      .filter(Boolean);
    return [...new Set([...fromTypes, ...fromRequests])];
  }, [availableTypes, requests]);

  const filteredRequests = useMemo(() => {
    const filtered = requests.filter((req) => {
      const reqStatus = String(req.status || "").toUpperCase();
      if (statusFilter === "CANCELLED") {
        if (reqStatus !== "CANCELLED" && reqStatus !== "CANCELED") {
          return false;
        }
      } else if (statusFilter && reqStatus !== statusFilter) {
        return false;
      }

      const typeName =
        req.leaveType?.name || req.leaveTypeName || req.leaveType || "";
      if (leaveTypeFilter && typeName !== leaveTypeFilter) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const tsA = new Date(a.createdAt || a.startDate || 0).getTime() || 0;
      const tsB = new Date(b.createdAt || b.startDate || 0).getTime() || 0;
      return tsB - tsA;
    });
  }, [requests, statusFilter, leaveTypeFilter]);

  const hasActiveFilters = Boolean(statusFilter || leaveTypeFilter);

  const handleClearFilters = () => {
    setStatusFilter("");
    setLeaveTypeFilter("");
    setCurrentPage(1);
  };

  const handleNewRequest = () => {
    navigate("/employee/leave-management/new");
  };

  const handleViewDetails = (request) => {
    navigate(`/employee/leave-management/${request.id}`, {
      state: { request },
    });
  };

  const handleCancelRequest = (request) => {
    setCancelError("");
    setRequestToCancel(request);
  };

  const handleConfirmCancel = async (request) => {
    if (!request || isCancelling) return;
    setCancelError("");
    setIsCancelling(true);

    try {
      await cancelLeaveRequest(request.id);
      setRequestToCancel(null);
      toast.success("Leave request cancelled successfully.");

      const [reqResult, summaryResult] = await Promise.allSettled([
        getMyLeaveRequests(),
        getMyLeaveSummary(),
      ]);

      if (
        reqResult.status === "fulfilled" &&
        Array.isArray(reqResult.value)
      ) {
        setRequests(reqResult.value);
      } else {
        setRequests((prev) =>
          prev.map((item) =>
            item.id === request.id ? { ...item, status: "CANCELLED" } : item,
          ),
        );
      }

      if (summaryResult.status === "fulfilled") {
        setSummary(summaryResult.value);
      }
    } catch (err) {
      setCancelError(
        getApiErrorMessage(err, "Unable to cancel leave request."),
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const statCards = [
    {
      id: "entitlement",
      label: "Total Entitlement",
      value: totalEntitlement,
      iconSrc: entitlementIcon,
      iconAlt: "Total entitlement icon",
    },
    {
      id: "used",
      label: "Used Days",
      value: usedDays,
      iconSrc: usedDaysIcon,
      iconAlt: "Used days icon",
    },
    {
      id: "remaining",
      label: "Remaining",
      value: remainingDays,
      iconSrc: remainingIcon,
      iconAlt: "Remaining days icon",
    },
  ];

  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC] overflow-x-hidden">
      <Sidebar
        portalLabel="Employee Portal"
        navItems={EMPLOYEE_NAV_ITEMS}
        activeRoute="leave-management"
        onNavigate={(item) => navigate(item.path)}
        onLogout={handleLogout}
        user={user}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardHeader
          breadcrumbs={[{ label: "Employee" }, { label: "My Leave" }]}
          user={user}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="w-full">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                  My Leave
                </h1>
                <p className="mt-1 text-[13px] font-normal text-[#64748B]">
                  Submit leave requests and track your status.
                </p>
              </div>

              <button
                type="button"
                onClick={handleNewRequest}
                className="h-[40px] px-5 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-white text-[13px] font-medium self-start sm:self-auto cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/40"
              >
                New Leave Request
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-6 rounded-[8px] bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-700"
              >
                {error}
              </div>
            )}

            {isLoading ? (
              <div className="mt-6 bg-white border border-[#E2E8F0] rounded-[12px] py-24 flex flex-col items-center justify-center text-[#64748B]">
                <LoaderCircle className="w-6 h-6 animate-spin mb-2 text-[#1E3247]" />
                <p className="text-[13px]">Loading your leave data...</p>
              </div>
            ) : (
              <>
                <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                  {statCards.map(({ id, label, value, iconSrc, iconAlt }) => (
                    <div
                      key={id}
                      className={`bg-white border border-[#E2E8F0] rounded-[12px] px-3.5 py-3.5 sm:px-6 sm:py-5 flex items-center gap-2.5 sm:gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
                        id === "entitlement" ? "col-span-2 md:col-span-1" : ""
                      }`}
                    >
                      <img
                        src={iconSrc}
                        alt={iconAlt}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-contain shrink-0 select-none"
                      />
                      <div className="min-w-0">
                        <p className="text-[18px] sm:text-[20px] font-bold text-[#0F172A] leading-tight">
                          {value}
                        </p>
                        <p className="text-[12px] font-normal text-[#475569] mt-0.5 leading-snug">
                          {label}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-7">
                  <h2 className="text-[20px] font-bold text-[#0F172A] leading-snug">
                    My Leave Requests
                  </h2>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <select
                        value={statusFilter}
                        onChange={(e) => {
                          setStatusFilter(e.target.value);
                          setCurrentPage(1);
                        }}
                        aria-label="Filter by leave status"
                        className="h-[40px] min-w-[165px] bg-white border border-[#E2E8F0] rounded-[8px] pl-3.5 pr-9 text-[13px] font-medium text-[#0F172A] appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E3247]/20 focus:border-[#1E3247]"
                      >
                        <option value="">All Status</option>
                        <option value="PENDING">Pending</option>
                        <option value="APPROVED">Approved</option>
                        <option value="DECLINED">Declined</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                      <ChevronDown
                        className="w-4 h-4 text-[#0F172A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>

                    <div className="relative">
                      <select
                        value={leaveTypeFilter}
                        onChange={(e) => {
                          setLeaveTypeFilter(e.target.value);
                          setCurrentPage(1);
                        }}
                        aria-label="Filter by leave type"
                        className="h-[40px] min-w-[170px] bg-white border border-[#E2E8F0] rounded-[8px] pl-3.5 pr-9 text-[13px] font-medium text-[#0F172A] appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E3247]/20 focus:border-[#1E3247]"
                      >
                        <option value="">All Leave Types</option>
                        {leaveTypeOptions.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="w-4 h-4 text-[#0F172A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="h-[40px] px-2.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1E3247] hover:text-[#0F172A] rounded-[8px] hover:bg-[#E2E8F0]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30 cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Clear Filters</span>
                    </button>
                  </div>

                  <div className="mt-5">
                    {filteredRequests.length === 0 ? (
                      <div className="bg-white border border-[#E2E8F0] rounded-[12px] px-6 py-20 sm:py-24 flex flex-col items-center justify-center text-center min-h-[340px]">
                        <div className="w-12 h-12 rounded-full bg-[#DCE1E7] text-[#1E3247] flex items-center justify-center">
                          <Plane
                            className="w-5 h-5"
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        </div>

                        <h3 className="mt-4 text-[18px] font-bold text-[#0F172A] leading-snug">
                          {hasActiveFilters || requests.length > 0
                            ? "No matching leave requests found"
                            : "No leave requests yet."}
                        </h3>

                        <p className="mt-1.5 text-[13px] leading-[1.55] text-[#64748B] max-w-[360px]">
                          {hasActiveFilters || requests.length > 0
                            ? "Try adjusting your status or leave type filter."
                            : "Your leave requests list is currently empty. You can add a new leave request."}
                        </p>

                        {hasActiveFilters ? (
                          <button
                            type="button"
                            onClick={handleClearFilters}
                            className="mt-5 h-[40px] px-5 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#1E3247] cursor-pointer"
                          >
                            Clear Filters
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleNewRequest}
                            className="mt-5 h-[40px] px-5 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-white text-[13px] font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/40"
                          >
                            Add New Leave Request
                          </button>
                        )}
                      </div>
                    ) : (
                      <EmployeeLeaveTable
                        requests={filteredRequests}
                        totalItems={filteredRequests.length}
                        currentPage={currentPage}
                        pageSize={PAGE_SIZE}
                        onPageChange={setCurrentPage}
                        onViewDetails={handleViewDetails}
                        onCancelRequest={handleCancelRequest}
                      />
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      <CancelLeaveModal
        isOpen={Boolean(requestToCancel)}
        request={requestToCancel}
        isSubmitting={isCancelling}
        error={cancelError}
        onClose={() => {
          if (!isCancelling) {
            setCancelError("");
            setRequestToCancel(null);
          }
        }}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}

export default EmployeeLeave;