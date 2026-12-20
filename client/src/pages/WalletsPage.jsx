import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Wallet,
  MoreVertical,
  Search,
  RefreshCw,
  Home,
  ChevronRight,
} from "lucide-react";
import api from "../api/axios";
import WalletModal from "../components/WalletModal";
import ConfirmDialog from "../components/ConfirmDialog";

// Badge style for each wallet type
const typeStyle = {
  Cash: "bg-ink text-white",
  Mobile: "bg-brand text-white",
  Bank: "border border-ink text-ink",
};

export default function WalletsPage({ user }) {
  const isAdmin = user?.role === "admin"; // only admin can delete

  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingWallet, setEditingWallet] = useState(null); // null = adding a new wallet
  const [deletingWallet, setDeletingWallet] = useState(null);
  const [menu, setMenu] = useState(null); // the open Actions menu: { wallet, top, right }
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Get all wallets from the backend
  const fetchWallets = async () => {
    try {
      const res = await api.get("/wallets");
      setWallets(res.data);
      setPageError("");
    } catch (err) {
      setPageError("Could not load wallets. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  // Runs once when the page opens
  useEffect(() => {
    fetchWallets();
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

  const openMenu = (e, wallet) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMenu({ wallet, top: rect.bottom + 4, right: window.innerWidth - rect.right });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchWallets();
    setRefreshing(false);
  };

  // Filter by name, account number, type or creator
  const filteredWallets = wallets.filter((w) => {
    const text = search.trim().toLowerCase();
    return (
      w.name.toLowerCase().includes(text) ||
      w.accountNo.toLowerCase().includes(text) ||
      w.type.toLowerCase().includes(text) ||
      (w.by?.name || "").toLowerCase().includes(text)
    );
  });

  const openAdd = () => {
    setEditingWallet(null);
    setShowModal(true);
  };

  const openEdit = (wallet) => {
    setEditingWallet(wallet);
    setShowModal(true);
  };

  // Called by the modal. Errors are thrown so the modal can show them.
  const handleSave = async (form) => {
    const data = { name: form.name, accountNo: form.accountNo, type: form.type };

    if (editingWallet) {
      await api.put(`/wallets/${editingWallet._id}`, data);
    } else {
      await api.post("/wallets", data);
    }

    setShowModal(false);
    setEditingWallet(null);
    fetchWallets();
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/wallets/${deletingWallet._id}`);
      setDeletingWallet(null);
      fetchWallets();
    } catch (err) {
      setDeletingWallet(null);
      setPageError(err.response?.data?.message || "Could not delete the wallet.");
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-sm text-ink">
        <Home size={16} />
        <ChevronRight size={14} className="text-ink/50" />
        <span className="font-semibold">Wallets</span>
      </nav>

      {pageError && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{pageError}</p>
      )}

      <div className="min-h-[320px] rounded-xl border border-line bg-white shadow-sm">
        {/* Card header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-white">
              <Wallet size={20} />
            </div>
            <h1 className="text-xl font-bold text-ink">Wallets</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/50" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search wallets"
                className="w-56 rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm text-ink outline-none focus:bg-white focus:ring-2 focus:ring-brand"
              />
            </div>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              <Plus size={18} /> Add Wallet
            </button>
            <button
              onClick={handleRefresh}
              aria-label="Refresh"
              className="rounded-lg border border-line bg-white p-2 text-ink hover:bg-surface"
            >
              <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead className="border-b border-line bg-surface">
              <tr className="text-xs uppercase tracking-wider text-ink">
                <th className="w-12 px-5 py-3 font-semibold">#</th>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Account No</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">By</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-sm text-ink">
                    Loading...
                  </td>
                </tr>
              ) : filteredWallets.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-sm text-ink">
                    {wallets.length === 0 ? "No wallets yet." : "No wallets found."}
                  </td>
                </tr>
              ) : (
                filteredWallets.map((wallet, index) => (
                  <tr
                    key={wallet._id}
                    className="border-b border-line last:border-0 hover:bg-brand-soft"
                  >
                    <td className="px-5 py-3 text-sm text-ink/70">{index + 1}</td>
                    <td className="px-5 py-3 text-sm font-semibold text-ink">{wallet.name}</td>
                    <td className="px-5 py-3 text-sm text-ink">{wallet.accountNo}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-semibold uppercase ${typeStyle[wallet.type]}`}
                      >
                        {wallet.type}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-ink">{wallet.by?.name || "—"}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={(e) => openMenu(e, wallet)}
                        className="rounded-lg p-1.5 text-ink hover:bg-line"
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

      {/* Actions menu: Edit (everyone) and Delete (admin only) */}
      {menu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenu(null)} />
          <div
            className="fixed z-50 w-36 rounded-lg border border-line bg-white py-1 shadow-lg"
            style={{ top: menu.top, right: menu.right }}
          >
            <button
              onClick={() => {
                openEdit(menu.wallet);
                setMenu(null);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-surface"
            >
              <Pencil size={15} /> Edit
            </button>
            {isAdmin && (
              <button
                onClick={() => {
                  setDeletingWallet(menu.wallet);
                  setMenu(null);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-brand hover:bg-surface"
              >
                <Trash2 size={15} /> Delete
              </button>
            )}
          </div>
        </>
      )}

      {showModal && (
        <WalletModal
          wallet={editingWallet}
          onClose={() => {
            setShowModal(false);
            setEditingWallet(null);
          }}
          onSave={handleSave}
        />
      )}

      {deletingWallet && (
        <ConfirmDialog
          user={deletingWallet}
          title="Delete Wallet"
          onCancel={() => setDeletingWallet(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}