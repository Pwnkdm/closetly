"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Calendar,
  Layers,
  LogOut,
  Settings,
  Shirt,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/shared/logo";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const PRIMARY_NAV = [
  { label: "Today", href: "/dashboard", icon: Sun },
  { label: "Wardrobe", href: "/wardrobe", icon: Shirt },
  { label: "Stylist", href: "/stylist", icon: Sparkles },
  { label: "Planner", href: "/planner", icon: Calendar },
  { label: "Outfits", href: "/outfits", icon: Layers },
] as const;

const SECONDARY_NAV = [
  { label: "Insights", href: "/insights", icon: BarChart3 },
  { label: "Profile", href: "/profile", icon: User },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

interface AppShellProps {
  userName: string | null;
  userEmail: string;
  children: React.ReactNode;
}

export function AppShell({ userName, userEmail, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Could not sign out. Please try again.");
      return;
    }
    toast.success("Signed out.");
    router.push("/login");
    router.refresh();
  }

  const displayName = userName || userEmail.split("@")[0] || "Member";

  return (
    <div className="flex min-h-dvh bg-ivory">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-white/85 lg:flex">
        <div className="flex h-16 items-center border-b border-border px-6">
          <Logo href="/dashboard" />
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 space-y-6 p-4">
          <div className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-medium uppercase tracking-[0.14em] text-taupe">
              Wardrobe
            </p>
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors",
                    active
                      ? "bg-charcoal text-ivory font-medium"
                      : "text-muted-text hover:bg-beige/70 hover:text-charcoal"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="space-y-1 border-t border-border pt-4">
            <p className="px-3 pb-1 text-[10px] font-medium uppercase tracking-[0.14em] text-taupe">
              Personal
            </p>
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors",
                    active
                      ? "bg-beige text-charcoal font-medium"
                      : "text-muted-text hover:bg-beige/60 hover:text-charcoal"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-border p-4">
          <div className="mb-3 truncate px-2">
            <p className="truncate text-sm font-medium text-charcoal">
              {displayName}
            </p>
            <p className="truncate text-xs text-muted-text">{userEmail}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-10 w-full items-center gap-2.5 rounded-md px-2 text-xs font-medium text-muted-text transition-colors hover:bg-beige/70 hover:text-charcoal cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-ivory/95 px-4 backdrop-blur-md lg:hidden">
          <Logo href="/dashboard" className="text-xl" />
          <div className="flex items-center gap-1">
            <Link
              href="/insights"
              aria-label="Wardrobe insights"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full text-charcoal transition-colors hover:bg-beige",
                isActive("/insights") && "bg-beige"
              )}
            >
              <BarChart3 className="h-4 w-4" strokeWidth={1.7} />
            </Link>
            <Link
              href="/profile"
              aria-label="Profile and preferences"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full text-charcoal transition-colors hover:bg-beige",
                isActive("/profile") && "bg-beige"
              )}
            >
              <User className="h-4 w-4" strokeWidth={1.7} />
            </Link>
            <Link
              href="/settings"
              aria-label="Account settings"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full text-charcoal transition-colors hover:bg-beige",
                isActive("/settings") && "bg-beige"
              )}
            >
              <Settings className="h-4 w-4" strokeWidth={1.7} />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors",
                  active ? "text-charcoal" : "text-taupe hover:text-charcoal"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                    active && "bg-olive-soft text-olive-dark"
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2 : 1.6} />
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
