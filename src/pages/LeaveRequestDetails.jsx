import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ChevronLeft, LoaderCircle } from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import LeaveDecisionModal from "../components/leave/LeaveDecisionModal";
import { useAuth } from "../context/auth-context";
import {
  decideLeaveRequest,
  getAllLeaveRequests,
} from "../services/leaveService";
import { getApiErrorMessage } from "../utils/apiError";
import EmployeeAvatar, {
  extractProfilePictureUrl,
} from "../components/common/EmployeeAvatar";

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

function computeTotalDays(request) {
  if (request?.totalDays !== undefined && request?.totalDays !== null) {
    const num = Number(request.totalDays);
    if (!Number.isNaN(num)) {
      return `${num} ${num === 1 ? "day" : "days"}`;
    }
  }

  if (!request?.startDate || !request?.endDate) return "—";
  const start = new Date(request.startDate);
  const end = new Date(request.endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "—";

  const startUtc = Date.UTC(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  );
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  const diffDays = Math.max(1, Math.round((endUtc - startUtc) / 86400000) + 1);

  return `${diffDays} ${diffDays === 1 ? "day" : "days"}`;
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

function LeaveRequestDetails() {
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
  const [adminComment, setAdminComment] = useState(
    () => location.state?.request?.adminComment || "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [decisionResult, setDecisionResult] = useState(""); // "" | "approved" | "declined"

  useEffect(() => {
    if (request || !id) return;

    let isMounted = true;

    getAllLeaveRequests()
      .then((list) => {
        if (!isMounted) return;
        const found = (Array.isArray(list) ? list : []).find(
          (item) => item.id === id,
        );
        if (!found) {
          setLoadError("Leave request not found.");
        } else {
          setRequest(found);
          setAdminComment(found.adminComment || "");
          setLoadError("");
        }
      })
      .catch((err) => {
        if (!isMounted) return;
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
  }, [id, request]);

  const handleBack = () => {
    navigate("/admin/leave-management");
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const handleDecision = async (decision) => {
    if (isSubmitting) return;

    const status = decision === "declined" ? "DECLINED" : "APPROVED";

    setIsSubmitting(true);
    try {
      await decideLeaveRequest(request?.id || id, {
        status,
        adminComment: adminComment.trim(),
      });
      setDecisionResult(decision);
    } catch (err) {
      toast.error(
        getApiErrorMessage(
          err,
          "Unable to update leave request. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const employeeName =
    request?.employee?.fullName ||
    request?.employeeName ||
    request?.user?.fullName ||
    "—";
  const departmentName =
    request?.employee?.department?.name ||
    request?.department?.name ||
    request?.departmentName ||
    "—";
  const jobTitle = request?.employee?.jobTitle || request?.jobTitle || "—";
  const leaveType =
    request?.leaveType?.name ||
    request?.leaveTypeName ||
    request?.leaveType ||
    "—";
  const normalizedStatus = String(request?.status || "PENDING").toUpperCase();
  const isPending = normalizedStatus === "PENDING";
  const isCancelled =
    normalizedStatus === "CANCELLED" || normalizedStatus === "CANCELED";
  const approverName =
    request?.reviewedBy?.fullName ||
    request?.decidedBy?.fullName ||
    request?.approver?.fullName ||
    request?.approverName ||
    "";
  const decisionDate = request?.decidedAt || request?.reviewedAt || "";

  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC] overflow-x-hidden">
      <Sidebar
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
            { label: "Admin" },
            { label: "Leave Management", onClick: handleBack },
            { label: "Leave Request Details" },
          ]}
          user={user}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="w-full">
            {/* Page Title & Back Button */}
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

            {/* Content */}
            <div className="mt-6">
              {isLoading ? (
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] py-20 flex flex-col items-center justify-center text-[#64748B]">
                  <LoaderCircle className="w-6 h-6 animate-spin mb-2 text-[#1E3247]" />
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
                  {/* Top Row: Employee Information + Status Pill */}
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-[16px] font-bold text-[#0F172A]">
                      Employee Information
                    </h2>
                    <StatusPill status={request.status} />
                  </div>

                  {/* 2-Column Body */}
                  <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left Column: Employee Summary + Request Information */}
                    <div className="lg:col-span-7">
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-5 sm:gap-9">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <EmployeeAvatar
                            src={extractProfilePictureUrl(request)}
                            name={employeeName}
                            sizeClass="w-11 h-11"
                            textClass="text-[13px]"
                          />
                          <span className="text-[16px] font-medium text-[#0F172A] whitespace-nowrap">
                            {employeeName}
                          </span>
                        </div>

                        <div>
                          <p className="text-[12px] text-[#64748B]">
                            Department
                          </p>
                          <p className="mt-0.5 text-[14px] font-medium text-[#0F172A]">
                            {departmentName}
                          </p>
                        </div>

                        <div>
                          <p className="text-[12px] text-[#64748B]">
                            Job Title
                          </p>
                          <p className="mt-0.5 text-[14px] font-medium text-[#0F172A]">
                            {jobTitle}
                          </p>
                        </div>
                      </div>

                      {/* Request Information Box */}
                      <div className="mt-6 border border-[#E2E8F0] rounded-[12px] p-5 sm:p-6">
                        <h3 className="text-[16px] font-bold text-[#0F172A]">
                          Request Information
                        </h3>

                        <dl className="mt-4 space-y-3.5 text-[14px]">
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
                            <dt className="text-[#475569]">Total Days</dt>
                            <dd className="font-medium text-[#0F172A]">
                              {computeTotalDays(request)}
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

                          {!isPending && approverName && (
                            <div className="grid grid-cols-2 gap-4">
                              <dt className="text-[#475569]">Reviewed By</dt>
                              <dd className="font-medium text-[#0F172A]">
                                {approverName}
                              </dd>
                            </div>
                          )}

                          {!isPending && decisionDate && (
                            <div className="grid grid-cols-2 gap-4">
                              <dt className="text-[#475569]">Decision Date</dt>
                              <dd className="font-medium text-[#0F172A]">
                                {formatDateTime(decisionDate)}
                              </dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    </div>

                    {/* Right Column: Admin Comment & Decision Buttons */}
                    <div className="lg:col-span-5">
                      <div className="bg-[#DCE1E7]/75 rounded-[12px] p-4 sm:p-5">
                        <label
                          htmlFor="admin-leave-comment"
                          className="block text-[14px] font-semibold text-[#0F172A]"
                        >
                          Admin Comment{" "}
                          <span className="font-normal text-[#475569]">
                            (Optional)
                          </span>
                        </label>

                        {isPending ? (
                          <textarea
                            id="admin-leave-comment"
                            rows={4}
                            value={adminComment}
                            onChange={(e) => setAdminComment(e.target.value)}
                            placeholder="Add a comment..."
                            disabled={isSubmitting}
                            className="mt-3 w-full min-h-[115px] rounded-[8px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1E3247]/20 focus:border-[#1E3247] resize-y disabled:opacity-60"
                          />
                        ) : (
                          <div className="mt-3 rounded-[8px] border border-[#CBD5E1] bg-white px-3.5 py-3 text-[13px] text-[#0F172A] min-h-[90px]">
                            {request.adminComment ||
                              (isCancelled
                                ? "This request was cancelled by the employee."
                                : "No comment provided.")}
                          </div>
                        )}
                      </div>

                      {isPending && (
                        <div className="mt-5 flex items-center gap-3">
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => handleDecision("approved")}
                            className="flex-1 h-[42px] px-5 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/40 disabled:opacity-70 disabled:cursor-not-allowed"
                          >
                            {isSubmitting && (
                              <LoaderCircle className="w-4 h-4 animate-spin" />
                            )}
                            <span>Approve Request</span>
                          </button>

                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => handleDecision("declined")}
                            className="h-[42px] px-7 rounded-[8px] bg-[#FEE2E2] hover:bg-[#FECACA] text-[#DC2626] text-[13px] font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]/30 disabled:opacity-70 disabled:cursor-not-allowed"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <LeaveDecisionModal
        isOpen={Boolean(decisionResult)}
        decision={decisionResult || "approved"}
        onBack={() => navigate("/admin/leave-management", { replace: true })}
      />
    </div>
  );
}

export default LeaveRequestDetails;