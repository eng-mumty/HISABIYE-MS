import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Contact,
  MoreVertical,
  Search,
  RefreshCw,
  Home,
  ChevronRight,
} from "lucide-react";
import api from "../api/axios";
import CustomerModal from "../components/CustomerModal";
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

export default function CustomersPage({ user }) {
  const isAdmin = user?.role === "admin"; // only admin can delete

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null); // null = adding a new customer
  const [deletingCustomer, setDeletingCustomer] = useState(null);
  const [menu, setMenu] = useState(null); // the open Actions menu: { customer, top, right }
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Get all customers from the backend
  const fetchCustomers = async () => {
    try {
      const res = await api.get("/customers");
      setCustomers(res.data);
      setPageError("");
    } catch (err) {
      setPageError("Could not load customers. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  // Runs once when the page opens
  useEffect(() => {
    fetchCustomers();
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

  const openMenu = (e, customer) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMenu({ customer, top: rect.bottom + 4, right: window.innerWidth - rect.right });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCustomers();
    setRefreshing(false);
  };

  // Filter by name, phone number or address
  const filteredCustomers = customers.filter((c) => {
    const text = search.trim().toLowerCase();
    return (
      c.name.toLowerCase().includes(text) ||
      c.phoneNumber.toLowerCase().includes(text) ||
      c.address.toLowerCase().includes(text)
    );
  });

  const openAdd = () => {
    setEditingCustomer(null);
    setShowModal(true);
  };

  const openEdit = (customer) => {
    setEditingCustomer(customer);
    setShowModal(true);
  };

  // Called by the modal. Errors are thrown so the modal can show them.
  const handleSave = async (form) => {
    const data = {
      name: form.name,
      phoneNumber: form.phoneNumber,
      address: form.address,
    };

    if (editingCustomer) {
      await api.put(`/customers/${editingCustomer._id}`, data);
    } else {
      await api.post("/customers", data);
    }

    setShowModal(false);
    setEditingCustomer(null);
    fetchCustomers();
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/customers/${deletingCustomer._id}`);
      setDeletingCustomer(null);
      fetchCustomers();
    } catch (err) {
      setDeletingCustomer(null);
      setPageError("Could not delete the customer.");
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-sm text-[#0B1F3A]">
        <Home size={16} />
        <ChevronRight size={14} className="text-[#0B1F3A]/50" />
        <span className="font-semibold">Customers</span>
      </nav>

      {pageError && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{pageError}</p>
      )}

      <div className="min-h-[320px] rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
        {/* Card header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1F3A] text-white">
              <Contact size={20} />
            </div>
            <h1 className="text-xl font-bold text-[#0B1F3A]">Customers</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0B1F3A]/50" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customers"
                className="w-56 rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] py-2 pl-9 pr-3 text-sm text-[#0B1F3A] outline-none focus:bg-white focus:ring-2 focus:ring-[#FF7900]"
              />
            </div>
            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-[#FF7900] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              <Plus size={18} /> Add Customer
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
          <table className="w-full min-w-[620px] text-left">
            <thead className="border-b border-[#E2E8F0] bg-[#F5F7FA]">
              <tr className="text-xs uppercase tracking-wider text-[#0B1F3A]">
                <th className="w-12 px-5 py-3 font-semibold">#</th>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Phone Number</th>
                <th className="px-5 py-3 font-semibold">Address</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-sm text-[#0B1F3A]">
                    Loading...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-sm text-[#0B1F3A]">
                    {customers.length === 0 ? "No customers yet." : "No customers found."}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer, index) => (
                  <tr
                    key={customer._id}
                    className="border-b border-[#E2E8F0] last:border-0 hover:bg-[#FFF6EE]"
                  >
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]/70">{index + 1}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF7900] text-xs font-bold text-white">
                          {getInitials(customer.name)}
                        </div>
                        <span className="text-sm font-semibold text-[#0B1F3A]">{customer.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]">{customer.phoneNumber}</td>
                    <td className="px-5 py-3 text-sm text-[#0B1F3A]">{customer.address}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={(e) => openMenu(e, customer)}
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
                openEdit(menu.customer);
                setMenu(null);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-[#0B1F3A] hover:bg-[#F5F7FA]"
            >
              <Pencil size={15} /> Edit
            </button>
            {isAdmin && (
              <button
                onClick={() => {
                  setDeletingCustomer(menu.customer);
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
        <CustomerModal
          customer={editingCustomer}
          onClose={() => {
            setShowModal(false);
            setEditingCustomer(null);
          }}
          onSave={handleSave}
        />
      )}

      {deletingCustomer && (
        <ConfirmDialog
          user={deletingCustomer}
          title="Delete Customer"
          onCancel={() => setDeletingCustomer(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}