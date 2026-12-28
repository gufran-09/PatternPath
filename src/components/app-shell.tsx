"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Blocks,
  Bookmark,
  CheckCircle2,
  GitBranch,
  LayoutDashboard,
  ListChecks,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/problems", label: "Problems", icon: ListChecks },
  { href: "/data-structures", label: "Data Structures", icon: Blocks },
  { href: "/patterns", label: "Algorithm Patterns", icon: GitBranch },
  { href: "/practice", label: "My Practice", icon: CheckCircle2 },
  { href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
];

const COLLAPSE_KEY = "dsa-explorer-sidebar-collapsed";

function BrandMark() {
  return (
    <div className="h-8 w-8 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center shrink-0 shadow-[var(--shadow-xs)]">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 6h10" />
        <path d="M4 12h16" />
        <path d="M4 18h7" />
        <circle cx="18" cy="6" r="2" fill="currentColor" stroke="none" />
        <circle cx="16" cy="18" r="2" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(COLLAPSE_KEY);
      if (saved === "true") setCollapsed(true);
    } catch {
      // ignore storage restrictions
    }
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_KEY, String(next));
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavLink = (item: NavItem, isCollapsed: boolean, onClick?: () => void) => {
    const Icon = item.icon;
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClick}
        title={isCollapsed ? item.label : undefined}
        className={cn(
          "group relative flex items-center gap-2.5 rounded-lg text-[13px] font-medium transition-colors duration-150",
          isCollapsed ? "justify-center h-9 w-9 mx-auto" : "px-3 py-2",
          active
            ? "bg-[var(--accent-soft)] text-[var(--accent)]"
            : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
        )}
      >
        <Icon
          className={cn(
            "h-[17px] w-[17px] shrink-0 transition-colors",
            active
              ? "text-[var(--accent)]"
              : "text-[var(--text-muted)] group-hover:text-[var(--text-primary)]"
          )}
        />
        {!isCollapsed && <span className="truncate">{item.label}</span>}
      </Link>
    );
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border)] bg-[var(--surface)] z-30 transition-[width] duration-200 ease-out",
          collapsed ? "lg:w-[68px]" : "lg:w-[244px]"
        )}
      >
        <div
          className={cn(
            "h-15 border-b border-[var(--border)] flex items-center shrink-0",
            collapsed ? "justify-center px-2" : "justify-between px-4"
          )}
        >
          <Link href="/" className="flex items-center gap-2.5 min-w-0" title="DSA Explorer">
            <BrandMark />
            {!collapsed && (
              <div className="leading-tight min-w-0">
                <div className="text-sm font-semibold tracking-tight text-[var(--text-primary)] truncate">
                  DSA Explorer
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  Smart Interviews
                </div>
              </div>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Collapse sidebar"
              className="h-7 w-7 rounded-md flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Workspace
            </div>
          )}
          {NAV_ITEMS.map((item) => renderNavLink(item, collapsed))}
        </nav>

        <div
          className={cn(
            "p-3 border-t border-[var(--border)] flex shrink-0",
            collapsed ? "flex-col items-center gap-1.5" : "items-center justify-between"
          )}
        >
          {collapsed ? (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="h-9 w-9 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          ) : (
            <span className="text-xs text-[var(--text-muted)] px-2">Theme</span>
          )}
          <Button
            variant="ghost"
            size={collapsed ? "icon" : "sm"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            title={mounted && theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {mounted && theme === "dark" ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                {!collapsed && <span>Light</span>}
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                {!collapsed && <span>Dark</span>}
              </>
            )}
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 inset-x-0 h-14 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md z-40 flex items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark />
          <div className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            DSA Explorer
          </div>
        </Link>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            {mounted && theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/35 backdrop-blur-[1px] pt-14"
          onClick={() => setMobileOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <nav
            className="bg-[var(--surface)] border-b border-[var(--border)] shadow-[var(--shadow-md)] p-4 space-y-1 max-h-[calc(100vh-3.5rem)] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Workspace
            </div>
            {NAV_ITEMS.map((item) =>
              renderNavLink(item, false, () => setMobileOpen(false))
            )}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main
        className={cn(
          "flex-1 pt-14 lg:pt-0 min-w-0 transition-[padding] duration-200 ease-out",
          collapsed ? "lg:pl-[68px]" : "lg:pl-[244px]"
        )}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
