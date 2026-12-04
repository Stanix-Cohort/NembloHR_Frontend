import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  CheckCircle2,
  ChevronLeft,
  Info,
  LoaderCircle,
  XCircle,
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import { EMPLOYEE_NAV_ITEMS } from "../constants/employeeNav";
import { useAuth } from "../context/auth-context";
import { getMyLeaveById } from "../services/leaveService";
import { getApiErrorMessage } from "../utils/apiError";

function formatDayMonthYear(dateString) {
  if (!dateString) return "—";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "—";

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(
    parsed,
  );
  const year = parsed.getFullYear();

  return `${day} ${month} ${year}`;
}

function formatDateTime(dateString) {
  if (!dateString) return "—";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "—";

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(
    parsed,
  );
  const year = parsed.getFullYear();
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(parsed)
    .replace(/\s+/g, "");

  return `${day} ${month} ${year}, ${time}`;
}

function StatusPill({ status }) {
  const normalized = String(status || "PENDING").toUpperCase();

  if (normalized === "APPROVED") {
    return (
      <span className="inline-flex items-center justify-center min-w-[82px] px-3.5 py-1 rounded-[6px] bg-[#DCFCE7] text-[#15803D] text-[12px] font-medium whitespace-nowrap">
        Approved
      </span>
    );
  }

  if (normalized === "DECLINED" || normalized === "REJECTED") {
    return (
      <span className="inline-flex items-center justify-center min-w-[82px] px-3.5 py-1 rounded-[6px] bg-[#FEE2E2] text-[#B91C1C] text-[12px] font-medium whitespace-nowrap">
        Declined
      </span>
    );
  }

  if (normalized === "CANCELLED" || normalized === "CANCELED") {
    return (
      <span className="inline-flex items-center justify-center min-w-[82px] px-3.5 py-1 rounded-[6px] bg-[#E2E8F0] text-[#475569] text-[12px] font-medium whitespace-nowrap">
        Cancelled
      </span>
    );
  }

  return (
    <span className="inline-flex items-center justify-center min-w-[82px] px-3.5 py-1 rounded-[6px] bg-[#FEF3C7] text-[#B45309] text-[12px] font-medium whitespace-nowrap">
      Pending
    </span>
  );
}

function EmployeeLeaveDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [request, setRequest] = useState(() => location.state?.request || null);
  const [isLoading, setIsLoading] = useState(
    () => !location.state?.request && Boolean(id),
  );
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    getMyLeaveById(id)
      .then((record) => {
        if (!isMounted) return;
        const unwrapped = record?.leaveRequest ?? record?.request ?? record;
        if (unwrapped) {
          setRequest(unwrapped);
          setLoadError("");
        }
      })
      .catch((err) => {
        if (!isMounted || location.state?.request) return;
        setLoadError(
          getApiErrorMessage(err, "Unable to load leave request details."),
        );
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id, location.state]);

  const handleBack = () => {
    navigate("/employee/leave-management");
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const leaveType =
    request?.leaveType?.name ||
    request?.leaveTypeName ||
    request?.leaveType ||
    "—";
  const normalizedStatus = String(request?.status || "PENDING").toUpperCase();
  const approverName =
    request?.reviewedBy?.fullName ||
    request?.decidedBy?.fullName ||
    request?.approver?.fullName ||
    request?.approverName ||
    "";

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
          breadcrumbs={[
            { label: "Employee" },
            { label: "My Leave", onClick: handleBack },
            { label: "Leave Request Details" },
          ]}
          user={user}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="w-full">
            <div className="flex items-center justify-between gap-4">
              <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                Leave Request Details
              </h1>

              <button
                type="button"
                onClick={handleBack}
                className="h-[38px] px-4 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#1E293B] inline-flex items-center gap-1.5 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                <span>Back</span>
              </button>
            </div>

            <div className="mt-6">
              {isLoading ? (
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] py-20 flex flex-col items-center justify-center text-[#64748B]">
                  <LoaderCircle className="w-6 h-6 animate-spin mb-2" />
                  <p className="text-[13px]">Loading leave request details...</p>
                </div>
              ) : loadError || !request ? (
                <div
                  role="alert"
                  className="bg-white border border-red-200 rounded-[12px] p-6 text-[13px] text-red-700"
                >
                  {loadError || "Leave request not found."}
                </div>
              ) : (
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-6 sm:p-8">
                  <div className="max-w-[540px] flex items-center justify-between gap-4">
                    <h2 className="text-[18px] font-bold text-[#0F172A]">
                      Request Information
                    </h2>
                    <StatusPill status={request.status} />
                  </div>

                  <dl className="mt-5 max-w-[540px] space-y-3.5 text-[14px]">
                    <div className="grid grid-cols-2 gap-4">
                      <dt className="text-[#475569]">Leave Type</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {leaveType}
                      </dd>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <dt className="text-[#475569]">Start Date</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {formatDayMonthYear(request.startDate)}
                      </dd>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <dt className="text-[#475569]">End Date</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {formatDayMonthYear(request.endDate)}
                      </dd>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <dt className="text-[#475569]">Reason</dt>
                      <dd className="font-medium text-[#0F172A] break-words">
                        {request.reason || "—"}
                      </dd>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <dt className="text-[#475569]">Date Submitted</dt>
                      <dd className="font-medium text-[#0F172A]">
                        {formatDateTime(
                          request.createdAt || request.submittedAt,
                        )}
                      </dd>
                    </div>

                    {request.adminComment && (
                      <div className="grid grid-cols-2 gap-4">
                        <dt className="text-[#475569]">Admin Comment</dt>
                        <dd className="font-medium text-[#0F172A] break-words">
                          {request.adminComment}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {normalizedStatus === "APPROVED" ? (
                    <div
                      role="status"
                      className="mt-7 rounded-[10px] border border-[#BBF7D0] bg-[#F0FDF4] px-5 py-4 flex items-center gap-3.5 text-[13px] text-[#15803D]"
                    >
                      <CheckCircle2
                        className="w-6 h-6 text-[#16A34A] shrink-0"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <span>
                        Your leave request has been approved.
                        {approverName ? ` Reviewed by ${approverName}.` : ""}
                      </span>
                    </div>
                  ) : normalizedStatus === "DECLINED" ||
                    normalizedStatus === "REJECTED" ? (
                    <div
                      role="status"
                      className="mt-7 rounded-[10px] border border-[#FCA5A5] bg-[#FEF2F2] px-5 py-4 flex items-center gap-3.5 text-[13px] text-[#B91C1C]"
                    >
                      <XCircle
                        className="w-6 h-6 text-[#DC2626] shrink-0"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <span>
                        Your leave request was declined.
                        {approverName ? ` Reviewed by ${approverName}.` : ""}
                      </span>
                    </div>
                  ) : normalizedStatus === "CANCELLED" ||
                    normalizedStatus === "CANCELED" ? (
                    <div
                      role="status"
                      className="mt-7 rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] px-5 py-4 flex items-center gap-3.5 text-[13px] text-[#475569]"
                    >
                      <Info
                        className="w-6 h-6 text-[#64748B] shrink-0"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <span>This leave request has been cancelled.</span>
                    </div>
                  ) : (
                    <div
                      role="status"
                      className="mt-7 rounded-[10px] bg-[#EFF6FF] px-5 py-4 flex items-center gap-3.5 text-[13px] text-[#0F172A]"
                    >
                      <Info
                        className="w-6 h-6 text-[#1E3247] shrink-0"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <span>
                        Your request is currently pending. You will be notified
                        once a decision is made.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default EmployeeLeaveDetails;