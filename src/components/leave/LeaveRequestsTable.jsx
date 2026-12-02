import { ChevronLeft, ChevronRight } from "lucide-react";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDayMonthYear(dateString) {
  if (!dateString) return "—";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "—";

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(
    parsed,
  );
  const year = parsed.getFullYear();

  return `${day} ${month} ${year}`;
}

function formatSubmittedDate(dateString) {
  if (!dateString) return "—";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "—";

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(
    parsed,
  );
  const year = parsed.getFullYear();

  return `${day} ${month}, ${year}`;
}

function LeaveRequestStatusBadge({ status }) {
  const normalized = String(status || "PENDING").toUpperCase();

  if (normalized === "APPROVED") {
    return (
      <span className="inline-flex items-center justify-center min-w-[78px] px-3 py-1 rounded-[6px] bg-[#DCFCE7] text-[#15803D] text-[12px] font-medium whitespace-nowrap">
        Approved
      </span>
    );
  }

  if (normalized === "DECLINED" || normalized === "REJECTED") {
    return (
      <span className="inline-flex items-center justify-center min-w-[78px] px-3 py-1 rounded-[6px] bg-[#FEE2E2] text-[#B91C1C] text-[12px] font-medium whitespace-nowrap">
        Declined
      </span>
    );
  }

  return (
    <span className="inline-flex items-center justify-center min-w-[78px] px-3 py-1 rounded-[6px] bg-[#FEF3C7] text-[#B45309] text-[12px] font-medium whitespace-nowrap">
      Pending
    </span>
  );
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

function getRequestFields(request) {
  const employeeName =
    request.employee?.fullName ||
    request.employeeName ||
    request.user?.fullName ||
    "—";
  const leaveType =
    request.leaveType?.name || request.leaveTypeName || request.leaveType || "—";
  const startDate = formatDayMonthYear(request.startDate);
  const endDate = formatDayMonthYear(request.endDate);
  const dateSubmitted = formatSubmittedDate(
    request.createdAt || request.submittedAt,
  );

  return { employeeName, leaveType, startDate, endDate, dateSubmitted };
}

function LeaveRequestsTable({
  requests = [],
  totalItems = 0,
  currentPage = 1,
  pageSize = 7,
  onPageChange,
  onViewDetails,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);
  const pages = buildPageNumbers(safePage, totalPages);

  const visibleRequests =
    requests.length > pageSize
      ? requests.slice((safePage - 1) * pageSize, safePage * pageSize)
      : requests;

  return (
    <div>
      {/* Mobile Stacked Cards */}
      <div className="md:hidden bg-white border border-[#E2E8F0] rounded-[12px] divide-y divide-[#E2E8F0] overflow-hidden">
        {visibleRequests.map((request, index) => {
          const {
            employeeName,
            leaveType,
            startDate,
            endDate,
            dateSubmitted,
          } = getRequestFields(request);

          return (
            <div key={request.id || index} className="p-4 bg-white">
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
                      {leaveType}
                    </p>
                  </div>
                </div>

                <LeaveRequestStatusBadge status={request.status} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">
                    Start Date
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {startDate}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">
                    End Date
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {endDate}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">
                    Date Submitted
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {dateSubmitted}
                  </p>
                </div>

                <div className="flex items-end justify-end">
                  <button
                    type="button"
                    onClick={() => onViewDetails?.(request)}
                    className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    View Details
                  </button>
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
              <th className="py-3.5 px-4">Leave Type</th>
              <th className="py-3.5 px-4">Start Date</th>
              <th className="py-3.5 px-4">End Date</th>
              <th className="py-3.5 px-4">Date Submitted</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {visibleRequests.map((request, index) => {
              const {
                employeeName,
                leaveType,
                startDate,
                endDate,
                dateSubmitted,
              } = getRequestFields(request);

              return (
                <tr
                  key={request.id || index}
                  className={index % 2 === 0 ? "bg-white" : "bg-[#F8FAFC]"}
                >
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
                    {leaveType}
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                    {startDate}
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                    {endDate}
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                    {dateSubmitted}
                  </td>

                  <td className="py-3.5 px-4">
                    <LeaveRequestStatusBadge status={request.status} />
                  </td>

                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewDetails?.(request)}
                      className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline cursor-pointer focus:outline-none focus-visible:underline"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-[13px] text-[#475569]">
          Showing {startItem}-{endItem} of {totalItems} requests
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange && onPageChange(safePage - 1)}
            aria-label="Previous page"
            className="w-8 h-8 rounded-[6px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] flex items-center justify-center text-[#334155] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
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
            aria-label="Next page"
            className="w-8 h-8 rounded-[6px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] flex items-center justify-center text-[#334155] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default LeaveRequestsTable;