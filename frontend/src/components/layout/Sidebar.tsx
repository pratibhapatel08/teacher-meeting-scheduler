"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiCalendar,
  FiChevronLeft,
  FiHome,
  FiLogOut,
  FiSettings,
  FiUsers,
} from "react-icons/fi";
import { cn } from "../../lib/utils/cn";
import { clearStoredAuth } from "../../lib/auth/token";
import { useAppDispatch } from "../../store/hooks";
import { logout } from "../../store/slices/authSlice";
import { Button } from "../ui/Button";

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
};

const nav: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: <FiHome /> },
  { label: "Meetings", href: "/meetings", icon: <FiCalendar /> },
  { label: "Candidates", href: "/candidates", icon: <FiUsers /> },
  { label: "Settings", href: "/notifications", icon: <FiSettings /> },
];

function SidebarContent({
  collapsed,
  onToggleCollapsed,
  onLogout,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between gap-3 border-b border-(--border) px-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--primary) text-(--primary-fg) shadow-sm shadow-black/10">
            TMS
          </div>
          <AnimatePresence initial={false}>
            {!collapsed ? (
              <motion.div
                key="brand"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                className="min-w-0"
              >
                <div className="truncate text-sm font-semibold">
                  Teacher Meeting Scheduler
                </div>
                <div className="truncate text-xs text-(--muted-fg)">
                  Premium dashboard
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <Button
          variant="ghost"
          className="hidden h-9 w-9 p-0 lg:inline-flex"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <motion.span
            animate={{ rotate: collapsed ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 35 }}
            className="inline-flex"
          >
            <FiChevronLeft />
          </motion.span>
        </Button>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {nav.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-(--muted-fg) hover:bg-slate-900/5 hover:text-(--app-fg) dark:hover:bg-white/10",
              collapsed ? "justify-center" : ""
            )}
          >
            <span className="text-base">{item.icon}</span>
            {!collapsed ? <span className="truncate">{item.label}</span> : null}
          </Link>
        ))}
      </nav>

      <div className="border-t border-(--border) p-3">
        <button
          type="button"
          onClick={onLogout}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-(--muted-fg) hover:bg-slate-900/5 hover:text-(--app-fg) dark:hover:bg-white/10",
            collapsed ? "justify-center" : ""
          )}
          aria-label="Log out"
        >
          <span className="text-base">
            <FiLogOut />
          </span>
          {!collapsed ? <span>Logout</span> : null}
        </button>
      </div>
    </div>
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onMobileClose,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleLogout = () => {
    clearStoredAuth();
    dispatch(logout());
    router.replace("/login");
  };

  return (
    <>
      <aside
        className={cn(
          "hidden h-[calc(100vh-0px)] shrink-0 border-r border-(--border) bg-(--card) lg:block",
          collapsed ? "w-20" : "w-72"
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapsed={onToggleCollapsed}
          onLogout={handleLogout}
        />
      </aside>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            className="fixed inset-0 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={onMobileClose}
              className="absolute inset-0 bg-black/40"
            />

            <motion.aside
              className="absolute left-0 top-0 h-full w-[84%] max-w-xs border-r border-(--border) bg-(--card) shadow-xl shadow-black/10"
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
            >
              <SidebarContent
                collapsed={false}
                onToggleCollapsed={onToggleCollapsed}
                onLogout={handleLogout}
              />
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

