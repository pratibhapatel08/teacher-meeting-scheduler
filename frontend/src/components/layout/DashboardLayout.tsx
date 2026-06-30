"use client";

import { useCallback, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { toggleSidebarCollapsed } from "../../store/slices/uiSlice";
import { Sidebar } from "./Sidebar";
import { TopNavbar } from "./TopNavbar";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((s) => s.ui.sidebarCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  const onMobileMenu = useCallback(() => setMobileOpen(true), []);
  const onMobileClose = useCallback(() => setMobileOpen(false), []);
  const onToggleCollapsed = useCallback(
    () => dispatch(toggleSidebarCollapsed()),
    [dispatch]
  );

  return (
    <div className="min-h-dvh bg-(--app-bg) text-(--app-fg)">
      <div className="flex">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapsed={onToggleCollapsed}
          mobileOpen={mobileOpen}
          onMobileClose={onMobileClose}
        />

        <div className="min-w-0 flex-1">
          <TopNavbar onMobileMenu={onMobileMenu} />
          <main id="main-content" className="min-w-0">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

