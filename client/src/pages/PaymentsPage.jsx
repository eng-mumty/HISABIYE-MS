import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Banknote,
  MoreVertical,
  Search,
  RefreshCw,
  Home,
  ChevronRight,
} from "lucide-react";
import api from "../api/axios";
import PaymentModal from "../components/PaymentModal";
import ConfirmDialog from "../components/ConfirmDialog";

// 1500 -> "1,500.00"
const formatMoney = (n) =>
  Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Date in your local time: 2026-12-19
const formatDate = (d) => (d ? new Date(d).toLocaleDateString("en-CA") : "—");

export default function PaymentsPage({ user }) {
  const isAdmin = user?.role === "admin"; // only admin can delete

  const [payments, setPayments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null); // null = adding a new payment
  const [deletingPayment, setDeletingPayment] = useState(null);
  const [menu, setMenu] = useState(null); // the open Actions menu: { payment, top, right }
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Get payments, customers and wallets from the backend
  const fetchData = async () => {
    try {
      const [paymentsRes, customersRes, walletsRes] = await Promise.all([
        api.get("/payments"),
        api.get("/customers"),
        api.get("/wallets"),
      ]);
      setPayments(paymentsRes.data);
      setCustomers(customersRes.data);
      setWallets(walletsRes.data);
      setPageError("");
    } catch (err) {
      setPageError("Could not load payments. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  // Runs once when the page opens
  useEffect(() => {
    fetchData();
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

  const openMenu = (e, payment) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMenu({ payment, top: rect.bottom + 4, right: window.innerWidth - rect.right });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  // Filter by customer, wallet, note or creator
  const filteredPayments = payments.filter((p) => {
    const text = search.trim().toLowerCase();
    return (
      (p.customer?.name || "").toLowerCase().includes(text) ||
      (p.wallet?.name || "").toLowerCase().includes(text) ||
      (p.note || "").toLowerCase().includes(text) ||
      (p.by?.name || "").toLowerCase().includes(text)
    );
  });

  // Total of the rows you see (search for a customer to see his total)
  const total = filteredPayments.reduce((sum, p) => sum + p.amount, 0);

  const openAdd = () => {
    setEditingPayment(null);
    setShowModal(true);
  };

  const openEdit = (payment) => {
    setEditingPayment(payment);
    setShowModal(true);
  };

  // Called by the modal. Errors are thrown so the modal can show them.
  const handleSave = async (form) => {
    const data = {
      customer: form.customer,
      wallet: form.wallet,
      amount: Number(form.amount),
      note: form.note,
    };

    if (editingPayment) {
      await api.put(`/payments/${editingPayment._id}`, data);
    } else {
      await api.post("/payments", data);
    }

    setShowModal(false);
    setEditingPayment(null);
    fetchData();
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/payments/${deletingPayment._id}`);
      setDeletingPayment(null);
      fetchData();
    } catch (err) {
      setDeletingPayment(null);
      setPageError(err.response?.data?.message || "Could not delete the payment.");
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-sm text-[#0B1F3A]">
        <Home size={16} />
        <ChevronRight size={14} className="text-[#0B1F3A]/50" />
        <span className="font-semibold">Payments</span>
      </nav>

      {pageError && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{pageError}</p>
      )}

      {/* Total */}
      <div className="mb-4 max-w-xs rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0B1F3A]/70">
          Total Payments
        </p>
        <p className="mt-1 text-2xl font-bold text-[#0B1F3A]">{formatMoney(total)}</p>
      </div>

      <div className="min-h-[320px] rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
        {/* Card header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1F3A] text-white">
              <Banknote size={20} />
            </div>
            <h1 className="text-xl font-bold text-[#0B1F3A]">Payments</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0B1F3A]/50" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search payments"
                className="w-56 rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] py-2 pl-9 pr-3 text-sm text-[#0B1F3A] outline-none focus:bg-white focus:ring-2 focus:ring-[#FF7900]"
              />
            </div>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-[#FF7900] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              <Plus size={18} /> Add Payment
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
          <table className="w-full min-w-[900px] text-left">
            <thead className="border-b border-[#E2E8F0] bg-[#F5F7FA]">
              <tr className="text-xs uppercase tracking-wider text-[#0B1F3A]">
                <th className="w-12 px-5 py-3 font-semibold">#</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Wallet</th>
                <th className="px-5 py-3 text-right font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Note</th>
                <th className="px-5 py-3 font-semibold">By</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-10 text-center text-sm text-[#0B1F3A]">
                    Loading...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-5 py-10 text-center text-sm text-[#0B1F3A]">
                    {payments.length === 0 ? "No payments yet." : "No payments found."}
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p, index) => (
                  <tr
                    key={p._id}
                    className="border-b border-[#E2E8F0] last:border-0 hover:bg-[#FFF6EE]"
                  >
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]/70">{index + 1}</td>
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]">{formatDate(p.createdAt)}</td>
                    <td className="px-5 py-3 text-sm font-semibold text-[#0B1F3A]">
                      {p.customer?.name || "—"}
                    </td>
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]">
                      {p.wallet ? `${p.wallet.name} (${p.wallet.type})` : "—"}
                    </td>
                    <td className="px-5 py-3 text-right text-sm font-semibold text-[#0B1F3A]">
                      {formatMoney(p.amount)}
                    </td>
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]">{p.note || "—"}</td>
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]">{p.by?.name || "—"}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={(e) => openMenu(e, p)}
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

      {/* Actions menu: Edit (everyone) and Delete (admin only) */}
      {menu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenu(null)} />
          <div
            className="fixed z-50 w-36 rounded-lg border border-[#E2E8F0] bg-white py-1 shadow-lg"
            style={{ top: menu.top, right: menu.right }}
          >
            <button
              onClick={() => {
                openEdit(menu.payment);
                setMenu(null);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#0B1F3A] hover:bg-[#F5F7FA]"
            >
              <Pencil size={15} /> Edit
            </button>
            {isAdmin && (
              <button
                onClick={() => {
                  setDeletingPayment(menu.payment);
                  setMenu(null);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#FF7900] hover:bg-[#F5F7FA]"
              >
                <Trash2 size={15} /> Delete
              </button>
            )}
          </div>
        </>
      )}

      {showModal && (
        <PaymentModal
          payment={editingPayment}
          customers={customers}
          wallets={wallets}
          onClose={() => {
            setShowModal(false);
            setEditingPayment(null);
          }}
          onSave={handleSave}
        />
      )}

      {deletingPayment && (
        <ConfirmDialog
          user={{ name: "this payment" }}
          title="Delete Payment"
          onCancel={() => setDeletingPayment(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}