import { useState } from "react";
import { X } from "lucide-react";

export default function PaymentModal({ payment, customers, wallets, onClose, onSave }) {
  const isEdit = Boolean(payment);

  const [form, setForm] = useState({
    customer: payment ? payment.customer?._id || "" : "",
    wallet: payment ? payment.wallet?._id || "" : "",
    amount: payment ? String(payment.amount) : "",
    note: payment ? payment.note || "" : "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  // Frontend validation (the backend checks again)
  const validate = () => {
    const newErrors = {};
    if (!form.customer) newErrors.customer = "Customer is required.";
    if (!form.wallet) newErrors.wallet = "Wallet is required.";

    if (form.amount.trim() === "") newErrors.amount = "Amount is required.";
    else if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0)
      newErrors.amount = "Amount must be a number greater than zero.";

    if (form.note.length > 200) newErrors.note = "Note must be 200 characters or less.";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);
    try {
      await onSave(form);
    } catch (err) {
      const data = err.response?.data;
      setErrors(data?.errors || { general: data?.message || "Something went wrong." });
      setSaving(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border bg-[#F5F7FA] px-3 py-2.5 text-sm text-[#0B1F3A] outline-none focus:bg-white focus:ring-2 focus:ring-[#FF7900] ${
      errors[field] ? "border-red-500" : "border-[#E2E8F0]"
    }`;

  const labelClass = "mb-1.5 block text-sm font-semibold text-[#0B1F3A]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/50 p-4 backdrop-blur-sm">
      <div className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0B1F3A]">{isEdit ? "Edit Payment" : "Add Payment"}</h2>
          <button onClick={onClose} className="text-[#0B1F3A]/60 hover:text-[#FF7900]">
            <X size={20} />
          </button>
        </div>
        <p className="mb-5 text-sm text-[#0B1F3A]/70">
          {isEdit ? "Update the details of this payment." : "Fill in the details to add a new payment."}
        </p>

        {errors.general && (
          <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{errors.general}</p>
        )}

        <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
          <div>
            <label className={labelClass}>
              Customer <span className="text-[#FF7900]">*</span>
            </label>
            <select
              name="customer"
              value={form.customer}
              onChange={handleChange}
              className={inputClass("customer")}
            >
              <option value="">select</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.phoneNumber})
                </option>
              ))}
            </select>
            {errors.customer && <p className="mt-1 text-sm text-red-600">{errors.customer}</p>}
          </div>

          <div>
            <label className={labelClass}>
              Wallet <span className="text-[#FF7900]">*</span>
            </label>
            <select
              name="wallet"
              value={form.wallet}
              onChange={handleChange}
              className={inputClass("wallet")}
            >
              <option value="">select</option>
              {wallets.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.name} ({w.type})
                </option>
              ))}
            </select>
            {errors.wallet && <p className="mt-1 text-sm text-red-600">{errors.wallet}</p>}
          </div>

          <div>
            <label className={labelClass}>
              Amount <span className="text-[#FF7900]">*</span>
            </label>
            <input
              name="amount"
              type="number"
              step="0.01"
              inputMode="decimal"
              value={form.amount}
              onChange={handleChange}
              placeholder="e.g. 150.00"
              className={inputClass("amount")}
            />
            {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
          </div>

          <div>
            <label className={labelClass}>Note</label>
            <input
              name="note"
              value={form.note}
              onChange={handleChange}
              placeholder="e.g. Payment for March"
              autoComplete="off"
              className={inputClass("note")}
            />
            {errors.note && <p className="mt-1 text-sm text-red-600">{errors.note}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#FF7900] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}