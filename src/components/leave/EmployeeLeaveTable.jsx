import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, MoreHorizontal, X } from "lucide-react";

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

function LeaveStatusBadge({ status }) {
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

  if (normalized === "CANCELLED" || normalized === "CANCELED") {
    return (
      <span className="inline-flex items-center justify-center min-w-[78px] px-3 py-1 rounded-[6px] bg-[#E2E8F0] text-[#475569] text-[12px] font-medium whitespace-nowrap">
        Cancelled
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
  const leaveType =
    request.leaveType?.name || request.leaveTypeName || request.leaveType || "—";
  const startDate = formatDayMonthYear(request.startDate);
  const endDate = formatDayMonthYear(request.endDate);
  const dateSubmitted = formatSubmittedDate(
    request.createdAt || request.submittedAt,
  );

  return { leaveType, startDate, endDate, dateSubmitted };
}

function EmployeeLeaveTable({
  requests = [],
  totalItems = 0,
  currentPage = 1,
  pageSize = 5,
  onPageChange,
  onViewDetails,
  onCancelRequest,
}) {
  const [openMenu, setOpenMenu] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!openMenu) return;

    const handleOutsideClick = (event) => {
      const clickedInsideMenu = menuRef.current?.contains(event.target);
      const clickedTrigger = event.target.closest("[data-leave-action-trigger]");
      if (!clickedInsideMenu && !clickedTrigger) {
        setOpenMenu(null);
      }
    };

    const handleClose = () => setOpenMenu(null);

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("scroll", handleClose, true);
    window.addEventListener("resize", handleClose);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("scroll", handleClose, true);
      window.removeEventListener("resize", handleClose);
    };
  }, [openMenu]);

  const handleToggleMenu = (event, request) => {
    if (openMenu?.request?.id === request.id) {
      setOpenMenu(null);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const openUpward = window.innerHeight - rect.bottom < 120;

    setOpenMenu({
      request,
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      right: window.innerWidth - rect.right,
      openUpward,
    });
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);
  const pages = buildPageNumbers(safePage, totalPages);

  const visibleRequests =
    requests.length > pageSize
      ? requests.slice((safePage - 1) * pageSize, safePage * pageSize)
      : requests;

  const activeMenuRequest = openMenu?.request;
  const isActiveMenuPending =
    String(activeMenuRequest?.status || "").toUpperCase() === "PENDING";

  return (
    <div>
      {/* Mobile Stacked Cards */}
      <div className="md:hidden bg-white border border-[#E2E8F0] rounded-[12px] divide-y divide-[#E2E8F0] overflow-hidden">
        {visibleRequests.map((request, index) => {
          const { leaveType, startDate, endDate, dateSubmitted } =
            getRequestFields(request);
          const isMenuOpen = activeMenuRequest?.id === request.id;

          return (
            <div key={request.id || index} className="p-4 bg-white">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[15px] font-bold text-[#0F172A] truncate">
                    {leaveType}
                  </p>
                  <div className="mt-1.5">
                    <LeaveStatusBadge status={request.status} />
                  </div>
                </div>

                <button
                  type="button"
                  data-leave-action-trigger="true"
                  onClick={(e) => handleToggleMenu(e, request)}
                  aria-label={`Actions for ${leaveType}`}
                  aria-expanded={isMenuOpen}
                  className="w-9 h-8 rounded-[6px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] inline-flex items-center justify-center text-[#1E293B] shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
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
                    Submitted
                  </p>
                  <p className="mt-1 text-[13px] font-medium text-[#0F172A]">
                    {dateSubmitted}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Horizontal Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse min-w-[740px]">
          <thead>
            <tr className="text-left text-[13px] font-semibold text-[#1E293B]">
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
              const { leaveType, startDate, endDate, dateSubmitted } =
                getRequestFields(request);
              const isMenuOpen = activeMenuRequest?.id === request.id;

              return (
                <tr
                  key={request.id || index}
                  className={index % 2 === 0 ? "bg-white" : "bg-[#F8FAFC]"}
                >
                  <td className="py-3.5 px-4 text-[14px] font-medium text-[#0F172A]">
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
                    <LeaveStatusBadge status={request.status} />
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      data-leave-action-trigger="true"
                      onClick={(e) => handleToggleMenu(e, request)}
                      aria-label={`Actions for ${leaveType}`}
                      aria-expanded={isMenuOpen}
                      className="w-10 h-8 rounded-[6px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] inline-flex items-center justify-center text-[#1E293B] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Action Dropdown Menu */}
      {openMenu && (
        <div
          ref={menuRef}
          style={{ top: openMenu.top, right: openMenu.right }}
          className={`fixed z-50 w-48 bg-white border border-[#E2E8F0] rounded-[10px] shadow-md py-1.5 text-left ${
            openMenu.openUpward ? "-translate-y-full" : ""
          }`}
        >
          <button
            type="button"
            onClick={() => {
              const target = activeMenuRequest;
              setOpenMenu(null);
              if (onViewDetails) onViewDetails(target);
            }}
            className="w-full px-3.5 py-2 text-[13px] font-medium text-[#2563EB] hover:bg-[#F8FAFC] flex items-center gap-2.5 cursor-pointer"
          >
            <Eye className="w-4 h-4" strokeWidth={1.75} />
            <span>View Details</span>
          </button>

          {isActiveMenuPending && (
            <button
              type="button"
              onClick={() => {
                const target = activeMenuRequest;
                setOpenMenu(null);
                if (onCancelRequest) onCancelRequest(target);
              }}
              className="w-full px-3.5 py-2 text-[13px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] flex items-center gap-2.5 cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={2} />
              <span>Cancel Request</span>
            </button>
          )}
        </div>
      )}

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

export default EmployeeLeaveTable;