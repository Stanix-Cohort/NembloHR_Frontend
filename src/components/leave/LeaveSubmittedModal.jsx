import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";

function formatRange(startDate, endDate) {
  if (!startDate && !endDate) return "—";
  const start = startDate ? new Date(`${startDate}T00:00:00`) : null;
  const end = endDate ? new Date(`${endDate}T00:00:00`) : null;

  if (!start || Number.isNaN(start.getTime())) return "—";
  if (!end || Number.isNaN(end.getTime())) {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(start);
  }

  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();

  const startDay = String(start.getDate()).padStart(2, "0");
  const endDay = String(end.getDate()).padStart(2, "0");
  const endMonth = new Intl.DateTimeFormat("en-US", { month: "short" }).format(
    end,
  );

  if (sameMonth) {
    return `${startDay} - ${endDay} ${endMonth} ${end.getFullYear()}`;
  }

  const startMonth = new Intl.DateTimeFormat("en-US", {
    month: "short",
  }).format(start);

  if (sameYear) {
    return `${startDay} ${startMonth} - ${endDay} ${endMonth} ${end.getFullYear()}`;
  }

  return `${startDay} ${startMonth} ${start.getFullYear()} - ${endDay} ${endMonth} ${end.getFullYear()}`;
}

function LeaveSubmittedModal({
  isOpen,
  leaveType,
  startDate,
  endDate,
  onDone,
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && onDone) {
        onDone();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onDone]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-submitted-title"
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      onClick={onDone}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] bg-white border border-[#E2E8F0] rounded-[14px] p-7 sm:p-8 shadow-sm text-center"
      >
        {/* Success Icon */}
        <div className="w-12 h-12 rounded-full bg-[#DCFCE7] flex items-center justify-center mx-auto">
          <CheckCircle2
            className="w-7 h-7 text-[#16A34A]"
            strokeWidth={2}
            aria-hidden="true"
          />
        </div>

        {/* Heading & Subtitle */}
        <h2
          id="leave-submitted-title"
          className="mt-4 text-[24px] sm:text-[26px] font-bold text-[#0F172A] tracking-[-0.015em]"
        >
          Request Submitted!
        </h2>

        <p className="mt-2 text-[13px] leading-[1.55] text-[#475569] max-w-[340px] mx-auto">
          Your leave request has been submitted successfully and is waiting
          Admin review.
        </p>

        {/* Summary Box */}
        <div className="mt-6 bg-[#F1F5F9]/80 rounded-[10px] p-4 sm:p-5 text-left space-y-3 text-[13px]">
          <div className="grid grid-cols-[110px_1fr] items-center gap-3">
            <span className="text-[#475569]">Leave Type</span>
            <span className="font-semibold text-[#0F172A]">
              {leaveType || "—"}
            </span>
          </div>

          <div className="grid grid-cols-[110px_1fr] items-center gap-3">
            <span className="text-[#475569]">Dates:</span>
            <span className="font-semibold text-[#0F172A]">
              {formatRange(startDate, endDate)}
            </span>
          </div>

          <div className="grid grid-cols-[110px_1fr] items-center gap-3">
            <span className="text-[#475569]">Status:</span>
            <div>
              <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[12px] font-medium">
                Pending
              </span>
            </div>
          </div>
        </div>

        {/* Done Action */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onDone}
            className="h-[42px] min-w-[180px] px-10 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-white text-[13px] font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/40"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default LeaveSubmittedModal;