"use client";

import { useState } from "react";
import { FiBell, FiMenu, FiSearch } from "react-icons/fi";
import { cn } from "../../lib/utils/cn";
import { Button } from "../ui/Button";
import { useAppSelector } from "../../store/hooks";
import { NotificationDropdown } from "../notifications/NotificationDropdown";

export function TopNavbar({
  onMobileMenu,
  className,
}: {
  onMobileMenu: () => void;
  className?: string;
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const unreadCount = useAppSelector((s) => s.notifications.unreadCount);
  const user = useAppSelector((s) => s.auth.user);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b border-(--border) bg-(--app-bg)/80 backdrop-blur supports-backdrop-filter:bg-(--app-bg)/60",
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Button
          variant="ghost"
          className="h-10 w-10 p-0 lg:hidden"
          onClick={onMobileMenu}
          aria-label="Open menu"
        >
          <FiMenu />
        </Button>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="hidden items-center gap-2 text-sm font-semibold lg:flex">
            Teacher Meeting Scheduler
          </div>

          <div className="relative ml-auto w-full max-w-md">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-(--muted-fg)" />
            <input
              placeholder="Search…"
              className="h-10 w-full rounded-xl border border-(--border) bg-(--card) pl-9 pr-3 text-sm shadow-sm shadow-black/5 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring) focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
          </div>
        </div>

        <div className="relative">
          <Button
            variant="ghost"
            className="relative h-10 w-10 p-0"
            aria-label="Notifications"
            onClick={() => setDropdownOpen((v) => !v)}
          >
            <FiBell />
            {unreadCount > 0 ? (
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            ) : null}
          </Button>
          <NotificationDropdown open={dropdownOpen} />
        </div>

        {user ? (
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-(--border) bg-(--card)"
            title={user.name}
          >
            {user.profileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.profileImage}
                alt={user.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-sm font-semibold text-(--primary)">
                {user.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        ) : null}
      </div>
    </header>
  );
}

