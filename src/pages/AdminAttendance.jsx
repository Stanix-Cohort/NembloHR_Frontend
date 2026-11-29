import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Check,
  ChevronDown,
  LoaderCircle,
  RotateCw,
  Search,
  X,
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import AdminAttendanceTable from "../components/attendance/AdminAttendanceTable";
import { useAuth } from "../context/auth-context";
import { getDepartments, getEmployees } from "../services/employeeService";
import { getAttendanceLogs } from "../services/attendanceService";
import { getApiErrorMessage } from "../utils/apiError";

import employeesIcon from "../assets/employees.png";
import presentsIcon from "../assets/presents.png";
import missingClockoutIcon from "../assets/missing_clockout.png";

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

function formatDisplayDate(isoDate = "") {
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "";
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function getCheckInTimestamp(record) {
  return (
    record?.checkInAt ||
    record?.clockInAt ||
    record?.clockIn ||
    record?.clockInTime ||
    record?.checkIn ||
    record?.checkInTime ||
    null
  );
}

function getCheckOutTimestamp(record) {
  return (
    record?.checkOutAt ||
    record?.clockOutAt ||
    record?.clockOut ||
    record?.clockOutTime ||
    record?.checkOut ||
    record?.checkOutTime ||
    null
  );
}

function getEmployeeDisplayName(emp) {
  if (!emp) return "";
  return (
    emp.fullName ||
    `${emp.firstName || ""} ${emp.lastName || ""}`.trim() ||
    emp.workEmail ||
    emp.username ||
    ""
  );
}

function DateRangeInput({ id, value, onChange, ariaLabel }) {
  const displayValue = formatDisplayDate(value);

  return (
    <div className="relative flex-1 sm:w-[136px] h-[38px] bg-white border border-[#CBD5E1] rounded-[8px] px-2.5 flex items-center justify-between gap-2 focus-within:ring-2 focus-within:ring-[#1E3247]/20 focus-within:border-[#1E3247]">
      <span
        className={`text-[13px] truncate ${
          displayValue ? "text-[#0F172A]" : "text-[#64748B]"
        }`}
      >
        {displayValue || "DD/MM/YYYY"}
      </span>

      <CalendarDays
        className="w-4 h-4 text-[#475569] shrink-0 pointer-events-none"
        strokeWidth={1.75}
        aria-hidden="true"
      />

      <input
        id={id}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker?.();
          } catch {
            // Native tap opens picker on iOS Safari
          }
        }}
        aria-label={ariaLabel}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
    </div>
  );
}

