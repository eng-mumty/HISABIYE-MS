import { Users } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="bg-[#0B1F3A] text-white md:min-h-screen md:w-64 md:shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FF7900] text-lg font-bold text-white">
          
        </div>
        <h1 className="text-xl font-bold tracking-wide">HISABIYE</h1>
      </div>

      {/* Navigation (only the Users item) */}
      <nav className="p-3">
        <div className="flex items-center gap-3 rounded-lg bg-[#FF7900] px-4 py-2.5 text-sm font-semibold text-white shadow-sm">
          <Users size={18} />
          Users
        </div>
      </nav>
    </aside>
  );
}
