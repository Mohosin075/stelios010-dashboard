import React, { memo } from "react";
import { ChevronLeft, X } from "lucide-react";
import { DASHBOARD_NAV_SECTIONS } from "@/constants/navigation";
import { BrandLogo } from "./BrandLogo";
import { SidebarNav } from "./SidebarNav";
import { UserProfile } from "./UserProfile";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen: boolean;
  isCollapsed?: boolean;
  currentPath: string;
  onClose: () => void;
  onToggleCollapse?: () => void;
  admin?: { name: string; image?: string };
  onLogout: () => void;
  className?: string;
}

export const Sidebar = memo(function Sidebar({
  isOpen,
  isCollapsed = false,
  currentPath,
  onClose,
  onToggleCollapse,
  admin,
  onLogout,
  className,
}: SidebarProps) {
  return (
    <>
      {/* Mobile Drawer Backdrop with smooth fade */}
      <div
        aria-hidden={!isOpen}
        onClick={onClose}
        className={cn(
          "fixed inset-0 bg-black/75 z-40 lg:hidden backdrop-blur-xs transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
      />

      {/* Fixed Full-Height Sidebar Container */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 h-screen w-60 bg-[#0D0E12] border-r border-[#191B22] flex flex-col justify-between shrink-0 transform transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,width] lg:relative lg:z-40 lg:translate-x-0 motion-reduce:transition-none",
          isCollapsed ? "lg:w-[68px]" : "lg:w-60",
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full",
          className
        )}
      >
        {/* Desktop Collapse / Expand Toggle on Sidebar Border */}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:flex items-center justify-center absolute -right-3 top-[52px] z-50 w-6 h-6 rounded-full bg-[#14161C] border border-[#262934] text-gray-400 hover:text-[#FFC800] hover:border-[#FFC800]/40 hover:bg-[#1A1D25] shadow-[0_2px_10px_rgba(0,0,0,0.5)] cursor-pointer transition-[color,border-color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 motion-reduce:transition-none"
          >
            <ChevronLeft
              className={cn(
                "w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                isCollapsed ? "rotate-180" : "rotate-0"
              )}
            />
          </button>
        )}

        {/* Top Header with Brand */}
        <div className="h-16 flex items-center justify-between px-[18px] border-b border-[#191B22]/70 shrink-0 overflow-hidden">
          <BrandLogo collapsed={isCollapsed} />
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-white p-1 shrink-0"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Nav Item Area */}
        <SidebarNav
          sections={DASHBOARD_NAV_SECTIONS}
          currentPath={currentPath}
          collapsed={isCollapsed}
          onNavigate={onClose}
        />

        {/* Pinned Bottom User & Logout Actions */}
        <UserProfile
          name={admin?.name}
          collapsed={isCollapsed}
          onLogout={onLogout}
        />
      </aside>
    </>
  );
});

export default Sidebar;
