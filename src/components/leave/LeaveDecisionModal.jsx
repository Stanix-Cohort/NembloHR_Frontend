import { useEffect } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";

function LeaveDecisionModal({ isOpen, decision = "approved", onBack }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && onBack) {
        onBack();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onBack]);

  if (!isOpen) return null;

  const isDeclined = decision === "declined";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-decision-title"
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
      onClick={onBack}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[460px] bg-white border border-[#E2E8F0] rounded-[14px] p-7 sm:p-9 shadow-sm text-center"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onBack}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-1 text-[#0F172A] hover:text-[#475569] rounded-[6px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
        >
          <X className="w-5 h-5" strokeWidth={1.75} />
        </button>

        {/* Status Icon */}
        {isDeclined ? (
          <div className="w-12 h-12 rounded-full bg-[#FEE2E2] flex items-center justify-center mx-auto">
            <XCircle
              className="w-7 h-7 text-[#DC2626]"
              strokeWidth={2}
              aria-hidden="true"
            />
          </div>
        ) : (
          <div className="w-12 h-12 rounded-full bg-[#DCFCE7] flex items-center justify-center mx-auto">
            <CheckCircle2
              className="w-7 h-7 text-[#16A34A]"
              strokeWidth={2}
              aria-hidden="true"
            />
          </div>
        )}

        {/* Heading & Subtitle */}
        <h2
          id="leave-decision-title"
          className="mt-4 text-[22px] sm:text-[24px] font-bold text-[#0F172A] tracking-[-0.01em] leading-snug"
        >
          {isDeclined
            ? "You Declined this Leave Request"
            : "Leave Request Approved Successfully!"}
        </h2>

        <p className="mt-2 text-[13px] leading-[1.55] text-[#475569] max-w-[330px] mx-auto">
          {isDeclined
            ? "You have successfully declined the leave request made by the employee"
            : "You have successfully approved the leave request made by the employee"}
        </p>

        {/* Action */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onBack}
            className="h-[42px] px-6 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-white text-[13px] font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/40"
          >
            Back to Leave Management
          </button>
        </div>
      </div>
    </div>
  );
}

export default LeaveDecisionModal;