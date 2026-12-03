import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  X,
} from "lucide-react";

function ResetPasswordModal({
  isOpen,
  employee,
  isSubmitting = false,
  error = "",
  result = null,
  onClose,
  onConfirm,
}) {
  const [showPassword, setShowPassword] = useState(true);
  const [copiedField, setCopiedField] = useState("");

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

  const employeeName =
    result?.employeeName ||
    employee?.fullName ||
    `${employee?.firstName || ""} ${employee?.lastName || ""}`.trim() ||
    employee?.username ||
    "this employee";

  const handleCopy = async (field, value) => {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(""), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (result) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-password-success-title"
        className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[490px] bg-white border border-[#E2E8F0] rounded-[14px] p-7 sm:p-8 shadow-sm"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-5 right-5 p-1 text-[#0F172A] hover:text-[#475569] rounded-[6px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>

          <div className="w-12 h-12 rounded-full bg-[#DCFCE7] flex items-center justify-center mx-auto">
            <CheckCircle2
              className="w-7 h-7 text-[#16A34A]"
              strokeWidth={2}
              aria-hidden="true"
            />
          </div>

          <h2
            id="reset-password-success-title"
            className="mt-4 text-[22px] sm:text-[24px] font-bold text-[#0F172A] text-center tracking-[-0.01em]"
          >
            Password Reset Successfully!
          </h2>

          <p className="mt-2 text-[13px] leading-[1.5] text-[#475569] text-center">
            Share the new temporary credentials below with{" "}
            <span className="font-medium text-[#0F172A]">{employeeName}</span>.
            Their previous password no longer works.
          </p>

          <div className="mt-6 bg-[#F1F5F9]/80 rounded-[10px] p-4">
            <div className="flex items-center gap-2.5">
              <h3 className="text-[14px] font-bold text-[#0F172A]">
                New Login Credentials
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#DBEAFE] text-[#2563EB] text-[11px] font-medium">
                Temporary
              </span>
            </div>

            <div className="mt-3">
              <p className="text-[12px] text-[#475569]">Username</p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="text-[14px] font-medium text-[#0F172A] break-all">
                  {result.username || "—"}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy("username", result.username)}
                  aria-label="Copy username"
                  className="p-1 text-[#1E293B] hover:text-[#1E3247] shrink-0 cursor-pointer"
                >
                  {copiedField === "username" ? (
                    <Check className="w-4 h-4 text-[#16A34A]" strokeWidth={2} />
                  ) : (
                    <Copy className="w-4 h-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-3">
              <p className="text-[12px] text-[#475569]">Temporary Password</p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="text-[14px] font-medium text-[#0F172A] break-all">
                  {result.temporaryPassword
                    ? showPassword
                      ? result.temporaryPassword
                      : "•".repeat(result.temporaryPassword.length)
                    : "—"}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="p-1 text-[#1E293B] hover:text-[#1E3247] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.75} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy("password", result.temporaryPassword)
                    }
                    aria-label="Copy temporary password"
                    className="p-1 text-[#1E293B] hover:text-[#1E3247] cursor-pointer"
                  >
                    {copiedField === "password" ? (
                      <Check
                        className="w-4 h-4 text-[#16A34A]"
                        strokeWidth={2}
                      />
                    ) : (
                      <Copy className="w-4 h-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="h-[42px] min-w-[180px] px-10 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-white text-[13px] font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/40"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-password-title"
      className="fixed inset-0 z-50 bg-white/60 flex items-center justify-center p-4"
      onClick={() => {
        if (!isSubmitting && onClose) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[480px] bg-white border border-[#E2E8F0] rounded-[16px] px-7 py-8 sm:px-9 sm:py-9 shadow-[0_8px_30px_rgba(15,23,42,0.08)]"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-1 text-[#0F172A] hover:text-[#475569] rounded-[6px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30 disabled:opacity-50"
        >
          <X className="w-5 h-5" strokeWidth={1.75} />
        </button>

        <div className="w-12 h-12 rounded-full bg-[#EFF6FF] flex items-center justify-center mx-auto">
          <KeyRound
            className="w-5 h-5 text-[#1E3247]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>

        <h2
          id="reset-password-title"
          className="mt-4 text-[24px] sm:text-[26px] font-bold text-[#0F172A] text-center tracking-[-0.015em]"
        >
          Reset Employee Password?
        </h2>

        <p className="mt-2.5 text-[14px] leading-[1.5] text-[#475569] text-center">
          This will generate a new temporary password for{" "}
          <span className="font-semibold text-[#0F172A]">{employeeName}</span>.
          Their current password will stop working immediately.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-[8px] bg-red-50 border border-red-200 px-3.5 py-2.5 text-[13px] text-red-700 text-center"
          >
            {error}
          </div>
        )}

        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onConfirm && onConfirm(employee)}
            className="h-[44px] rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/40 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting && <LoaderCircle className="w-4 h-4 animate-spin" />}
            <span>{isSubmitting ? "Resetting..." : "Reset Password"}</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="h-[44px] rounded-[8px] border border-[#1E3247] bg-white hover:bg-[#F8FAFC] text-[#1E3247] text-[14px] font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordModal;