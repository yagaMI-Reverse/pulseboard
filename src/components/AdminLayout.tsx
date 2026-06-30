import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, CreditCard, Activity, LogOut, Menu } from "lucide-react";
import { useAuth } from "../lib/auth";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/customers", label: "Customers", icon: Users, end: false },
  { to: "/transactions", label: "Transactions", icon: CreditCard, end: false },
];

const titles: Record<string, string> = {
  "/": "Dashboard",
  "/customers": "Customers",
  "/transactions": "Transactions",
};

export default function AdminLayout() {
  const { email, signOut } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const SidebarBody = (
    <>
      <div className="flex items-center gap-2.5 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent">
          <Activity className="h-5 w-5 text-white" />
        </span>
        <span className="font-display text-lg font-bold text-white">PulseBoard</span>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? "bg-primary/15 text-white" : "text-ink-dim hover:bg-panel2 hover:text-white"
              }`
            }
          >
            <n.icon className="h-4.5 w-4.5" />
            {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-line p-3">
        <div className="mb-2 truncate px-2 text-xs text-ink-faint">{email}</div>
        <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-dim transition-colors hover:bg-danger/10 hover:text-danger">
          <LogOut className="h-4.5 w-4.5" /> Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line bg-panel lg:flex">
        {SidebarBody}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-60 flex-col border-r border-line bg-panel">
            {SidebarBody}
          </aside>
        </div>
      )}

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-bg/80 px-5 backdrop-blur-md">
          <button onClick={() => setOpen(true)} className="text-ink lg:hidden" aria-label="Open menu">
            <Menu className="h-6 w-6" />
          </button>
          <h1 className="text-lg font-semibold text-white">{titles[pathname] ?? "PulseBoard"}</h1>
          <span className="ml-auto flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1.5 text-xs text-ink-dim">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-positive" /> Live · Supabase
          </span>
        </header>
        <main className="flex-1 p-5 sm:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
