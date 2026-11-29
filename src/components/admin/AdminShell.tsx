import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Award,
  Images,
  Megaphone,
  MessageSquare,
  FileSpreadsheet,
  Settings,
  LogOut,
  Menu,
  ExternalLink,
  Printer,
  IndianRupee,
} from "lucide-react";
import { db } from "@/lib/data";
import { useContactMessages } from "@/lib/data/hooks";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/members", label: "Members", icon: Users, exact: true },
  { to: "/admin/members/new", label: "Add Member", icon: UserPlus, exact: true },
  { to: "/admin/fees", label: "Fees", icon: IndianRupee, exact: false },
  { to: "/admin/committee", label: "Committee", icon: Award, exact: false },
  { to: "/admin/slideshow", label: "Homepage Slideshow", icon: Images, exact: false },
  { to: "/admin/sponsors", label: "Sponsors", icon: Award, exact: false },
  { to: "/admin/services", label: "Services & Welfare Management", icon: Users, exact: false },
  {
    to: "/admin/welfare-announcements",
    label: "Welfare Announcements",
    icon: Megaphone,
    exact: false,
  },
  {
    to: "/admin/assistance",
    label: "Private Assistance Records",
    icon: FileSpreadsheet,
    exact: false,
  },
  { to: "/admin/gallery", label: "Gallery", icon: Images, exact: false },
  { to: "/admin/announcements", label: "Announcements", icon: Megaphone, exact: false },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare, exact: false },
  { to: "/admin/import-export", label: "Import / Export", icon: FileSpreadsheet, exact: false },
  { to: "/admin/registration-form", label: "Blank Form", icon: Printer, exact: false },
  { to: "/admin/settings", label: "Settings", icon: Settings, exact: false },
] as const;

function NavList({ onNavigate, unreadCount }: { onNavigate?: () => void; unreadCount: number }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const isActive = (to: string, exact: boolean) => {
    if (to === "/admin/members")
      return path === "/admin/members" || /^\/admin\/members\/(?!new)/.test(path);
    return exact ? path === to : path.startsWith(to);
  };
  return (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {NAV.map((n) => (
        <Link
          key={n.to}
          to={n.to}
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
            isActive(n.to, n.exact)
              ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-card"
              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          )}
        >
          <n.icon className="size-[18px]" />
          <span className="flex-1 whitespace-normal">{n.label}</span>
          {n.to === "/admin/messages" && unreadCount > 0 && (
            <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-navy">
              {unreadCount}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}

export function AdminShell() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const messages = useContactMessages();
  const unreadCount = (messages.data ?? []).filter((m) => m.status === "unread").length;

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await db.auth.signOut();
    navigate({ to: "/admin/login", replace: true });
  }

  const sidebarBody = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4">
      <Link to="/admin" onClick={onNavigate} className="px-1 pt-2">
        <Logo tone="light" compact />
      </Link>
      <NavList unreadCount={unreadCount} {...(onNavigate ? { onNavigate } : {})} />
      <div className="mt-auto space-y-1 border-t border-sidebar-border pt-4">
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <ExternalLink className="size-[18px]" /> View website
        </Link>
        <button
          onClick={() => void signOut()}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <LogOut className="size-[18px]" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-muted/40 print:bg-card">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-sidebar lg:block print:hidden">
        {sidebarBody()}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-card px-4 lg:hidden print:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open admin menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-none bg-sidebar p-0">
              <SheetTitle className="sr-only">Admin menu</SheetTitle>
              {sidebarBody(() => setOpen(false))}
            </SheetContent>
          </Sheet>
          <Logo compact />
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
