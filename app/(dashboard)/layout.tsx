"use client";

import React, { useState, useCallback, useSyncExternalStore } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { authCall, useApi } from "@/lib/api";
import type { DashboardStats } from "@/types/api";
import { toast } from "sonner";

const SIDEBAR_STORAGE_KEY = "genb_sidebar_collapsed";
const sidebarListeners = new Set<() => void>();
const subscribeSidebar = (listener: () => void) => {
  sidebarListeners.add(listener);
  return () => {
    sidebarListeners.delete(listener);
  };
};
const readSidebarCollapsed = () => {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};
const writeSidebarCollapsed = (next: boolean) => {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
  } catch {
    // ignore storage errors in private/restricted browsers
  }
  sidebarListeners.forEach((listener) => listener());
};

// [list page title, detail page title]
const TITLES: Record<string, [string, string?]> = {
  dashboard: ["Dashboard"],
  users: ["Users", "User Details"],
  verifications: ["Bionic Verifications", "Review Verification"],
  pioneers: ["Pioneers", "Pioneer Details"],
  products: ["Bionic Products", "Product Details"],
  submissions: ["Submissions", "Review Submission"],
  subscriptions: ["Subscriptions"],
  polls: ["Polls", "Poll Results"],
  community: ["Community", "Meetup Details"],
  content: ["Content"],
  reports: ["Reports"],
  "contact-genb": ["Contact GENB", "Contact Message"],
  notifications: ["Notifications"],
  settings: ["Settings"],
  profile: ["Admin Profile"],
  "admin-profile": ["Admin Profile"],
};
const titleOf = (pathname: string) => {
  const [, section, id] = pathname.split("/");
  const [list, detail] = TITLES[section] ?? ["Dashboard"];
  return (id && detail) || list;
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isSidebarCollapsed = useSyncExternalStore(
    subscribeSidebar,
    readSidebarCollapsed,
    () => false
  );

  const pageTitle = titleOf(pathname);
  const { data: admin } = useApi<{ name: string; image?: string }>("/user/profile");
  const { data: stats } = useApi<DashboardStats>("/admin/stats");
  const waiting = stats && Object.values(stats.pending).reduce((sum, n) => sum + n, 0);

  const handleOpenMobileMenu = useCallback(() => setIsMobileMenuOpen(true), []);
  const handleCloseMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);
  const handleToggleSidebar = useCallback(
    () => writeSidebarCollapsed(!readSidebarCollapsed()),
    []
  );

  const handleLogout = useCallback(async () => {
    try {
      await authCall("logout");
      router.push("/login");
    } catch (error) {
      toast.error((error as Error).message);
    }
  }, [router]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#0A0B0D] text-gray-100 flex antialiased font-sans">
      {/* Sidebar with sticky height and pinned bottom */}
      <Sidebar
        isOpen={isMobileMenuOpen}
        isCollapsed={isSidebarCollapsed}
        currentPath={pathname}
        onClose={handleCloseMobileMenu}
        onToggleCollapse={handleToggleSidebar}
        admin={admin}
        onLogout={handleLogout}
      />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden bg-[#0A0B0D]">
        <Header
          title={pageTitle}
          pendingCount={waiting}
          admin={admin}
          onOpenMobileMenu={handleOpenMobileMenu}
        />

        <main className="flex-1 overflow-y-auto px-6 lg:px-8 py-5">
          {children}
        </main>
      </div>
    </div>
  );
}