import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CalendarDays, ChevronDown, LoaderCircle } from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import LeaveSubmittedModal from "../components/leave/LeaveSubmittedModal";
import { EMPLOYEE_NAV_ITEMS } from "../constants/employeeNav";
import { useAuth } from "../context/auth-context";
import {
  getAvailableLeaveTypes,
  submitLeaveRequest,
} from "../services/leaveService";
import { getApiErrorMessage } from "../utils/apiError";

function formatDisplayDate(isoDate = "") {
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "";
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function DatePickerInput({ id, value, min, onChange, disabled, hasError }) {
  const displayValue = formatDisplayDate(value);

  return (
    <div
      className={`relative w-full h-[46px] px-4 rounded-[8px] border bg-white flex items-center justify-between gap-2 focus-within:ring-2 ${
        hasError
          ? "border-[#DC2626] focus-within:ring-[#DC2626]/20 focus-within:border-[#DC2626]"
          : "border-[#CBD5E1] focus-within:ring-[#1E3247]/20 focus-within:border-[#1E3247]"
      } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
    >
      <span
        className={`text-[14px] truncate ${
          displayValue ? "text-[#0F172A]" : "text-[#64748B]"
        }`}
      >
        {displayValue || "Select date"}
      </span>

      <CalendarDays
        className="w-[18px] h-[18px] text-[#475569] shrink-0 pointer-events-none"
        strokeWidth={1.75}
        aria-hidden="true"
      />

      <input
        id={id}
        type="date"
        value={value}
        min={min}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker?.();
          } catch {
            // Native tap opens picker on iOS Safari
          }
        }}
        aria-invalid={hasError}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
      />
    </div>
  );
}

function SubmitLeaveRequest() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [leaveTypes, setLeaveTypes] = useState([]);
  const [typesLoading, setTypesLoading] = useState(true);

  const [leaveTypeId, setLeaveTypeId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    let isMounted = true;

    getAvailableLeaveTypes()
      .then((list) => {
        if (isMounted) {
          setLeaveTypes(Array.isArray(list) ? list : []);
        }
      })
      .catch(() => {
        // Leave select gracefully empty if request fails
      })
      .finally(() => {
        if (isMounted) setTypesLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const clearError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = {};

    if (!leaveTypeId) {
      nextErrors.leaveTypeId = "Leave type is required.";
    }

    if (!startDate) {
      nextErrors.startDate = "Start date is required.";
    }

    if (!endDate) {
      nextErrors.endDate = "End date is required.";
    } else if (startDate && endDate < startDate) {
      nextErrors.endDate = "End date cannot be before start date.";
    }

    if (!reason.trim()) {
      nextErrors.reason = "Reason for leave is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await submitLeaveRequest({
        leaveTypeId,
        startDate,
        endDate,
        reason: reason.trim(),
      });

      const selectedType = leaveTypes.find((type) => type.id === leaveTypeId);
      setSubmittedData({
        leaveType: selectedType?.name || "Leave Request",
        startDate,
        endDate,
      });
    } catch (err) {
      toast.error(
        getApiErrorMessage(
          err,
          "Unable to submit leave request. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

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
            { label: "Submit Leave Request" },
          ]}
          user={user}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="w-full">
            <div>
              <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                Submit Leave Request
              </h1>
              <p className="mt-1 text-[13px] font-normal text-[#64748B]">
                Complete the form below to request time off.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isSubmitting}
              className="mt-6 bg-white border border-[#E2E8F0] rounded-[12px] p-6 sm:p-8"
            >
              <h2 className="text-[18px] font-bold text-[#0F172A] leading-snug">
                Leave Request Form
              </h2>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                {/* Leave Type */}
                <div>
                  <label
                    htmlFor="leave-type"
                    className="block text-[14px] font-medium text-[#0F172A] mb-2"
                  >
                    Leave Type <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="leave-type"
                      name="leaveTypeId"
                      value={leaveTypeId}
                      onChange={(e) => {
                        setLeaveTypeId(e.target.value);
                        clearError("leaveTypeId");
                      }}
                      disabled={isSubmitting || typesLoading}
                      aria-invalid={Boolean(errors.leaveTypeId)}
                      className={`w-full h-[46px] pl-4 pr-10 rounded-[8px] border bg-white text-[14px] appearance-none cursor-pointer focus:outline-none focus:ring-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                        errors.leaveTypeId
                          ? "border-[#DC2626] focus:ring-[#DC2626]/20 focus:border-[#DC2626]"
                          : "border-[#CBD5E1] focus:ring-[#1E3247]/20 focus:border-[#1E3247]"
                      } ${leaveTypeId ? "text-[#0F172A]" : "text-[#64748B]"}`}
                    >
                      <option value="">
                        {typesLoading
                          ? "Loading leave types..."
                          : "Select leave type"}
                      </option>
                      {leaveTypes.map((type) => (
                        <option
                          key={type.id}
                          value={type.id}
                          className="text-[#0F172A]"
                        >
                          {type.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#0F172A] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                  {errors.leaveTypeId && (
                    <p className="mt-1.5 text-[12px] text-[#DC2626]">
                      {errors.leaveTypeId}
                    </p>
                  )}
                </div>

                {/* Start Date */}
                <div>
                  <label
                    htmlFor="leave-start-date"
                    className="block text-[14px] font-medium text-[#0F172A] mb-2"
                  >
                    Start Date <span className="text-[#DC2626]">*</span>
                  </label>
                  <DatePickerInput
                    id="leave-start-date"
                    value={startDate}
                    onChange={(val) => {
                      setStartDate(val);
                      clearError("startDate");
                      if (endDate && val && endDate >= val) {
                        clearError("endDate");
                      }
                    }}
                    disabled={isSubmitting}
                    hasError={Boolean(errors.startDate)}
                  />
                  {errors.startDate && (
                    <p className="mt-1.5 text-[12px] text-[#DC2626]">
                      {errors.startDate}
                    </p>
                  )}
                </div>

                {/* End Date */}
                <div>
                  <label
                    htmlFor="leave-end-date"
                    className="block text-[14px] font-medium text-[#0F172A] mb-2"
                  >
                    End Date <span className="text-[#DC2626]">*</span>
                  </label>
                  <DatePickerInput
                    id="leave-end-date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(val) => {
                      setEndDate(val);
                      clearError("endDate");
                    }}
                    disabled={isSubmitting}
                    hasError={Boolean(errors.endDate)}
                  />
                  {errors.endDate && (
                    <p className="mt-1.5 text-[12px] text-[#DC2626]">
                      {errors.endDate}
                    </p>
                  )}
                </div>

                {/* Reason for Leave */}
                <div>
                  <label
                    htmlFor="leave-reason"
                    className="block text-[14px] font-medium text-[#0F172A] mb-2"
                  >
                    Reason for Leave <span className="text-[#DC2626]">*</span>
                  </label>
                  <textarea
                    id="leave-reason"
                    name="reason"
                    rows={4}
                    value={reason}
                    onChange={(e) => {
                      setReason(e.target.value);
                      clearError("reason");
                    }}
                    placeholder="Enter reason for your leave..."
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.reason)}
                    className={`w-full min-h-[116px] px-4 py-3 rounded-[8px] border bg-white text-[14px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 resize-y disabled:opacity-60 disabled:cursor-not-allowed ${
                      errors.reason
                        ? "border-[#DC2626] focus:ring-[#DC2626]/20 focus:border-[#DC2626]"
                        : "border-[#CBD5E1] focus:ring-[#1E3247]/20 focus:border-[#1E3247]"
                    }`}
                  />
                  {errors.reason && (
                    <p className="mt-1.5 text-[12px] text-[#DC2626]">
                      {errors.reason}
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-8 flex items-center justify-end gap-3.5">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isSubmitting}
                  className="h-[42px] px-5 rounded-[8px] border border-[#94A3B8] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#1E293B] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-[42px] px-5 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-[13px] font-medium text-white inline-flex items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/40 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting && (
                    <LoaderCircle className="w-4 h-4 animate-spin" />
                  )}
                  <span>
                    {isSubmitting ? "Submitting..." : "Submit Request"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>

      <LeaveSubmittedModal
        isOpen={Boolean(submittedData)}
        leaveType={submittedData?.leaveType}
        startDate={submittedData?.startDate}
        endDate={submittedData?.endDate}
        onDone={handleBack}
      />
    </div>
  );
}

export default SubmitLeaveRequest;