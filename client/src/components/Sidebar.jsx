import { Users, Contact } from "lucide-react";

const items = [
  { key: "users", label: "Users", icon: Users },
  { key: "customers", label: "Customers", icon: Contact },
];

export default function Sidebar({ page, setPage }) {
  return (
    <aside className="bg-[#0B1F3A] text-white md:min-h-screen md:w-64 md:shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FF7900] text-lg font-bold text-white">
          
        </div>
        <h1 className="text-xl font-bold tracking-wide">HISABIYE</h1>
      </div>

      {/* Navigation */}
      <nav className="flex gap-2 p-3 md:flex-col">
        {items.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setPage(key)}
            className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold transition md:w-full ${
              page === key ? "bg-[#FF7900] text-white shadow-sm" : "text-white/80 hover:bg-white/10"
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>
    </aside>
  );
}