function EmployeeFilterSelect({
  id = "attendance-employee-filter",
  value = "",
  onChange,
  employees = [],
  searchQuery = "",
  onSearchChange,
  searching = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        onSearchChange?.("");
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        onSearchChange?.("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onSearchChange]);

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return employees;

    return employees.filter((emp) => {
      const searchable = [
        getEmployeeDisplayName(emp),
        emp.workEmail,
        emp.email,
        emp.department?.name,
        emp.departmentName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [employees, searchQuery]);

  const selectedEmployee = employees.find((emp) => emp.id === value);
  const selectedLabel = getEmployeeDisplayName(selectedEmployee);

  return (
    <div ref={containerRef} className="relative w-full sm:w-[190px]">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen((prev) => {
            if (prev) onSearchChange?.("");
            return !prev;
          });
        }}
        className="w-full h-[38px] bg-white border border-[#CBD5E1] rounded-[8px] pl-3 pr-8 text-[13px] text-[#0F172A] text-left flex items-center justify-between cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E3247]/20 focus:border-[#1E3247]"
      >
        <span className="truncate">{selectedLabel || "All employees"}</span>
        <ChevronDown
          className={`w-4 h-4 text-[#0F172A] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-1.5 z-30 w-full sm:w-[270px] bg-white border border-[#E2E8F0] rounded-[10px] shadow-[0_8px_24px_rgba(15,23,42,0.08)] overflow-hidden">
          <div className="p-2 border-b border-[#E2E8F0] bg-white">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search employee..."
                aria-label="Search employees"
                className="w-full h-[34px] pl-8 pr-7 rounded-[6px] border border-[#CBD5E1] bg-[#F8FAFC] text-[12px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#1E3247]/20 focus:border-[#1E3247] focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange?.("")}
                  aria-label="Clear employee search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              )}
            </div>
          </div>

          <div
            role="listbox"
            aria-labelledby={id}
            className="max-h-[220px] overflow-y-auto divide-y divide-[#E2E8F0]"
          >
            {!searchQuery.trim() && (
              <button
                type="button"
                role="option"
                aria-selected={value === ""}
                onClick={() => {
                  onChange?.("");
                  onSearchChange?.("");
                  setIsOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-left text-[13px] flex items-center justify-between cursor-pointer hover:bg-[#F8FAFC] ${
                  value === ""
                    ? "bg-[#F1F5F9] font-semibold text-[#0F172A]"
                    : "text-[#0F172A]"
                }`}
              >
                <span>All employees</span>
                {value === "" && (
                  <Check
                    className="w-4 h-4 text-[#1E3247] shrink-0"
                    strokeWidth={2}
                  />
                )}
              </button>
            )}

            {searching ? (
              <div className="px-3.5 py-3 flex items-center gap-2 text-[12px] text-[#64748B]">
                <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                <span>Searching employees...</span>
              </div>
            ) : filteredEmployees.length === 0 ? (
              <p className="px-3.5 py-3 text-[12px] text-[#64748B]">
                No matching employees found
              </p>
            ) : (
              filteredEmployees.map((emp) => {
                const label = getEmployeeDisplayName(emp);
                const subtext = emp.workEmail || emp.email || "";
                const isSelected = emp.id === value;

                return (
                  <button
                    key={emp.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange?.(emp.id);
                      onSearchChange?.("");
                      setIsOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left flex items-center justify-between gap-2 cursor-pointer hover:bg-[#F8FAFC] ${
                      isSelected ? "bg-[#F1F5F9]" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-[13px] truncate ${
                          isSelected
                            ? "font-semibold text-[#0F172A]"
                            : "font-medium text-[#0F172A]"
                        }`}
                      >
                        {label}
                      </p>
                      {subtext && (
                        <p className="text-[11px] text-[#64748B] truncate">
                          {subtext}
                        </p>
                      )}
                    </div>

                    {isSelected && (
                      <Check
                        className="w-4 h-4 text-[#1E3247] shrink-0"
                        strokeWidth={2}
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function AdminAttendance() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [employees, setEmployees] = useState([]);
  const [hasMoreEmployees, setHasMoreEmployees] = useState(false);
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [isSearchingEmployees, setIsSearchingEmployees] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [totalEmployeesCount, setTotalEmployeesCount] = useState(0);

  const [records, setRecords] = useState([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(true);
  const [logsError, setLogsError] = useState("");

  const [employeeId, setEmployeeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const quickDatePickerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([
      getEmployees({ page: 1, limit: 100 }),
      getDepartments(),
    ]).then(([empResult, deptResult]) => {
      if (!isMounted) return;

      if (empResult.status === "fulfilled" && empResult.value) {
        const data = empResult.value;
        const list = Array.isArray(data)
          ? data
          : data?.employees ?? data?.items ?? data?.records ?? [];
        const total =
          data?.summary?.total ??
          data?.counts?.total ??
          data?.total ??
          data?.pagination?.total ??
          list.length;

        setEmployees(list);
        setTotalEmployeesCount(total);
        setHasMoreEmployees(total > list.length);
      }

      if (deptResult.status === "fulfilled" && Array.isArray(deptResult.value)) {
        setDepartments(deptResult.value);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const query = employeeSearch.trim();
    if (!hasMoreEmployees || !query) return;

    let isMounted = true;

    const timer = setTimeout(() => {
      setIsSearchingEmployees(true);

      getEmployees({ search: query, page: 1, limit: 100 })
        .then((data) => {
          if (!isMounted) return;
          const matches = Array.isArray(data)
            ? data
            : data?.employees ?? data?.items ?? data?.records ?? [];

          setEmployees((prev) => {
            const merged = new Map(prev.map((emp) => [emp.id, emp]));
            for (const emp of matches) {
              merged.set(emp.id, emp);
            }
            return Array.from(merged.values());
          });
        })
        .catch(() => {
          // Keep existing in-memory matches on error
        })
        .finally(() => {
          if (isMounted) setIsSearchingEmployees(false);
        });
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [employeeSearch, hasMoreEmployees]);

  useEffect(() => {
    let isMounted = true;

    const timer = setTimeout(() => {
      setIsLoadingLogs(true);
      setLogsError("");

      getAttendanceLogs({
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      })
        .then((list) => {
          if (!isMounted) return;
          setRecords(Array.isArray(list) ? list : []);
        })
        .catch((err) => {
          if (!isMounted) return;
          setLogsError(
            getApiErrorMessage(err, "Unable to load attendance logs."),
          );
        })
        .finally(() => {
          if (isMounted) setIsLoadingLogs(false);
        });
    }, 150);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [startDate, endDate]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      if (employeeId) {
        const recEmpId = rec.employeeId || rec.employee?.id || rec.userId;
        if (recEmpId !== employeeId) return false;
      }

      if (departmentId) {
        const recDeptId =
          rec.departmentId ||
          rec.department?.id ||
          rec.employee?.departmentId ||
          rec.employee?.department?.id;
        if (recDeptId !== departmentId) return false;
      }

      return true;
    });
  }, [records, employeeId, departmentId]);

  const presentCount = filteredRecords.filter((rec) =>
    Boolean(getCheckOutTimestamp(rec)),
  ).length;

  const missingClockOutCount = filteredRecords.filter((rec) =>
    Boolean(getCheckInTimestamp(rec) && !getCheckOutTimestamp(rec)),
  ).length;

  const hasActiveFilters = Boolean(
    employeeId || departmentId || startDate || endDate,
  );

  const handleClearFilters = () => {
    setEmployeeId("");
    setEmployeeSearch("");
    setDepartmentId("");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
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

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const handleSidebarNavigate = (item) => {
    if (
      item.id === "dashboard" ||
      item.id === "employees" ||
      item.id === "attendance" ||
      item.id === "assets"
    ) {
      navigate(item.path);
    }
  };

  const pillDateLabel =
    startDate && startDate === endDate
      ? formatHeaderDate(new Date(`${startDate}T00:00:00`))
      : formatHeaderDate();

  const statCards = [
    {
      id: "total",
      label: "Total Employees",
      value: totalEmployeesCount,
      iconSrc: employeesIcon,
      iconAlt: "Total employees icon",
    },
    {
      id: "presents",
      label: "Presents",
      value: presentCount,
      iconSrc: presentsIcon,
      iconAlt: "Presents icon",
    },
    {
      id: "missing-clockout",
      label: "Missing clockout",
      value: missingClockOutCount,
      iconSrc: missingClockoutIcon,
      iconAlt: "Missing clockout icon",
    },
  ];

  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC] overflow-x-hidden">
      <Sidebar
        activeRoute="attendance"
        onNavigate={handleSidebarNavigate}
        onLogout={handleLogout}
        user={user}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardHeader
          breadcrumbs={[{ label: "Admin" }, { label: "Attendance" }]}
          user={user}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="w-full">
            {/* Page Title & Top-Right Date Selector Pill */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                  Attendance Overview
                </h1>
                <p className="mt-1 text-[13px] font-normal text-[#64748B]">
                  View and monitor daily employee attendance logs across your
                  organisation.
                </p>
              </div>

              <div className="relative self-start sm:self-auto shrink-0">
                <input
                  ref={quickDatePickerRef}
                  type="date"
                  tabIndex={-1}
                  aria-hidden="true"
                  value={startDate && startDate === endDate ? startDate : ""}
                  onChange={(e) => {
                    const picked = e.target.value;
                    setStartDate(picked);
                    setEndDate(picked);
                    setCurrentPage(1);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />

                <button
                  type="button"
                  onClick={handleOpenQuickDatePicker}
                  aria-label="Filter attendance by date"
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

            {/* 3 Stat Cards */}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
              {statCards.map(({ id, label, value, iconSrc, iconAlt }) => (
                <div
                  key={id}
                  className={`bg-white border border-[#E2E8F0] rounded-[12px] px-3.5 py-3.5 sm:px-6 sm:py-5 flex items-center gap-2.5 sm:gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
                    id === "total" ? "col-span-2 md:col-span-1" : ""
                  }`}
                >
                  <img
                    src={iconSrc}
                    alt={iconAlt}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-contain shrink-0 select-none"
                  />
                  <div className="min-w-0">
                    <p className="text-[18px] sm:text-[20px] font-bold text-[#0F172A] leading-tight">
                      {value}
                    </p>
                    <p className="text-[12px] font-normal text-[#475569] mt-0.5 leading-snug">
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Filter Card */}
            <div className="mt-5 bg-white border border-[#E2E8F0] rounded-[12px] p-4 sm:px-5 sm:py-4 flex flex-col xl:flex-row xl:items-end justify-between gap-4">
              <div className="shrink-0">
                <h2 className="text-[16px] font-bold text-[#0F172A] leading-snug">
                  Attendance logs
                </h2>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  {filteredRecords.length}{" "}
                  {filteredRecords.length === 1 ? "record" : "records"} in
                  selected periods
                </p>
              </div>

              <div className="flex flex-wrap xl:flex-nowrap items-end gap-3">
                {/* Searchable Fixed-Width Employee Filter */}
                <div className="w-full sm:w-[190px] shrink-0">
                  <label
                    htmlFor="attendance-employee-filter"
                    className="block text-[11px] font-medium text-[#475569] mb-1"
                  >
                    Employee
                  </label>
                  <EmployeeFilterSelect
                    id="attendance-employee-filter"
                    value={employeeId}
                    onChange={(val) => {
                      setEmployeeId(val);
                      setCurrentPage(1);
                    }}
                    employees={employees}
                    searchQuery={employeeSearch}
                    onSearchChange={setEmployeeSearch}
                    searching={isSearchingEmployees}
                  />
                </div>

                {/* Department Filter */}
                <div className="w-full sm:w-[165px] shrink-0">
                  <label
                    htmlFor="attendance-department-filter"
                    className="block text-[11px] font-medium text-[#475569] mb-1"
                  >
                    Department
                  </label>
                  <div className="relative">
                    <select
                      id="attendance-department-filter"
                      value={departmentId}
                      onChange={(e) => {
                        setDepartmentId(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full h-[38px] bg-white border border-[#CBD5E1] rounded-[8px] pl-3 pr-8 text-[13px] text-[#0F172A] truncate appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E3247]/20 focus:border-[#1E3247]"
                    >
                      <option value="">All departments</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#0F172A] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Date Range Filter */}
                <div className="w-full sm:w-auto shrink-0">
                  <label
                    htmlFor="attendance-start-date"
                    className="block text-[11px] font-medium text-[#475569] mb-1"
                  >
                    Date range
                  </label>
                  <div className="flex items-center gap-2">
                    <DateRangeInput
                      id="attendance-start-date"
                      value={startDate}
                      onChange={(val) => {
                        setStartDate(val);
                        setCurrentPage(1);
                      }}
                      ariaLabel="Start date"
                    />

                    <span className="text-[12px] text-[#64748B] shrink-0">
                      to
                    </span>

                    <DateRangeInput
                      id="attendance-end-date"
                      value={endDate}
                      onChange={(val) => {
                        setEndDate(val);
                        setCurrentPage(1);
                      }}
                      ariaLabel="End date"
                    />
                  </div>
                </div>

                {/* Clear Filters */}
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="h-[38px] px-2.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1E3247] hover:text-[#0F172A] rounded-[8px] hover:bg-[#E2E8F0]/50 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Clear Filters</span>
                </button>
              </div>
            </div>

            {/* Table / Loading / Empty State */}
            <div className="mt-6">
              {logsError && (
                <div
                  role="alert"
                  className="mb-4 rounded-[8px] bg-red-50 border border-red-200 px-4 py-3 text-[13px] text-red-700"
                >
                  {logsError}
                </div>
              )}

              {isLoadingLogs ? (
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] py-20 flex flex-col items-center justify-center text-[#64748B]">
                  <LoaderCircle className="w-6 h-6 animate-spin mb-2" />
                  <p className="text-[13px]">Loading attendance logs...</p>
                </div>
              ) : filteredRecords.length === 0 ? (
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] py-16 px-6 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-full bg-[#DCE1E7] text-[#1E3247] flex items-center justify-center">
                    <CalendarDays className="w-5 h-5" strokeWidth={1.6} />
                  </div>
                  <p className="mt-4 text-[16px] font-semibold text-[#0F172A]">
                    {hasActiveFilters
                      ? "No matching attendance records found"
                      : "No attendance records available yet"}
                  </p>
                  <p className="mt-1 text-[13px] text-[#64748B]">
                    {hasActiveFilters
                      ? "Try adjusting your employee, department, or date range filters."
                      : "Daily employee clock-in and clock-out logs will appear here."}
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
              ) : (
                <AdminAttendanceTable
                  records={filteredRecords}
                  totalItems={filteredRecords.length}
                  currentPage={currentPage}
                  pageSize={PAGE_SIZE}
                  onPageChange={setCurrentPage}
                />
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminAttendance;