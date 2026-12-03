import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import EmployeeAvatar, {
  extractProfilePictureUrl,
} from "../components/common/EmployeeAvatar";
import { EMPLOYEE_NAV_ITEMS } from "../constants/employeeNav";
import { useAuth } from "../context/auth-context";
import { getMyProfile } from "../services/employeeService";
import { generateAdminRecoveryCode } from "../services/authService";
import { getApiErrorMessage } from "../utils/apiError";

function Profile() {
  const navigate = useNavigate();
  const { user, refreshUser, logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [recoveryPassword, setRecoveryPassword] = useState("");
  const [showRecoveryPassword, setShowRecoveryPassword] = useState(false);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [recoveryError, setRecoveryError] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const isEmployee = user?.role === "EMPLOYEE";
  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([getMyProfile(), refreshUser()])
      .then(([profileResult]) => {
        if (!isMounted) return;
        if (
          profileResult.status === "fulfilled" &&
          profileResult.value &&
          typeof profileResult.value === "object"
        ) {
          setProfileData(profileResult.value);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [refreshUser]);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const handleGenerateRecoveryCode = async (event) => {
    event.preventDefault();
    if (isGeneratingCode) return;

    setRecoveryError("");
    if (!recoveryPassword.trim()) {
      setRecoveryError("Enter your current password to generate a recovery code.");
      return;
    }

    setIsGeneratingCode(true);
    try {
      const data = await generateAdminRecoveryCode(recoveryPassword);
      const code =
        data?.recoveryCode || data?.code || (typeof data === "string" ? data : "");

      if (!code) {
        setRecoveryError("No recovery code returned by the server.");
        return;
      }

      setGeneratedCode(code);
      setRecoveryPassword("");
      toast.success("Recovery code generated. Save it in a secure place.");
    } catch (err) {
      setRecoveryError(
        getApiErrorMessage(err, "Unable to generate recovery code."),
      );
    } finally {
      setIsGeneratingCode(false);
    }
  };

  const handleCopyRecoveryCode = async () => {
    if (!generatedCode) return;
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const activeProfile = profileData ?? user;
  const employee = activeProfile?.employee ?? activeProfile;

  const fullName =
    employee?.fullName ||
    activeProfile?.fullName ||
    activeProfile?.username ||
    "—";
  const departmentName =
    employee?.department?.name ||
    employee?.departmentName ||
    activeProfile?.department?.name ||
    activeProfile?.departmentName ||
    "—";
  const jobTitle =
    employee?.jobTitle ||
    activeProfile?.jobTitle ||
    (isEmployee ? "Employee" : "Administrator");
  const workEmail =
    employee?.workEmail ||
    employee?.email ||
    activeProfile?.workEmail ||
    activeProfile?.email ||
    (String(activeProfile?.username || "").includes("@")
      ? activeProfile.username
      : "—");
  const phone = employee?.phone || activeProfile?.phone || "—";
  const avatarUrl =
    extractProfilePictureUrl(activeProfile) || extractProfilePictureUrl(user);

  const subtitleParts = [
    jobTitle !== "—" ? jobTitle : "",
    departmentName !== "—" ? departmentName : "",
  ].filter(Boolean);

  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC] overflow-x-hidden">
      <Sidebar
        portalLabel={isEmployee ? "Employee Portal" : "Admin Portal"}
        navItems={isEmployee ? EMPLOYEE_NAV_ITEMS : undefined}
        activeRoute=""
        onNavigate={(item) => navigate(item.path)}
        onLogout={handleLogout}
        user={user}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardHeader
          breadcrumbs={[]}
          user={user}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="w-full">
            {/* Page Title & Portal Badge */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                  Profile
                </h1>
                <p className="mt-1 text-[13px] font-normal text-[#64748B]">
                  View your personal and contact information.
                </p>
              </div>

              <span
                className={`inline-flex items-center px-4 py-1.5 rounded-full text-[12px] font-medium self-start shrink-0 ${
                  isEmployee
                    ? "bg-[#DCFCE7] text-[#15803D]"
                    : "bg-[#DBEAFE] text-[#1D4ED8]"
                }`}
              >
                {isEmployee ? "Employee Portal" : "Admin Portal"}
              </span>
            </div>

            {isLoading && !user ? (
              <div className="mt-6 bg-white border border-[#E2E8F0] rounded-[12px] py-20 flex flex-col items-center justify-center text-[#64748B]">
                <LoaderCircle className="w-6 h-6 animate-spin mb-2 text-[#1E3247]" />
                <p className="text-[13px]">Loading profile...</p>
              </div>
            ) : (
              <>
                {/* Top Profile Summary Card */}
                <section
                  aria-label="Profile Summary"
                  className="mt-6 bg-white border border-[#E2E8F0] rounded-[12px] p-5 sm:p-6 flex items-center gap-4 sm:gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                >
                  <EmployeeAvatar
                    key={avatarUrl || "initials"}
                    src={avatarUrl}
                    name={fullName}
                    sizeClass="w-16 h-16"
                    textClass="text-[18px]"
                  />

                  <div className="min-w-0">
                    <h2 className="text-[18px] sm:text-[20px] font-bold text-[#0F172A] leading-snug truncate">
                      {fullName}
                    </h2>
                    <p className="mt-0.5 text-[13px] text-[#475569] truncate">
                      {subtitleParts.join("  •  ") || "Nemblo HR"}
                    </p>
                  </div>
                </section>

                {/* Personal Information & Contact Details Card */}
                <section
                  aria-label="Personal and Contact Information"
                  className="mt-5 bg-white border border-[#E2E8F0] rounded-[12px] p-6 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0">
                    {/* Left: Personal Information */}
                    <div className="md:pr-8 md:border-r md:border-[#E2E8F0]">
                      <div className="flex items-center gap-2.5">
                        <User
                          className="w-5 h-5 text-[#1E3247] shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <h3 className="text-[16px] font-bold text-[#0F172A]">
                          Personal Information
                        </h3>
                      </div>

                      <dl className="mt-6 space-y-5">
                        <div>
                          <dt className="text-[12px] text-[#64748B]">
                            Full Name
                          </dt>
                          <dd className="mt-1 text-[15px] font-medium text-[#0F172A]">
                            {fullName}
                          </dd>
                        </div>

                        <div>
                          <dt className="text-[12px] text-[#64748B]">
                            Department
                          </dt>
                          <dd className="mt-1 text-[15px] font-medium text-[#0F172A]">
                            {departmentName}
                          </dd>
                        </div>

                        <div>
                          <dt className="text-[12px] text-[#64748B]">
                            Job Title
                          </dt>
                          <dd className="mt-1 text-[15px] font-medium text-[#0F172A]">
                            {jobTitle}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Right: Contact Details */}
                    <div className="md:pl-10">
                      <h3 className="text-[16px] font-bold text-[#0F172A]">
                        Contact Details
                      </h3>

                      <dl className="mt-6 space-y-5">
                        <div>
                          <dt className="text-[12px] text-[#64748B]">
                            Work Email
                          </dt>
                          <dd className="mt-1 text-[15px] font-medium text-[#0F172A] break-all">
                            {workEmail}
                          </dd>
                        </div>

                        <div>
                          <dt className="text-[12px] text-[#64748B]">
                            Phone Number
                          </dt>
                          <dd className="mt-1 text-[15px] font-medium text-[#0F172A]">
                            {phone}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </section>

                {/* Change Temporary Password (only if user has never changed it yet) */}
                {user?.mustChangePassword && (
                  <section
                    aria-label="Update Temporary Password"
                    className="mt-5 bg-white border border-[#E2E8F0] rounded-[12px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-full bg-[#FEF3C7] text-[#B45309] flex items-center justify-center shrink-0">
                        <KeyRound className="w-5 h-5" strokeWidth={1.75} />
                      </div>
                      <div>
                        <h3 className="text-[16px] font-bold text-[#0F172A]">
                          Update Temporary Password
                        </h3>
                        <p className="mt-1 text-[13px] text-[#64748B]">
                          You are still using your temporary login password. You
                          can update it to a personal password once.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate("/change-password")}
                      className="h-[40px] px-5 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-white text-[13px] font-medium shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/40"
                    >
                      Change Password
                    </button>
                  </section>
                )}

                {/* Admin Recovery Code Generator */}
                {isAdmin && (
                  <section
                    aria-label="Admin Recovery Code"
                    className="mt-5 bg-white border border-[#E2E8F0] rounded-[12px] p-6 sm:p-8 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#EFF6FF] text-[#1E3247] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
                      </div>
                      <div>
                        <h3 className="text-[16px] font-bold text-[#0F172A]">
                          Admin Recovery Code
                        </h3>
                        <p className="mt-1 text-[13px] text-[#64748B]">
                          Generate a one-time recovery code to reset your Admin
                          password from the Forgot Password screen if you ever get
                          locked out.
                        </p>
                      </div>
                    </div>

                    {generatedCode ? (
                      <div className="mt-5 rounded-[10px] border border-[#BBF7D0] bg-[#F0FDF4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="text-[12px] font-medium text-[#15803D]">
                            Save this code securely — it is invalidated once used:
                          </p>
                          <p className="mt-1 font-mono text-[15px] font-bold text-[#0F172A] break-all">
                            {generatedCode}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleCopyRecoveryCode}
                          className="h-[36px] px-4 rounded-[8px] border border-[#16A34A] bg-white hover:bg-[#DCFCE7]/50 text-[#15803D] text-[13px] font-medium inline-flex items-center gap-2 shrink-0 cursor-pointer"
                        >
                          {copiedCode ? (
                            <>
                              <Check className="w-4 h-4" strokeWidth={2} />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" strokeWidth={1.75} />
                              <span>Copy Code</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleGenerateRecoveryCode}
                        noValidate
                        className="mt-5 flex flex-col sm:flex-row sm:items-end gap-3 max-w-[520px]"
                      >
                        <div className="flex-1">
                          <label
                            htmlFor="recovery-current-password"
                            className="block text-[13px] font-medium text-[#0F172A] mb-1.5"
                          >
                            Confirm Current Password
                          </label>
                          <div className="relative">
                            <Lock
                              className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                              strokeWidth={1.7}
                              aria-hidden="true"
                            />
                            <input
                              id="recovery-current-password"
                              type={showRecoveryPassword ? "text" : "password"}
                              value={recoveryPassword}
                              onChange={(e) => {
                                setRecoveryPassword(e.target.value);
                                if (recoveryError) setRecoveryError("");
                              }}
                              placeholder="Enter your current password"
                              disabled={isGeneratingCode}
                              className="w-full h-[42px] pl-10 pr-10 rounded-[8px] border border-[#CBD5E1] bg-white text-[13px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#1E3247]/20 focus:border-[#1E3247]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowRecoveryPassword((prev) => !prev)
                              }
                              aria-label={
                                showRecoveryPassword
                                  ? "Hide password"
                                  : "Show password"
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#0F172A] cursor-pointer"
                            >
                              {showRecoveryPassword ? (
                                <Eye className="w-4 h-4" strokeWidth={1.7} />
                              ) : (
                                <EyeOff className="w-4 h-4" strokeWidth={1.7} />
                              )}
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isGeneratingCode}
                          className="h-[42px] px-5 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-70"
                        >
                          {isGeneratingCode && (
                            <LoaderCircle className="w-4 h-4 animate-spin" />
                          )}
                          <span>
                            {isGeneratingCode
                              ? "Generating..."
                              : "Generate Recovery Code"}
                          </span>
                        </button>
                      </form>
                    )}

                    {recoveryError && (
                      <p
                        role="alert"
                        className="mt-2 text-[12px] text-[#DC2626]"
                      >
                        {recoveryError}
                      </p>
                    )}
                  </section>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Profile;