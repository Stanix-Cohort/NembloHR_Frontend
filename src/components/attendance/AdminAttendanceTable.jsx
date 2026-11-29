import { AlertCircle } from "lucide-react";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatShortDate(dateString) {
  if (!dateString) return "—";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function formatTime(dateString) {
  if (!dateString) return "";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function formatHoursWorked(record, clockInTs, clockOutTs) {
  if (!clockOutTs) return "....";

  if (typeof record?.hoursWorked === "string" && record.hoursWorked.trim()) {
    return record.hoursWorked;
  }

  const start = new Date(clockInTs);
  const end = new Date(clockOutTs);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "—";
  }

  const totalMinutes = Math.max(
    0,
    Math.round((end.getTime() - start.getTime()) / 60000),
  );
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes}min`;
  return `${hours}h ${minutes}min`;
}

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, "...", totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [1, "...", totalPages - 2, totalPages - 1, totalPages];
  }

  return [1, "...", currentPage, "...", totalPages];
}

function getAttendanceFields(record) {

  
  const employeeName =
    record.employee?.fullName ||
    record.employeeName ||
    record.user?.fullName ||
    "—";
  const departmentName =
    record.employee?.department?.name ||
    record.department?.name ||
    record.departmentName ||
    "—";
 const clockInTs =
    record.checkInAt ||
    record.clockInAt ||
    record.clockIn ||
    record.clockInTime ||
    record.checkIn ||
    record.checkInTime;
  const clockOutTs =
    record.checkOutAt ||
    record.clockOutAt ||
    record.clockOut ||
    record.clockOutTime ||
    record.checkOut ||
    record.checkOutTime;

  const dateLabel = formatShortDate(
    record.date || clockInTs || record.createdAt,
  );
  const clockInLabel = formatTime(clockInTs) || "—";
  const clockOutLabel = clockOutTs ? formatTime(clockOutTs) : "....";
  const hoursLabel = formatHoursWorked(record, clockInTs, clockOutTs);
  const isMissingClockOut = Boolean(clockInTs && !clockOutTs);

  return {
    employeeName,
    departmentName,
    dateLabel,
    clockInLabel,
    clockOutLabel,
    hoursLabel,
    isMissingClockOut,
  };
}

function AttendanceStatusBadge({ isMissingClockOut }) {
  if (isMissingClockOut) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] text-[12px] font-medium whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
        Missing clock out
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[12px] font-medium whitespace-nowrap">
      <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
      Present
    </span>
  );
}

function AdminAttendanceTable({
  records = [],
  totalItems = 0,
  currentPage = 1,
  pageSize = 7,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);
  const pages = buildPageNumbers(safePage, totalPages);

  const visibleRecords =
    records.length > pageSize
      ? records.slice((safePage - 1) * pageSize, safePage * pageSize)
      : records;

  return (
    <div>
      {/* Mobile Stacked Cards */}
      <div className="md:hidden bg-white border border-[#E2E8F0] rounded-[12px] divide-y divide-[#E2E8F0] overflow-hidden">
        {visibleRecords.map((record, index) => {
          const {
            employeeName,
            departmentName,
            dateLabel,
            clockInLabel,
            clockOutLabel,
            hoursLabel,
            isMissingClockOut,
          } = getAttendanceFields(record);

          return (
            <div
              key={record.id || index}
              className={`p-4 ${isMissingClockOut ? "bg-[#FFFBEB]" : "bg-white"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#DCE1E7] text-[#334155] text-[12px] font-semibold flex items-center justify-center shrink-0">
                    {getInitials(employeeName)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-[#0F172A] truncate">
                      {employeeName}
                    </p>
                    <p className="text-[12px] text-[#64748B] truncate">
                      {departmentName}
                    </p>
                  </div>
                </div>

                <AttendanceStatusBadge isMissingClockOut={isMissingClockOut} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">
                    Date
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {dateLabel}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">
                    Hours Worked
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {hoursLabel}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">
                    Clock In
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {clockInLabel}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">
                    Clock Out
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {clockOutLabel}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Horizontal Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse min-w-[820px]">
          <thead>
            <tr className="text-left text-[13px] font-semibold text-[#1E293B]">
              <th className="py-3.5 px-4">Employee</th>
              <th className="py-3.5 px-4">Department</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Clock In</th>
              <th className="py-3.5 px-4">Clock Out</th>
              <th className="py-3.5 px-4">Hours Worked</th>
              <th className="py-3.5 px-4 text-right">Status</th>
            </tr>
          </thead>

          <tbody>
            {visibleRecords.map((record, index) => {
              const {
                employeeName,
                departmentName,
                dateLabel,
                clockInLabel,
                clockOutLabel,
                hoursLabel,
                isMissingClockOut,
              } = getAttendanceFields(record);

              const rowBg = isMissingClockOut
                ? "bg-[#FFFBEB]"
                : index % 2 === 0
                  ? "bg-white"
                  : "bg-[#F8FAFC]";

              return (
                <tr key={record.id || index} className={rowBg}>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#DCE1E7] text-[#334155] text-[12px] font-semibold flex items-center justify-center shrink-0">
                        {getInitials(employeeName)}
                      </div>
                      <span className="text-[14px] font-medium text-[#0F172A] whitespace-nowrap">
                        {employeeName}
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155]">
                    {departmentName}
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                    {dateLabel}
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                    {clockInLabel}
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                    {clockOutLabel}
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                    {hoursLabel}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <AttendanceStatusBadge
                      isMissingClockOut={isMissingClockOut}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-[13px] text-[#64748B]">
          Showing {startItem}-{endItem} of {totalItems} records
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange && onPageChange(safePage - 1)}
            className="px-2 py-1 text-[13px] text-[#334155] hover:text-[#0F172A] disabled:text-[#CBD5E1] disabled:cursor-not-allowed cursor-pointer"
          >
            Previous
          </button>

          {pages.map((page, index) =>
            page === "..." ? (
              <span
                key={`ellipsis-${index}`}
                className="w-8 h-8 flex items-center justify-center text-[13px] text-[#64748B]"
              >
                ...
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange && onPageChange(page)}
                className={`w-8 h-8 rounded-[6px] text-[13px] font-medium flex items-center justify-center cursor-pointer ${
                  page === safePage
                    ? "bg-[#1E3247] text-white"
                    : "border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155]"
                }`}
              >
                {page}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange && onPageChange(safePage + 1)}
            className="px-2 py-1 text-[13px] text-[#334155] hover:text-[#0F172A] disabled:text-[#CBD5E1] disabled:cursor-not-allowed cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminAttendanceTable;