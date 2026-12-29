import React, { memo } from "react";
import Link from "next/link";
import { Bell, Menu } from "lucide-react";
import { Avatar } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

interface HeaderProps {
  title: string;
  pendingCount?: number;
  admin?: { name: string; image?: string };
  onOpenMobileMenu: () => void;
  className?: string;
}

export const Header = memo(function Header({
  title,
  pendingCount = 0,
  admin,
  onOpenMobileMenu,
  className,
}: HeaderProps) {
  return (
    <header
      className={cn(
        "h-16 px-6 lg:px-8 flex items-center justify-between border-b border-white/[0.06] bg-[#0A0B0D]/85 backdrop-blur-xl shrink-0 sticky top-0 z-30 transition-all",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 active:scale-95 transition-all cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* What is waiting for an admin; the dashboard lists it */}
        <Link
          href="/dashboard"
          className="relative cursor-pointer p-2 text-gray-400 hover:text-white hover:bg-white/[0.04] rounded-lg transition-all active:scale-95"
          aria-label={`${pendingCount} items waiting for review`}
        >
          <Bell className="w-4.5 h-4.5" />
          {pendingCount > 0 && (
            <span className="absolute top-0.5 right-0 min-w-4 h-4 px-1 rounded-full bg-[#FFC800] text-black text-[10px] font-black flex items-center justify-center shadow-[0_0_8px_rgba(255,200,0,0.5)]">
              {pendingCount > 99 ? "99+" : pendingCount}
            </span>
          )}
        </Link>

        {/* User Profile Avatar */}
        <Link
          href="/profile"
          aria-label="Admin profile"
        >
          <Avatar name={admin?.name ?? "Admin"} image={admin?.image} />
        </Link>
      </div>
    </header>
  );
});

export default Header;
