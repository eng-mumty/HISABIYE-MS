import { useEffect, useRef, useState } from "react";
import {
  PanelLeft,
  ChevronDown,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";

// "Kafia Hassan" -> "KH", "kafia_hs" -> "KH"
const getInitials = (name = "") =>
  name
    .split(/[\s_.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";

export default function Topbar({ user, onLogout, onToggleSidebar }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close the user menu when clicking anywhere outside it
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
      {/* Opens/closes the sidebar */}
      <button
        onClick={onToggleSidebar}
        title="Toggle sidebar"
        className="rounded-lg p-2 text-ink/70 hover:bg-surface hover:text-ink"
      >
        <PanelLeft size={18} />
      </button>

      {/* User chip + dropdown */}
      <div ref={menuRef} className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 hover:bg-surface"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
            {getInitials(user.name)}
          </span>
          <span className="max-w-[120px] truncate text-sm font-medium text-ink">{user.name}</span>
          <ChevronDown size={14} className={`text-ink/50 transition ${menuOpen ? "rotate-180" : ""}`} />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-white shadow-xl">
            <div className="border-b border-line px-4 py-3">
              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                {user.role === "admin" ? <ShieldCheck size={11} /> : <UserRound size={11} />}
                {user.role}
              </span>
            </div>
            <button
              onClick={onLogout}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}