
import { NavLink } from "react-router-dom";
import {
  Users,
  Contact,
  LogOut,
  ClipboardList,
  Wallet, // ADDED
  Banknote, // ADDED
} from "lucide-react";

const items = [
  { to: "/users", label: "Users", icon: Users, adminOnly: true },
  { to: "/customers", label: "Customers", icon: Contact },
  { to: "/tasks", label: "Task Manager", icon: ClipboardList },
  { to: "/wallets", label: "Wallets", icon: Wallet }, // ADDED
  { to: "/payments", label: "Payments", icon: Banknote }, // ADDED
];

export default function Sidebar({ user, onLogout }) {
  const visibleItems = items.filter(
    (item) => !item.adminOnly || user.role === "admin"
  );

  return (
    <aside className="flex flex-col bg-[#0B1F3A] text-white md:min-h-screen md:w-64 md:shrink-0">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FF7900] text-lg font-bold text-white">
          H
        </div>
        <h1 className="text-xl font-bold tracking-wide">HISABIYE</h1>
      </div>

      <nav className="flex flex-wrap gap-2 p-3 md:flex-col">
        {visibleItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold transition md:w-full ${
                isActive
                  ? "bg-[#FF7900] text-white shadow-sm"
                  : "text-white/80 hover:bg-white/10"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-white/10 p-3">
        <div className="mb-2 px-2">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="text-xs uppercase tracking-wide text-white/60">
            {user.role}
          </p>
        </div>

        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold text-white/80 transition hover:bg-white/10"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}