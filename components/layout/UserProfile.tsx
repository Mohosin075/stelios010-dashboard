import React, { memo } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { initialsOf } from "@/lib/format";
import { cn } from "@/lib/utils";

interface UserProfileProps {
  name?: string;
  onLogout: () => void;
  collapsed?: boolean;
  className?: string;
}

export const UserProfile = memo(function UserProfile({
  name = "Admin",
  onLogout,
  collapsed = false,
  className,
}: UserProfileProps) {
  return (
    <div
      className={cn(
        "px-3 py-3.5 border-t border-[#1C1E26] space-y-2 shrink-0 bg-[#0D0E12] overflow-hidden",
        className
      )}
    >
      {/* Admin User Info */}
      <Link
        href="/profile"
        title={collapsed ? name : undefined}
        className="flex items-center gap-2.5 px-[10px] py-1.5 rounded-lg text-xs font-medium text-gray-300 hover:text-white hover:bg-white/[0.04] transition-colors duration-200 cursor-pointer select-none overflow-hidden"
      >
        <div className="w-6 h-6 shrink-0 rounded-full bg-[#201D10] text-[#FFC800] border border-[#FFC800]/30 flex items-center justify-center font-bold text-[10px]">
          {initialsOf(name)}
        </div>
        <span
          className={cn(
            "text-gray-200 font-medium whitespace-nowrap overflow-hidden text-ellipsis transition-[opacity,transform,max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            collapsed
              ? "lg:opacity-0 lg:-translate-x-2 lg:max-w-0"
              : "opacity-100 translate-x-0 max-w-[160px]"
          )}
        >
          {name}
        </span>
      </Link>

      {/* Log Out Action */}
      <button
        type="button"
        onClick={onLogout}
        id="sidebar-logout-button"
        title={collapsed ? "Log Out" : undefined}
        aria-label="Log Out"
        className="w-full flex items-center gap-2.5 px-[10px] py-2 rounded-lg text-xs font-medium text-gray-400 hover:text-white hover:bg-white/[0.04] transition-colors duration-200 cursor-pointer group overflow-hidden"
      >
        <div className="w-6 h-6 shrink-0 rounded bg-[#0A2533] border border-[#0284C7]/40 text-[#38BDF8] flex items-center justify-center group-hover:border-[#38BDF8] transition-colors duration-200">
          <LogOut className="w-3 h-3" />
        </div>
        <span
          className={cn(
            "group-hover:text-gray-100 whitespace-nowrap overflow-hidden transition-[opacity,transform,max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            collapsed
              ? "lg:opacity-0 lg:-translate-x-2 lg:max-w-0"
              : "opacity-100 translate-x-0 max-w-[160px]"
          )}
        >
          Log Out
        </span>
      </button>
    </div>
  );
});

export default UserProfile;
