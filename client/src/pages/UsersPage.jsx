import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Users, MoreVertical, Search, RefreshCw, Home, ChevronRight } from "lucide-react";
import api from "../api/axios";
import UserModal from "../components/UserModal";
import ConfirmDialog from "../components/ConfirmDialog";

// Makes initials from a name: "Ali Hassan" -> "AH"
const getInitials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null); // null = adding a new user
  const [deletingUser, setDeletingUser] = useState(null);
  const [menu, setMenu] = useState(null); // the open Actions menu: { user, top, right }
  const [search, setSearch] = useState(""); // text typed in the search box
  const [refreshing, setRefreshing] = useState(false);

  // Get all users from the backend
  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
      setPageError("");
    } catch (err) {
      setPageError("Could not load users. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  // Runs once when the page opens
  useEffect(() => {
    fetchUsers();
  }, []);

  // Close the Actions menu when the page scrolls or resizes
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [menu]);

  const openMenu = (e, user) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMenu({ user, top: rect.bottom + 4, right: window.innerWidth - rect.right });
  };

  // Reload users from the backend (Refresh button)
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchUsers();
    setRefreshing(false);
  };

  // Filter users by name or username as the person types
  const filteredUsers = users.filter((u) => {
    const text = search.trim().toLowerCase();
    return u.name.toLowerCase().includes(text) || u.username.toLowerCase().includes(text);
  });

  const openAdd = () => {
    setEditingUser(null);
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setShowModal(true);
  };

  // Called by the modal. Errors are thrown so the modal can show them.
  const handleSave = async (form) => {
    const data = {
      name: form.name,
      age: Number(form.age),
      username: form.username,
      role: form.role,
      password: form.password,
    };

    if (editingUser) {
      await api.put(`/users/${editingUser._id}`, data);
    } else {
      await api.post("/users", data);
    }

    setShowModal(false);
    setEditingUser(null);
    fetchUsers(); // refresh the table
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/users/${deletingUser._id}`);
      setDeletingUser(null);
      fetchUsers(); // refresh the table
    } catch (err) {
      setDeletingUser(null);
      setPageError("Could not delete the user.");
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-sm text-[#0B1F3A]">
        <Home size={16} />
        <ChevronRight size={14} className="text-[#0B1F3A]/50" />
        <span className="font-semibold">Users</span>
      </nav>

      {pageError && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{pageError}</p>
      )}

      <div className="min-h-[320px] rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
        {/* Card header: heading + Add User button */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1F3A] text-white">
              <Users size={20} />
            </div>
            <h1 className="text-xl font-bold text-[#0B1F3A]">Users</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0B1F3A]/50" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or username"
                className="w-56 rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] py-2 pl-9 pr-3 text-sm text-[#0B1F3A] outline-none focus:bg-white focus:ring-2 focus:ring-[#FF7900]"
              />
            </div>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-[#FF7900] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              <Plus size={18} /> Add User
            </button>
            <button
              onClick={handleRefresh}
              aria-label="Refresh"
              className="rounded-lg border border-[#E2E8F0] bg-white p-2 text-[#0B1F3A] hover:bg-[#F5F7FA]"
            >
              <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left">
            <thead className="border-b border-[#E2E8F0] bg-[#F5F7FA]">
              <tr className="text-xs uppercase tracking-wider text-[#0B1F3A]">
                <th className="w-12 px-5 py-3 font-semibold">#</th>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Age</th>
                <th className="px-5 py-3 font-semibold">Username</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-sm text-[#0B1F3A]">
                    Loading...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-sm text-[#0B1F3A]">
                    {users.length === 0 ? "No users yet." : "No users found."}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user, index) => (
                  <tr
                    key={user._id}
                    className="border-b border-[#E2E8F0] last:border-0 hover:bg-[#FFF6EE]"
                  >
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]/70">{index + 1}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF7900] text-xs font-bold text-white">
                          {getInitials(user.name)}
                        </div>
                        <span className="text-sm font-semibold text-[#0B1F3A]">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]">{user.age}</td>
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]">{user.username}</td>
                    <td className="px-5 py-3">
                      <span className="rounded-md border border-[#E2E8F0] bg-[#F5F7FA] px-2 py-0.5 text-xs font-semibold uppercase text-[#0B1F3A]">
                        {user.role || "staff"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={(e) => openMenu(e, user)}
                        className="rounded-lg p-1.5 text-[#0B1F3A] hover:bg-[#E2E8F0]"
                        aria-label="Actions"
                      >
                        <MoreVertical size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Actions menu: Edit and Delete */}
      {menu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenu(null)} />
          <div
            className="fixed z-50 w-36 rounded-lg border border-[#E2E8F0] bg-white py-1 shadow-lg"
            style={{ top: menu.top, right: menu.right }}
          >
            <button
              onClick={() => {
                openEdit(menu.user);
                setMenu(null);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#0B1F3A] hover:bg-[#F5F7FA]"
            >
              <Pencil size={15} /> Edit
            </button>
            <button
              onClick={() => {
                setDeletingUser(menu.user);
                setMenu(null);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#FF7900] hover:bg-[#F5F7FA]"
            >
              <Trash2 size={15} /> Delete
            </button>
          </div>
        </>
      )}

      {showModal && (
        <UserModal
          user={editingUser}
          onClose={() => {
            setShowModal(false);
            setEditingUser(null);
          }}
          onSave={handleSave}
        />
      )}

      {deletingUser && (
        <ConfirmDialog
          user={deletingUser}
          onCancel={() => setDeletingUser(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}