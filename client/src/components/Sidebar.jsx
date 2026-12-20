
import { NavLink } from "react-router-dom";
import {
  Users,
  Contact,
  LogOut,
  ClipboardList,
  Wallet, // ADDED
  Banknote, // ADDED
  ShieldCheck,
  UserRound,
} from "lucide-react";


const getInitials = (name = "") =>
  name
    .split(/[\s_.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";

const items = [
  { to: "/customers", label: "Customers", icon: Contact },
  { to: "/tasks", label: "Task Manager", icon: ClipboardList },
  { to: "/wallets", label: "Wallets", icon: Wallet }, // ADDED
  { to: "/payments", label: "Payments", icon: Banknote }, // ADDED
  { to: "/users", label: "Users", icon: Users, adminOnly: true },
];

export default function Sidebar({ user, onLogout }) {
  const visibleItems = items.filter(
    (item) => !item.adminOnly || user.role === "admin"
  );

  return (
    <aside className="flex flex-col bg-linear-to-b from-sidebar to-sidebar-deep text-white md:min-h-screen md:w-64 md:shrink-0">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="h-10 w-10 rounded-xl bg-[url(/hirgal-logo.svg)] bg-cover shadow-lg shadow-black/20" />
        <h1 className="text-xl font-bold tracking-wide">HIRGAL</h1>
      </div>

      <nav className="flex flex-wrap gap-2 p-3 md:flex-col">
        {visibleItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold transition md:w-full ${
                isActive
                  ? "bg-white/15 text-white shadow-sm ring-1 ring-white/20"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Profile card + logout */}
      <div className="mt-auto border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3 ring-1 ring-white/15">
          {/* Avatar circle with the user's initials */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-violet-300 to-brand text-sm font-bold text-white ring-2 ring-white/30">
            {getInitials(user.name)}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>

            {/* Role badge: shield for admin, person for staff */}
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-100">
              {user.role === "admin" ? <ShieldCheck size={11} /> : <UserRound size={11} />}
              {user.role}
            </span>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-white/80 transition hover:border-red-400/50 hover:bg-red-500/15 hover:text-white"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </aside>
  );
}