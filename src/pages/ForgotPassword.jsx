import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  LoaderCircle,
  Lock,
  User,
} from "lucide-react";

import WelcomePanel from "../components/auth/WelcomePanel";
import { recoverAdminPassword } from "../services/authService";
import { getApiErrorMessage } from "../utils/apiError";

function ForgotPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const [username, setUsername] = useState(
    () => location.state?.username || "",
  );
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forceAdminForm, setForceAdminForm] = useState(false);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const trimmedUsername = username.trim();
  const looksLikeEmployeeEmail = trimmedUsername.includes("@");
  const isEmployeeFlow =
    Boolean(trimmedUsername) && looksLikeEmployeeEmail && !forceAdminForm;
  const showAdminFields =
    Boolean(trimmedUsername) && (!looksLikeEmployeeEmail || forceAdminForm);

  const clearError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || isEmployeeFlow) return;

    setServerError("");
    const nextErrors = {};

    if (!trimmedUsername) {
      nextErrors.username = "Username is required.";
    }

    if (!recoveryCode.trim()) {
      nextErrors.recoveryCode = "Recovery code is required.";
    }

    if (!newPassword.trim()) {
      nextErrors.newPassword = "New password is required.";
    }

    if (!confirmPassword.trim()) {
      nextErrors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword =
        "New password and confirm password do not match.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await recoverAdminPassword({
        username: trimmedUsername,
        recoveryCode: recoveryCode.trim(),
        newPassword,
        confirmPassword,
      });

      toast.success(
        "Password recovered successfully. Sign in with your new password.",
      );
      navigate("/login", { replace: true });
    } catch (err) {
      setServerError(
        getApiErrorMessage(
          err,
          "Unable to recover password. Please check your username and recovery code.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex flex-col lg:flex-row bg-white overflow-x-hidden">
      <WelcomePanel />

      <section
        aria-label="Forgot Password Form"
        className="w-full lg:w-1/2 bg-white flex items-center justify-center px-6 py-12 sm:px-12 lg:px-12 xl:px-[72px]"
      >
        <div className="w-full max-w-[576px]">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-[14px] font-medium text-[#233B53] hover:underline mb-6"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.8} />
            <span>Back to Login</span>
          </Link>

          {serverError && (
            <div
              role="alert"
              className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {serverError}
            </div>
          )}

          <div>
            <h2 className="text-[32px] sm:text-[38px] xl:text-[42px] leading-[1.15] font-bold tracking-[-0.02em] text-[#171E29]">
              Forgot Password
            </h2>
            <p className="mt-3 text-[16px] sm:text-[18px] leading-[1.45] font-normal text-[#1E2530]">
              Enter your username to see your password reset steps.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            aria-busy={isSubmitting}
            className="mt-8"
          >
            {/* Username */}
            <div>
              <label
                htmlFor="forgot-username"
                className="block text-[15px] font-medium text-[#171E29] mb-2"
              >
                Username
              </label>
              <div className="relative">
                <User
                  className="w-[18px] h-[18px] text-[#374151] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <input
                  id="forgot-username"
                  name="username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    clearError("username");
                  }}
                  placeholder="Enter your username or work email"
                  autoComplete="username"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.username)}
                  className={`w-full h-[52px] pl-11 pr-4 rounded-[12px] border bg-white text-[15px] text-[#171E29] placeholder:text-[#64748B] focus:outline-none focus:ring-2 disabled:opacity-60 ${
                    errors.username
                      ? "border-[#DC2626] focus:ring-[#DC2626]/20 focus:border-[#DC2626]"
                      : "border-[#2B3440] focus:ring-[#233B53]/20 focus:border-[#233B53]"
                  }`}
                />
              </div>
              {errors.username && (
                <p role="alert" className="mt-1.5 text-[13px] text-[#DC2626]">
                  {errors.username}
                </p>
              )}
            </div>

            {/* Employee Guidance State (auto-detected email username) */}
            {isEmployeeFlow && (
              <div className="mt-6 rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] p-5">
                <div className="flex items-start gap-3">
                  <Info
                    className="w-5 h-5 text-[#1E3247] shrink-0 mt-0.5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#0F172A]">
                      Admin-Initiated Password Reset Required
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-[1.55] text-[#475569]">
                      Employee accounts cannot reset passwords directly. Please
                      contact your HR / System Administrator to reset your
                      password and issue temporary login credentials.
                    </p>
                    <button
                      type="button"
                      onClick={() => setForceAdminForm(true)}
                      className="mt-3 text-[13px] font-medium text-[#233B53] hover:underline cursor-pointer"
                    >
                      Are you an Admin with a recovery code?
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Admin Recovery Form (auto-detected non-email username or Admin toggle) */}
            {showAdminFields && (
              <div className="mt-6 space-y-5">
                {forceAdminForm && looksLikeEmployeeEmail && (
                  <div className="flex items-center justify-between text-[12px] text-[#64748B]">
                    <span>Using Admin recovery code flow</span>
                    <button
                      type="button"
                      onClick={() => setForceAdminForm(false)}
                      className="text-[#233B53] font-medium hover:underline cursor-pointer"
                    >
                      Switch to Employee notice
                    </button>
                  </div>
                )}

                {/* Recovery Code */}
                <div>
                  <label
                    htmlFor="recovery-code"
                    className="block text-[15px] font-medium text-[#171E29] mb-2"
                  >
                    Admin Recovery Code
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="w-[18px] h-[18px] text-[#374151] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <input
                      id="recovery-code"
                      name="recoveryCode"
                      type="text"
                      value={recoveryCode}
                      onChange={(e) => {
                        setRecoveryCode(e.target.value);
                        clearError("recoveryCode");
                      }}
                      placeholder="Enter your recovery code"
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.recoveryCode)}
                      className={`w-full h-[52px] pl-11 pr-4 rounded-[12px] border bg-white text-[15px] text-[#171E29] placeholder:text-[#64748B] focus:outline-none focus:ring-2 disabled:opacity-60 ${
                        errors.recoveryCode
                          ? "border-[#DC2626] focus:ring-[#DC2626]/20 focus:border-[#DC2626]"
                          : "border-[#2B3440] focus:ring-[#233B53]/20 focus:border-[#233B53]"
                      }`}
                    />
                  </div>
                  {errors.recoveryCode && (
                    <p
                      role="alert"
                      className="mt-1.5 text-[13px] text-[#DC2626]"
                    >
                      {errors.recoveryCode}
                    </p>
                  )}
                </div>

                {/* New Password */}
                <div>
                  <label
                    htmlFor="recover-new-password"
                    className="block text-[15px] font-medium text-[#171E29] mb-2"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-[18px] h-[18px] text-[#374151] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <input
                      id="recover-new-password"
                      name="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        clearError("newPassword");
                      }}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.newPassword)}
                      className={`w-full h-[52px] pl-11 pr-12 rounded-[12px] border bg-white text-[15px] text-[#171E29] placeholder:text-[#64748B] focus:outline-none focus:ring-2 disabled:opacity-60 ${
                        errors.newPassword
                          ? "border-[#DC2626] focus:ring-[#DC2626]/20 focus:border-[#DC2626]"
                          : "border-[#2B3440] focus:ring-[#233B53]/20 focus:border-[#233B53]"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={
                        showNewPassword
                          ? "Hide new password"
                          : "Show new password"
                      }
                      disabled={isSubmitting}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1F2937] hover:text-[#233B53] cursor-pointer"
                    >
                      {showNewPassword ? (
                        <Eye className="w-5 h-5" strokeWidth={1.7} />
                      ) : (
                        <EyeOff className="w-5 h-5" strokeWidth={1.7} />
                      )}
                    </button>
                  </div>
                  {errors.newPassword && (
                    <p
                      role="alert"
                      className="mt-1.5 text-[13px] text-[#DC2626]"
                    >
                      {errors.newPassword}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label
                    htmlFor="recover-confirm-password"
                    className="block text-[15px] font-medium text-[#171E29] mb-2"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-[18px] h-[18px] text-[#374151] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <input
                      id="recover-confirm-password"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearError("confirmPassword");
                      }}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.confirmPassword)}
                      className={`w-full h-[52px] pl-11 pr-12 rounded-[12px] border bg-white text-[15px] text-[#171E29] placeholder:text-[#64748B] focus:outline-none focus:ring-2 disabled:opacity-60 ${
                        errors.confirmPassword
                          ? "border-[#DC2626] focus:ring-[#DC2626]/20 focus:border-[#DC2626]"
                          : "border-[#2B3440] focus:ring-[#233B53]/20 focus:border-[#233B53]"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      disabled={isSubmitting}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#1F2937] hover:text-[#233B53] cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <Eye className="w-5 h-5" strokeWidth={1.7} />
                      ) : (
                        <EyeOff className="w-5 h-5" strokeWidth={1.7} />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p
                      role="alert"
                      className="mt-1.5 text-[13px] text-[#DC2626]"
                    >
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-2 w-full h-[52px] rounded-[12px] bg-[#233B53] hover:bg-[#1B2F44] active:bg-[#162739] text-white text-[17px] font-medium flex items-center justify-center gap-3 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#233B53]/40 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <span>
                    {isSubmitting ? "Recovering..." : "Reset Password"}
                  </span>
                  {isSubmitting ? (
                    <LoaderCircle className="w-5 h-5 animate-spin" />
                  ) : (
                    <ArrowRight className="w-5 h-5" strokeWidth={1.8} />
                  )}
                </button>
              </div>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;