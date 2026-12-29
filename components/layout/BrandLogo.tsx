import React, { memo } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  showBadge?: boolean;
  collapsed?: boolean;
}

export const BrandLogo = memo(function BrandLogo({
  className,
  showBadge = true,
  collapsed = false,
}: BrandLogoProps) {
  return (
    <Link
      href="/dashboard"
      className={cn(
        "flex items-center gap-2.5 select-none group min-w-0 overflow-hidden",
        className
      )}
      aria-label="GENB Admin Dashboard"
    >
      <div className="w-8 h-8 shrink-0 rounded-lg bg-[#FFC800] text-black font-black text-sm flex items-center justify-center tracking-tighter shadow-sm transition-transform duration-200 group-hover:scale-105">
        GB
      </div>
      <div
        className={cn(
          "flex items-center gap-2 whitespace-nowrap overflow-hidden transition-[opacity,transform,max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          collapsed
            ? "lg:opacity-0 lg:-translate-x-2 lg:max-w-0 lg:pointer-events-none"
            : "opacity-100 translate-x-0 max-w-[160px]"
        )}
      >
        <span className="text-[#FFC800] font-bold text-sm tracking-wider uppercase">
          GENB
        </span>
        {showBadge && (
          <span className="text-[10px] font-mono font-medium text-gray-400 border border-gray-800 bg-[#14151A] px-1.5 py-0.5 rounded tracking-wider">
            ADMIN
          </span>
        )}
      </div>
    </Link>
  );
});

export default BrandLogo;
