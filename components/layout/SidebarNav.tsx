import React, { memo, useCallback, useLayoutEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { NavSection } from "@/types/navigation";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
  sections: readonly NavSection[];
  currentPath: string;
  collapsed?: boolean;
  onNavigate?: () => void;
  className?: string;
}

const isRouteActive = (href: string, currentPath: string) =>
  href === "/dashboard" ? currentPath === "/dashboard" : currentPath.startsWith(href);

// Measure layout coordinates ignoring active CSS scale/translate transforms
const measureOffset = (el: HTMLElement, ancestor: HTMLElement) => {
  let top = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { top, height: el.offsetHeight };
};

export const SidebarNav = memo(function SidebarNav({
  sections,
  currentPath,
  collapsed = false,
  onNavigate,
  className,
}: SidebarNavProps) {
  const containerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const activeHrefRef = useRef<string | null>(null);
  const hasPlacedRef = useRef(false);
  const prevCollapsedRef = useRef(collapsed);
  const animatingUntilRef = useRef(0);

  const activeHref = useMemo(() => {
    for (const section of sections) {
      for (const item of section.items) {
        if (isRouteActive(item.href, currentPath)) return item.href;
      }
    }
    return null;
  }, [sections, currentPath]);

  const registerItem = useCallback(
    (href: string) => (el: HTMLAnchorElement | null) => {
      if (el) itemRefs.current.set(href, el);
      else itemRefs.current.delete(href);
    },
    []
  );

  const placeIndicator = useCallback((animate: boolean) => {
    const content = contentRef.current;
    const indicator = indicatorRef.current;
    if (!content || !indicator) return;

    const href = activeHrefRef.current;
    const activeEl = href ? itemRefs.current.get(href) : undefined;
    if (!activeEl) {
      indicator.style.opacity = "0";
      return;
    }

    const { top, height } = measureOffset(activeEl, content);
    if (animate) {
      animatingUntilRef.current = performance.now() + 340;
      indicator.style.transition =
        "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), height 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease";
    } else {
      indicator.style.transition = "none";
    }
    indicator.style.transform = `translate3d(0, ${top}px, 0)`;
    indicator.style.height = `${height}px`;
    indicator.style.opacity = "1";
  }, []);

  // Animate indicator smoothly whenever the active route changes
  useLayoutEffect(() => {
    const prevHref = activeHrefRef.current;
    activeHrefRef.current = activeHref;
    const animate = hasPlacedRef.current && prevHref !== activeHref;
    const collapsedChanged = prevCollapsedRef.current !== collapsed;

    if (collapsedChanged) {
      animatingUntilRef.current = 0;
      placeIndicator(false);
    } else {
      placeIndicator(animate);
    }

    if (activeHref) {
      hasPlacedRef.current = true;
      if (animate) {
        itemRefs.current
          .get(activeHref)
          ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }
  }, [activeHref, collapsed, placeIndicator]);

  // Keep the indicator locked onto the active link during collapse/expand animation
  useLayoutEffect(() => {
    const collapsedChanged = prevCollapsedRef.current !== collapsed;
    prevCollapsedRef.current = collapsed;
    if (!collapsedChanged) return;

    let rafId = 0;
    const stopAt = performance.now() + 360;
    const tick = () => {
      placeIndicator(false);
      if (performance.now() < stopAt) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [collapsed, placeIndicator]);

  // Re-align on viewport/container resizes without cancelling an in-flight slide
  useLayoutEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      if (performance.now() < animatingUntilRef.current) return;
      placeIndicator(false);
    });
    observer.observe(container);
    observer.observe(content);

    return () => observer.disconnect();
  }, [placeIndicator]);

  return (
    <nav
      ref={containerRef}
      aria-label="Dashboard navigation"
      className={cn(
        "flex-1 overflow-y-auto overflow-x-hidden min-h-0 scrollbar-thin scrollbar-thumb-gray-800/50",
        className
      )}
    >
      <div ref={contentRef} className="relative px-3 py-4">
        {/* Smooth sliding active highlight pill & glowing accent bar (outside space-y wrapper) */}
        <div
          ref={indicatorRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 right-3 top-0 z-0 opacity-0 rounded-lg bg-gradient-to-r from-[#FFC800]/15 via-[#FFC800]/8 to-transparent border border-[#FFC800]/30 shadow-[0_0_16px_rgba(255,200,0,0.08)] will-change-transform motion-reduce:!transition-none"
        >
          <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#FFC800] rounded-r-full shadow-[0_0_8px_#FFC800]" />
        </div>

        <div className="relative z-10 space-y-4">
          {sections.map((section, sectionIndex) => (
            <div key={section.title}>
              {sectionIndex > 0 && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "mx-2 h-px bg-white/[0.06] transition-[opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    collapsed
                      ? "lg:opacity-100 lg:mb-3 opacity-0 mb-0"
                      : "opacity-0 mb-0"
                  )}
                />
              )}
              <div
                className={cn(
                  "text-[10px] font-bold tracking-wider text-gray-500 uppercase px-[14px] select-none whitespace-nowrap overflow-hidden transition-[opacity,max-height,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  collapsed
                    ? "lg:opacity-0 lg:max-h-0 lg:mb-0 opacity-100 max-h-5 mb-1.5"
                    : "opacity-100 max-h-5 mb-1.5"
                )}
              >
                {section.title}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.href === activeHref;

                  return (
                    <Link
                      key={item.label}
                      ref={registerItem(item.href)}
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={isActive ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "group relative w-full flex items-center px-[14px] py-2 rounded-lg text-xs font-medium text-left cursor-pointer overflow-hidden border border-transparent transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985] motion-reduce:transition-none",
                        isActive
                          ? "text-[#FFC800] font-semibold"
                          : "text-gray-400 hover:text-gray-100 hover:bg-white/[0.04]"
                      )}
                    >
                      <Icon
                        className={cn(
                          "w-4 h-4 shrink-0 transition-[color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          isActive
                            ? "text-[#FFC800] scale-105"
                            : "text-gray-400 group-hover:text-gray-200 group-hover:translate-x-0.5"
                        )}
                      />
                      <span
                        className={cn(
                          "ml-2.5 whitespace-nowrap overflow-hidden transition-[opacity,transform,max-width,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          collapsed
                            ? "lg:ml-0 lg:opacity-0 lg:-translate-x-2 lg:max-w-0"
                            : "opacity-100 translate-x-0 max-w-[160px]"
                        )}
                      >
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </nav>
  );
});

export default SidebarNav;
