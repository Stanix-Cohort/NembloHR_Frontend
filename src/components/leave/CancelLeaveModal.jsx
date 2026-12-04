import { useEffect } from "react";
import { LoaderCircle, X, XCircle } from "lucide-react";

function formatShortDate(dateString) {
  if (!dateString) return "";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "";

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(
    parsed,
  );
  const year = parsed.getFullYear();

  return `${day} ${month} ${year}`;
}

function CancelLeaveModal({
  isOpen,
  request,
  isSubmitting = false,
  error = "",
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isSubmitting && onClose) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const leaveType =
    request?.leaveType?.name ||
    request?.leaveTypeName ||
    request?.leaveType ||
    "leave";
  const startLabel = formatShortDate(request?.startDate);
  const endLabel = formatShortDate(request?.endDate);
  const dateRange =
    startLabel && endLabel ? ` (${startLabel} – ${endLabel})` : "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-leave-title"
      className="fixed inset-0 z-50 bg-white/60 flex items-center justify-center p-4"
      onClick={() => {
        if (!isSubmitting && onClose) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[480px] bg-white border border-[#E2E8F0] rounded-[16px] px-7 py-8 sm:px-9 sm:py-9 shadow-[0_8px_30px_rgba(15,23,42,0.08)]"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-1 text-[#0F172A] hover:text-[#475569] rounded-[6px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30 disabled:opacity-50"
        >
          <X className="w-5 h-5" strokeWidth={1.75} />
        </button>

        {/* Red Icon Badge */}
        <div className="w-12 h-12 rounded-full bg-[#FEE2E2] flex items-center justify-center mx-auto">
          <XCircle
            className="w-6 h-6 text-[#DC2626]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>

        {/* Heading & Description */}
        <h2
          id="cancel-leave-title"
          className="mt-4 text-[24px] sm:text-[26px] font-bold text-[#0F172A] text-center tracking-[-0.015em]"
        >
          Cancel Leave Request?
        </h2>

        <p className="mt-2.5 text-[14px] leading-[1.5] text-[#475569] text-center">
          Are you sure you want to cancel your{" "}
          <span className="font-medium text-[#0F172A]">{leaveType}</span>{" "}
          request{dateRange}? This action cannot be undone.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-[8px] bg-red-50 border border-red-200 px-3.5 py-2.5 text-[13px] text-red-700 text-center"
          >
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onConfirm && onConfirm(request)}
            className="h-[44px] rounded-[8px] bg-[#B91C1C] hover:bg-[#991B1B] active:bg-[#7F1D1D] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/40 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting && <LoaderCircle className="w-4 h-4 animate-spin" />}
            <span>{isSubmitting ? "Cancelling..." : "Cancel Request"}</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="h-[44px] rounded-[8px] border border-[#B91C1C] bg-white hover:bg-[#FEF2F2] text-[#B91C1C] text-[14px] font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/30 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Keep Request
          </button>
        </div>
      </div>
    </div>
  );
}

export default CancelLeaveModal;