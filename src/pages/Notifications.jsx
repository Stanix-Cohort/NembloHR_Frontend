import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import DashboardHeader from "../layouts/DashboardHeader";
import { EMPLOYEE_NAV_ITEMS } from "../constants/employeeNav";
import { useAuth } from "../context/auth-context";
import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../services/notificationService";
import { getApiErrorMessage } from "../utils/apiError";

import badgeXIcon from "../assets/badge-x.png";
import totalAssetsIcon from "../assets/icon-total-assets.png";
import approvedIcon from "../assets/approved.png";
import newLeaveIcon from "../assets/new-leave.png";

const INITIAL_VISIBLE_COUNT = 7;
const LOAD_MORE_STEP = 7;

function getLocalDayKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getGroupLabel(dateString) {
  if (!dateString) return "Earlier";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "Earlier";

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const key = getLocalDayKey(parsed);
  if (key === getLocalDayKey(today)) return "Today";
  if (key === getLocalDayKey(yesterday)) return "Yesterday";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function formatTimeOnly(dateString) {
  if (!dateString) return "—";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function formatRightDateOrTime(dateString, groupLabel) {
  if (!dateString) return "";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return "";

  if (groupLabel === "Today") {
    return formatTimeOnly(dateString);
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(parsed);
}

function isNotificationRead(item) {
  if (typeof item?.isRead === "boolean") return item.isRead;
  if (typeof item?.read === "boolean") return item.read;
  if (item?.readAt) return true;
  if (String(item?.status || "").toUpperCase() === "READ") return true;
  return false;
}

function getNotificationIcon(item) {
  const combined = [
    item?.type,
    item?.category,
    item?.event,
    item?.title,
    item?.message,
  ]
    .filter(Boolean)
    .join(" ")
    .toUpperCase();

  if (
    combined.includes("DECLIN") ||
    combined.includes("REJECT") ||
    combined.includes("DENIED")
  ) {
    return { src: badgeXIcon, alt: "Declined notification icon" };
  }

  if (combined.includes("ASSET")) {
    return { src: totalAssetsIcon, alt: "Asset notification icon" };
  }

  if (combined.includes("APPROV")) {
    return { src: approvedIcon, alt: "Approved notification icon" };
  }

  return { src: newLeaveIcon, alt: "Leave notification icon" };
}

function getCategoryLabel(item) {
  if (item?.category) return item.category;

  const combined = [item?.type, item?.title, item?.message]
    .filter(Boolean)
    .join(" ")
    .toUpperCase();

  if (combined.includes("ASSET")) return "Asset";
  if (combined.includes("ATTENDANCE") || combined.includes("CLOCK")) {
    return "Attendance";
  }
  if (combined.includes("LEAVE")) return "Leave management";
  return "System";
}

function Notifications() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [serverUnreadCount, setServerUnreadCount] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all"); // "all" | "read" | "unread"
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  const isEmployee = user?.role === "EMPLOYEE";

  useEffect(() => {
    let isMounted = true;

    Promise.allSettled([
      getNotifications({ status: "all", page: 1, limit: 50 }),
      getUnreadNotificationCount(),
    ])
      .then(([listResult, unreadResult]) => {
        if (!isMounted) return;

        if (listResult.status === "fulfilled") {
          const data = listResult.value;
          const list = Array.isArray(data)
            ? data
            : data?.notifications ?? data?.items ?? data?.records ?? [];
          setNotifications(Array.isArray(list) ? list : []);
          setError("");
        } else {
          setError(
            getApiErrorMessage(
              listResult.reason,
              "Unable to load notifications.",
            ),
          );
        }

        if (
          unreadResult.status === "fulfilled" &&
          typeof unreadResult.value === "number"
        ) {
          setServerUnreadCount(unreadResult.value);
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const counts = useMemo(() => {
    const read = notifications.filter((item) => isNotificationRead(item)).length;
    const derivedUnread = notifications.length - read;
    const unread =
      typeof serverUnreadCount === "number" ? serverUnreadCount : derivedUnread;

    return {
      all: notifications.length,
      read,
      unread,
    };
  }, [notifications, serverUnreadCount]);

  const filteredNotifications = useMemo(() => {
    const sorted = [...notifications].sort((a, b) => {
      const tsA = new Date(a.createdAt || a.updatedAt || 0).getTime() || 0;
      const tsB = new Date(b.createdAt || b.updatedAt || 0).getTime() || 0;
      return tsB - tsA;
    });

    if (activeFilter === "read") {
      return sorted.filter((item) => isNotificationRead(item));
    }

    if (activeFilter === "unread") {
      return sorted.filter((item) => !isNotificationRead(item));
    }

    return sorted;
  }, [notifications, activeFilter]);

  const visibleNotifications = useMemo(
    () => filteredNotifications.slice(0, visibleCount),
    [filteredNotifications, visibleCount],
  );

  const groupedSections = useMemo(() => {
    const groups = new Map();

    for (const item of visibleNotifications) {
      const label = getGroupLabel(item.createdAt || item.updatedAt);
      if (!groups.has(label)) {
        groups.set(label, []);
      }
      groups.get(label).push(item);
    }

    return Array.from(groups.entries()).map(([label, items]) => ({
      label,
      items,
    }));
  }, [visibleNotifications]);

  const hasMoreToLoad = filteredNotifications.length > visibleCount;

  const handleMarkAllAsRead = async () => {
    if (isMarkingAll || counts.unread === 0) return;
    setIsMarkingAll(true);

    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, isRead: true, read: true })),
      );
      setServerUnreadCount(0);
      window.dispatchEvent(
        new CustomEvent("notifications-updated", { detail: { unreadCount: 0 } }),
      );
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Unable to mark notifications as read."),
      );
    } finally {
      setIsMarkingAll(false);
    }
  };

  const handleNotificationClick = (item) => {
    if (!isNotificationRead(item)) {
      const nextUnread = Math.max(0, counts.unread - 1);
      window.dispatchEvent(
        new CustomEvent("notifications-updated", {
          detail: { unreadCount: nextUnread },
        }),
      );

      markNotificationAsRead(item.id)
        .then(() => {
          setNotifications((prev) =>
            prev.map((n) =>
              n.id === item.id ? { ...n, isRead: true, read: true } : n,
            ),
          );
          setServerUnreadCount((prev) =>
            typeof prev === "number" ? Math.max(0, prev - 1) : null,
          );
        })
        .catch(() => {
          // Continue navigation even if unread refresh fails
        });
    }

    const combined = [
      item?.type,
      item?.category,
      item?.title,
      item?.message,
    ]
      .filter(Boolean)
      .join(" ")
      .toUpperCase();

    if (combined.includes("ASSET")) {
      navigate(isEmployee ? "/employee/assets" : "/admin/assets");
      return;
    }

    if (combined.includes("LEAVE")) {
      navigate(
        isEmployee ? "/employee/leave-management" : "/admin/leave-management",
      );
      return;
    }

    if (combined.includes("ATTENDANCE") || combined.includes("CLOCK")) {
      navigate(isEmployee ? "/employee/attendance" : "/admin/attendance");
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const filterTabs = [
    { id: "all", label: "All", count: counts.all },
    { id: "read", label: "Read", count: counts.read },
    { id: "unread", label: "Unread", count: counts.unread },
  ];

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
          breadcrumbs={[
            { label: isEmployee ? "Employee" : "Admin" },
            { label: "Notification" },
          ]}
          user={user}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-7">
          <div className="w-full">
            {/* Title & Subtitle */}
            <div>
              <h1 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#0F172A] leading-tight">
                Notification
              </h1>
              <p className="mt-1 text-[13px] font-normal text-[#64748B]">
                Stay updated on important activities
              </p>
            </div>

            {/* Filter Pills & Mark All As Read */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Filter notifications"
                className="flex flex-wrap items-center gap-2.5"
              >
                {filterTabs.map(({ id, label, count }) => {
                  const isActive = activeFilter === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveFilter(id);
                        setVisibleCount(INITIAL_VISIBLE_COUNT);
                      }}
                      className={`h-[36px] px-4 rounded-[10px] text-[13px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30 ${
                        isActive
                          ? "bg-[#1E3247] text-white"
                          : "bg-[#CBD5E1]/70 hover:bg-[#CBD5E1] text-[#334155]"
                      }`}
                    >
                      <span>{label}</span>
                      <span
                        className={`min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] font-medium inline-flex items-center justify-center ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-[#94A3B8]/55 text-[#334155]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleMarkAllAsRead}
                disabled={counts.unread === 0 || isLoading || isMarkingAll}
                className="h-[38px] px-4 rounded-[10px] border border-[#1E3247] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#0F172A] inline-flex items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="w-4 h-4" strokeWidth={2} />
                <span>{isMarkingAll ? "Marking..." : "Mark all as read"}</span>
              </button>
            </div>

            {/* Content */}
            <div className="mt-6">
              {error && (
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
                  <p className="text-[13px]">Loading notifications...</p>
                </div>
              ) : groupedSections.length === 0 ? (
                <div className="bg-white border border-[#E2E8F0] rounded-[12px] px-6 py-20 flex flex-col items-center justify-center text-center min-h-[320px]">
                  <div className="w-12 h-12 rounded-full bg-[#DCE1E7] text-[#1E3247] flex items-center justify-center">
                    <Bell className="w-5 h-5" strokeWidth={1.6} />
                  </div>
                  <h2 className="mt-4 text-[18px] font-bold text-[#0F172A]">
                    {activeFilter === "unread"
                      ? "No unread notifications"
                      : activeFilter === "read"
                        ? "No read notifications yet"
                        : "No notifications yet"}
                  </h2>
                  <p className="mt-1.5 text-[13px] text-[#64748B] max-w-[340px]">
                    Updates on leave requests, asset assignments, and important
                    HR activities will appear here.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-6">
                    {groupedSections.map(({ label, items }) => (
                      <section key={label} aria-label={label}>
                        <h2 className="text-[16px] font-bold text-[#0F172A] mb-3">
                          {label}
                        </h2>

                        <div className="space-y-2.5">
                          {items.map((item, index) => {
                            const isRead = isNotificationRead(item);
                            const { src, alt } = getNotificationIcon(item);
                            const primaryText =
                              item.message || item.title || "Notification";
                            const categoryLabel = getCategoryLabel(item);
                            const timeLabel = formatTimeOnly(
                              item.createdAt || item.updatedAt,
                            );
                            const rightTime = formatRightDateOrTime(
                              item.createdAt || item.updatedAt,
                              label,
                            );

                            return (
                              <button
                                key={item.id || index}
                                type="button"
                                onClick={() => handleNotificationClick(item)}
                                className="w-full text-left bg-[#F1F5F9]/80 hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-[12px] px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-4 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <img
                                    src={src}
                                    alt={alt}
                                    className="w-10 h-10 rounded-full object-contain shrink-0 select-none"
                                  />

                                  {!isRead && (
                                    <span
                                      aria-label="Unread"
                                      className="w-2 h-2 rounded-full bg-[#1E3247] shrink-0"
                                    />
                                  )}

                                  <div className="min-w-0">
                                    <p className="text-[14px] font-medium text-[#0F172A] leading-snug truncate">
                                      {primaryText}
                                    </p>
                                    <p className="mt-0.5 text-[12px] text-[#64748B] truncate">
                                      {categoryLabel} &bull; {timeLabel}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                                  <span className="hidden sm:inline text-[13px] text-[#475569] whitespace-nowrap">
                                    {rightTime}
                                  </span>

                                  <span
                                    className={`min-w-[68px] px-4 py-1.5 rounded-[10px] text-[12px] font-medium text-center whitespace-nowrap ${
                                      isRead
                                        ? "bg-[#CBD5E1]/70 text-[#475569]"
                                        : "bg-[#94A3B8]/55 text-[#0F172A]"
                                    }`}
                                  >
                                    {isRead ? "Read" : "New"}
                                  </span>

                                  <ChevronRight
                                    className="w-4 h-4 text-[#0F172A] shrink-0"
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                  />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    ))}
                  </div>

                  {hasMoreToLoad && (
                    <div className="mt-6 flex justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleCount((prev) => prev + LOAD_MORE_STEP)
                        }
                        className="h-[40px] px-6 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[13px] font-medium text-[#1E3247] inline-flex items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3247]/30"
                      >
                        <span>Load More</span>
                        <ChevronDown className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Notifications;