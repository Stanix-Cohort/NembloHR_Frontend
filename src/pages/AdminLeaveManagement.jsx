import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  CalendarDays,
  ChevronDown,
  LoaderCircle,
  Plane,
  RotateCw,
  Search,
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import LeaveRequestsTable from "../components/leave/LeaveRequestsTable";
import LeaveBalancesTable from "../components/leave/LeaveBalancesTable";
import AddLeaveTypeModal from "../components/leave/AddLeaveTypeModal";
import { useAuth } from "../context/auth-context";
import {
  createLeaveType,
  getAllLeaveRequests,
  getLeaveTypes,
} from "../services/leaveService";
import { getApiErrorMessage } from "../utils/apiError";

const PAGE_SIZE = 7;

function formatHeaderDate(date = new Date()) {
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
  }).format(date);
  const day = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
  }).format(date);
  const month = new Intl.DateTimeFormat("en-US", {
    month: "short",
  }).format(date);
  const year = date.getFullYear();

  return `${weekday}, ${day} ${month} ${year}`;
}

function AdminLeaveManagement() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("requests"); // "requests" | "balances"

  const [requests, setRequests] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Ready to populate once Admin Leave Balances endpoint is available
  const balances = useMemo(() => [], []);

  const [selectedDate, setSelectedDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [isAddLeaveTypeOpen, setIsAddLeaveTypeOpen] = useState(false);
  const [isSavingLeaveType, setIsSavingLeaveType] = useState(false);
  const [leaveTypeError, setLeaveTypeError] = useState("");

  const quickDatePickerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([getAllLeaveRequests(), getLeaveTypes()])
      .then(([reqResult, typesResult]) => {
        if (!isMounted) return;

        if (reqResult.status === "fulfilled") {
          setRequests(Array.isArray(reqResult.value) ? reqResult.value : []);
          setError("");
        } else {
          setError(
            getApiErrorMessage(
              reqResult.reason,
              "Unable to load leave requests.",
            ),
          );
        }

        if (
          typesResult.status === "fulfilled" &&
          Array.isArray(typesResult.value)
        ) {
          setLeaveTypes(typesResult.value);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const isBalancesTab = activeTab === "balances";
  const hasActiveFilters = Boolean(
    searchQuery.trim() || statusFilter || leaveTypeFilter || selectedDate,
  );

  const leaveTypeOptions = useMemo(() => {
    const fromTypes = leaveTypes.map((t) => t?.name).filter(Boolean);
    const source = isBalancesTab ? balances : requests;
    const fromSource = source
      .map(
        (item) =>
          item.leaveType?.name || item.leaveTypeName || item.leaveType || "",
      )
      .filter(Boolean);
    return [...new Set([...fromTypes, ...fromSource])];
  }, [isBalancesTab, leaveTypes, balances, requests]);

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = requests.filter((req) => {
      const reqStatus = String(req.status || "").toUpperCase();
      if (statusFilter === "CANCELLED") {
        if (reqStatus !== "CANCELLED" && reqStatus !== "CANCELED") {
          return false;
        }
      } else if (statusFilter && reqStatus !== statusFilter) {
        return false;
      }

      const typeName =
        req.leaveType?.name || req.leaveTypeName || req.leaveType || "";
      if (leaveTypeFilter && typeName !== leaveTypeFilter) {
        return false;
      }

      if (selectedDate) {
        const start = String(req.startDate || "").slice(0, 10);
        const end = String(req.endDate || "").slice(0, 10);
        if (start && end && (selectedDate < start || selectedDate > end)) {
          return false;
        }
      }

      if (!query) return true;

      const empName = (
        req.employee?.fullName ||
        req.employeeName ||
        req.user?.fullName ||
        ""
      ).toLowerCase();
      return empName.includes(query);
    });

    // Pending requests listed first, newest first within each group
    return [...filtered].sort((a, b) => {
      const aPending = String(a.status || "").toUpperCase() === "PENDING";
      const bPending = String(b.status || "").toUpperCase() === "PENDING";
      if (aPending !== bPending) return aPending ? -1 : 1;

      const tsA = new Date(a.createdAt || a.startDate || 0).getTime() || 0;
      const tsB = new Date(b.createdAt || b.startDate || 0).getTime() || 0;
      return tsB - tsA;
    });
  }, [requests, searchQuery, statusFilter, leaveTypeFilter, selectedDate]);

  const filteredBalances = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return balances.filter((item) => {
      const typeName =
        item.leaveType?.name || item.leaveTypeName || item.leaveType || "";
      if (leaveTypeFilter && typeName !== leaveTypeFilter) {
        return false;
      }

      if (!query) return true;

      const searchable = [
        item.employee?.fullName,
        item.employeeName,
        item.user?.fullName,
        item.employee?.department?.name,
        item.department?.name,
        item.departmentName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [balances, searchQuery, leaveTypeFilter]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setLeaveTypeFilter("");
    setSelectedDate("");
    setCurrentPage(1);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    handleClearFilters();
  };

  const handleOpenQuickDatePicker = () => {
    try {
      if (quickDatePickerRef.current?.showPicker) {
        quickDatePickerRef.current.showPicker();
      } else {
        quickDatePickerRef.current?.click();
      }
    } catch {
      quickDatePickerRef.current?.click();
    }
  };

  const handleAddLeaveType = () => {
    setLeaveTypeError("");
    setIsAddLeaveTypeOpen(true);
  };

  const handleSaveLeaveType = async ({ name, entitlementDays }) => {
    setLeaveTypeError("");
    setIsSavingLeaveType(true);

    try {
      const created = await createLeaveType({ name, entitlementDays });
      const refreshed = await getLeaveTypes().catch(() => null);

      if (Array.isArray(refreshed)) {
        setLeaveTypes(refreshed);
      } else if (created) {
        setLeaveTypes((prev) => [...prev, created]);
      }

      toast.success("Leave type created successfully.");
      setIsAddLeaveTypeOpen(false);
      return true;
    } catch (err) {
      setLeaveTypeError(
        getApiErrorMessage(err, "Unable to create leave type."),
      );
      return false;
    } finally {
      setIsSavingLeaveType(false);
    }
  };

  const handleViewRequestDetails = (request) => {
    navigate(`/admin/leave-management/${request.id}`, {
      state: { request },
    });
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const pillDateLabel = selectedDate
    ? formatHeaderDate(new Date(`${selectedDate}T00:00:00`))
    : formatHeaderDate();

  const activeItems = isBalancesTab ? filteredBalances : filteredRequests;
  const sourceItems = isBalancesTab ? balances : requests;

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
            { label: isBalancesTab ? "Leave Balance" : "Leave Management" },
          ]}
          user={user}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="w-full">
            {/* Page Title & Top-Right Date Selector Pill */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                  {isBalancesTab ? "Leave Balance" : "Leave Management"}
                </h1>
                <p className="mt-1 text-[13px] font-normal text-[#64748B]">
                  {isBalancesTab
                    ? "View and track employee leave balances."
                    : "Review employee leave requests and track leave balances."}
                </p>
              </div>

              <div className="relative self-start sm:self-auto shrink-0">
                <input
                  ref={quickDatePickerRef}
                  type="date"
                  tabIndex={-1}
                  aria-hidden="true"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />

                <button
                  type="button"
                  onClick={handleOpenQuickDatePicker}
                  aria-label="Filter by date"
                  className="inline-flex items-center gap-2.5 h-[40px] px-4 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#0F172A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
                >
                  <CalendarDays
                    className="w-4 h-4 text-[#0F172A]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{pillDateLabel}</span>
                  <ChevronDown
                    className="w-4 h-4 text-[#0F172A] ml-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {/* Tabs + Optional Add Leave Type Action */}
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Leave Management views"
                className="flex items-center gap-6"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isBalancesTab}
                  onClick={() => handleTabChange("requests")}
                  className={`pb-2.5 text-[16px] sm:text-[18px] border-b-2 transition-colors cursor-pointer focus:outline-none ${
                    !isBalancesTab
                      ? "border-[#1E3247] text-[#1E3247] font-semibold"
                      : "border-[#E2E8F0] text-[#94A3B8] hover:text-[#475569] font-medium"
                  }`}
                >
                  Leave Requests
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={isBalancesTab}
                  onClick={() => handleTabChange("balances")}
                  className={`pb-2.5 text-[16px] sm:text-[18px] border-b-2 transition-colors cursor-pointer focus:outline-none ${
                    isBalancesTab
                      ? "border-[#1E3247] text-[#1E3247] font-semibold"
                      : "border-[#E2E8F0] text-[#94A3B8] hover:text-[#475569] font-medium"
                  }`}
                >
                  Leave Balances
                </button>
              </div>

              {isBalancesTab && (
                <button
                  type="button"
                  onClick={handleAddLeaveType}
                  className="h-[40px] px-6 rounded-[8px] bg-[#1E3247] hover:bg-[#162638] active:bg-[#101D2B] text-white text-[13px] font-medium self-start sm:self-auto cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/40"
                >
                  Add Leave Type
                </button>
              )}
            </div>

            {/* Search & Filter Row */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-[310px]">
                <Search
                  className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search employee..."
                  aria-label="Search employee"
                  className="w-full h-[40px] pl-10 pr-4 bg-white border border-[#E2E8F0] rounded-[8px] text-[13px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#1E3247]/20 focus:border-[#1E3247]"
                />
              </div>

              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Filter by leave status"
                  className="h-[40px] min-w-[160px] bg-white border border-[#E2E8F0] rounded-[8px] pl-3.5 pr-9 text-[13px] font-medium text-[#0F172A] appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E3247]/20 focus:border-[#1E3247]"
                >
                  <option value="">All Status</option>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="DECLINED">Declined</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
                <ChevronDown
                  className="w-4 h-4 text-[#0F172A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>

              <div className="relative">
                <select
                  value={leaveTypeFilter}
                  onChange={(e) => {
                    setLeaveTypeFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Filter by leave type"
                  className="h-[40px] min-w-[165px] bg-white border border-[#E2E8F0] rounded-[8px] pl-3.5 pr-9 text-[13px] font-medium text-[#0F172A] appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E3247]/20 focus:border-[#1E3247]"
                >
                  <option value="">All Leave Types</option>
                  {leaveTypeOptions.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-[#0F172A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>

              <button
                type="button"
                onClick={handleClearFilters}
                className="h-[40px] px-2.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1E3247] hover:text-[#0F172A] rounded-[8px] hover:bg-[#E2E8F0]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Clear Filters</span>
              </button>
            </div>

            {/* Table, Loading, or Empty State */}
            <div className="mt-6">
              {error && !isBalancesTab && (
                <div
                  role="alert"
                  className="mb-4 rounded-[8px] bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-700"
                >
                  {error}
                </div>
              )}

              {isLoading ? (
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] py-20 flex flex-col items-center justify-center text-[#64748B]">
                  <LoaderCircle className="w-6 h-6 animate-spin mb-2 text-[#1E3247]" />
                  <p className="text-[13px]">Loading leave data...</p>
                </div>
              ) : activeItems.length === 0 ? (
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] px-6 py-20 sm:py-24 flex flex-col items-center justify-center text-center min-h-[360px]">
                  <div className="w-12 h-12 rounded-full bg-[#DCE1E7] text-[#1E3247] flex items-center justify-center">
                    <Plane
                      className="w-5 h-5"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </div>

                  <h2 className="mt-4 text-[18px] font-bold text-[#0F172A] leading-snug">
                    {hasActiveFilters || sourceItems.length > 0
                      ? isBalancesTab
                        ? "No matching leave balances found"
                        : "No matching leave requests found"
                      : isBalancesTab
                        ? "No leave balances yet."
                        : "No leave requests yet."}
                  </h2>

                  <p className="mt-1.5 text-[13px] leading-[1.55] text-[#64748B] max-w-[360px]">
                    {hasActiveFilters || sourceItems.length > 0
                      ? "Try adjusting your search or filter criteria."
                      : isBalancesTab
                        ? "Your leave balances list is currently empty. Your employees’ leave balances will appear here."
                        : "Your leave requests list is currently empty. Any employee’s leave request will appear here."}
                  </p>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="mt-4 h-[38px] px-4 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#1E3247] cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : isBalancesTab ? (
                <LeaveBalancesTable
                  balances={filteredBalances}
                  totalItems={filteredBalances.length}
                  currentPage={currentPage}
                  pageSize={PAGE_SIZE}
                  onPageChange={setCurrentPage}
                />
              ) : (
                <LeaveRequestsTable
                  requests={filteredRequests}
                  totalItems={filteredRequests.length}
                  currentPage={currentPage}
                  pageSize={PAGE_SIZE}
                  onPageChange={setCurrentPage}
                  onViewDetails={handleViewRequestDetails}
                />
              )}
            </div>
          </div>
        </main>
      </div>

      <AddLeaveTypeModal
        isOpen={isAddLeaveTypeOpen}
        isSubmitting={isSavingLeaveType}
        serverError={leaveTypeError}
        onClose={() => setIsAddLeaveTypeOpen(false)}
        onSave={handleSaveLeaveType}
      />
    </div>
  );
}

export default AdminLeaveManagement;