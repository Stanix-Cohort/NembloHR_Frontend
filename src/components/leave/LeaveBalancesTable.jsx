import { ChevronLeft, ChevronRight } from "lucide-react";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDays(value) {
  const count = Number(value ?? 0);
  if (Number.isNaN(count)) return "—";
  return `${count} ${count === 1 ? "day" : "days"}`;
}

function RemainingPill({ days }) {
  const count = Number(days ?? 0);
  const isEmpty = !Number.isNaN(count) && count <= 0;

  return (
    <span
      className={`inline-flex items-center justify-center min-w-[74px] px-3 py-1 rounded-[6px] text-[12px] font-medium whitespace-nowrap ${
        isEmpty
          ? "bg-[#FEE2E2] text-[#B91C1C]"
          : "bg-[#DCFCE7] text-[#15803D]"
      }`}
    >
      {formatDays(count)}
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

function getBalanceFields(item) {
  const employeeName =
    item.employee?.fullName || item.employeeName || item.user?.fullName || "—";
  const departmentName =
    item.employee?.department?.name ||
    item.department?.name ||
    item.departmentName ||
    "—";
  const leaveType =
    item.leaveType?.name || item.leaveTypeName || item.leaveType || "—";
  const totalEntitlement = item.totalEntitlement ?? item.entitlement ?? 0;
  const used = item.used ?? item.daysUsed ?? 0;
  const remaining =
    item.remaining ?? item.daysRemaining ?? Math.max(0, totalEntitlement - used);

  return {
    employeeName,
    departmentName,
    leaveType,
    totalEntitlement,
    used,
    remaining,
  };
}

function LeaveBalancesTable({
  balances = [],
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

  const visibleBalances =
    balances.length > pageSize
      ? balances.slice((safePage - 1) * pageSize, safePage * pageSize)
      : balances;

  return (
    <div>
      {/* Mobile Stacked Cards */}
      <div className="md:hidden bg-white border border-[#E2E8F0] rounded-[12px] divide-y divide-[#E2E8F0] overflow-hidden">
        {visibleBalances.map((item, index) => {
          const {
            employeeName,
            departmentName,
            leaveType,
            totalEntitlement,
            used,
            remaining,
          } = getBalanceFields(item);

          return (
            <div key={item.id || index} className="p-4 bg-white">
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

                <RemainingPill days={remaining} />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">
                    Leave Type
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {leaveType}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">
                    Entitlement
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {formatDays(totalEntitlement)}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#64748B]">
                    Used
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {formatDays(used)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Horizontal Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse min-w-[780px]">
          <thead>
            <tr className="text-left text-[13px] font-semibold text-[#1E293B]">
              <th className="py-3.5 px-4">Employee</th>
              <th className="py-3.5 px-4">Department</th>
              <th className="py-3.5 px-4">Leave Type</th>
              <th className="py-3.5 px-4">Total Entitlement</th>
              <th className="py-3.5 px-4">Used</th>
              <th className="py-3.5 px-4">Remaining</th>
            </tr>
          </thead>

          <tbody>
            {visibleBalances.map((item, index) => {
              const {
                employeeName,
                departmentName,
                leaveType,
                totalEntitlement,
                used,
                remaining,
              } = getBalanceFields(item);

              return (
                <tr
                  key={item.id || index}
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
                    {departmentName}
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155]">
                    {leaveType}
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                    {formatDays(totalEntitlement)}
                  </td>

                  <td className="py-3.5 px-4 text-[13px] text-[#334155] whitespace-nowrap">
                    {formatDays(used)}
                  </td>

                  <td className="py-3.5 px-4">
                    <RemainingPill days={remaining} />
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
          Showing {startItem}-{endItem} of {totalItems} records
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

export default LeaveBalancesTable;