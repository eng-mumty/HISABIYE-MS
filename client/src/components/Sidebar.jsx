import { NavLink } from "react-router-dom";
import {
  Users,
  Contact,
  ClipboardList,
  Wallet,
  Banknote,
} from "lucide-react";

const items = [
  { to: "/customers", label: "Customers", icon: Contact },
  { to: "/tasks", label: "Task Manager", icon: ClipboardList },
  { to: "/wallets", label: "Wallets", icon: Wallet },
  { to: "/payments", label: "Payments", icon: Banknote },
  { to: "/users", label: "Users", icon: Users, adminOnly: true },
];

// collapsed  = desktop: show icons only
// mobileOpen = phone: the sidebar slides in over the page
export default function Sidebar({ user, collapsed, mobileOpen, onClose }) {
  const visibleItems = items.filter(
    (item) => !item.adminOnly || user.role === "admin"
  );

  return (
    <>
      {/* Dark background behind the sidebar on phones; click it to close */}
      {mobileOpen && (
        <div onClick={onClose} className="fixed inset-0 z-30 bg-black/40 md:hidden" />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-sidebar-deep text-white transition-all duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:w-[72px]" : "md:w-60"}`}
      >
        {/* Logo + name + small subtitle */}
        <div className="flex h-14 items-center gap-3 border-b border-white/10 px-4">
          <div className="h-8 w-8 shrink-0 rounded-lg bg-[url(/hirgal-logo.svg)] bg-cover" />
          {!collapsed && (
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-wide">HIRGAL</p>
              <p className="text-[10px] font-medium uppercase tracking-widest text-white/50">
                Task Manager
              </p>
            </div>
          )}
        </div>

        {/* Menu */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {visibleItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                  collapsed ? "md:justify-center" : ""
                } ${
                  isActive
                    ? "bg-brand text-white shadow-md shadow-black/20"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={16} className="shrink-0" />
              <span className={collapsed ? "md:hidden" : ""}>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer line */}
        {!collapsed && (
          <p className="border-t border-white/10 px-4 py-4 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-violet-300/70">
           
          </p>
        )}
      </aside>
    </>
  );
}