import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LoaderCircle, User } from "lucide-react";

import { getMyProfile } from "../services/employeeService";
import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import EmployeeAvatar, {
  extractProfilePictureUrl,
} from "../components/common/EmployeeAvatar";
import { EMPLOYEE_NAV_ITEMS } from "../constants/employeeNav";
import { useAuth } from "../context/auth-context";

function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const isEmployee = user?.role === "EMPLOYEE";

useEffect(() => {
    let isMounted = true;

    getMyProfile()
      .then((profile) => {
        if (!isMounted) return;
        if (profile && typeof profile === "object") {
          setProfileData(profile);
        }
      })
      .catch(() => {
        // Fall back gracefully to AuthContext user
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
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
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Profile;