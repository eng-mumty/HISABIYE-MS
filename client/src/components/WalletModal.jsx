import { useState } from "react";
import { X } from "lucide-react";

const TYPES = ["Cash", "Mobile", "Bank"];

export default function WalletModal({ wallet, onClose, onSave }) {
  const isEdit = Boolean(wallet);

  const [form, setForm] = useState({
    name: wallet ? wallet.name : "",
    accountNo: wallet ? wallet.accountNo : "",
    type: wallet ? wallet.type : "",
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
    if (!form.name.trim()) newErrors.name = "Name is required.";
    if (!form.accountNo.trim()) newErrors.accountNo = "Account No is required.";
    if (!form.type) newErrors.type = "Type is required.";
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
          <h2 className="text-lg font-bold text-[#0B1F3A]">{isEdit ? "Edit Wallet" : "Add Wallet"}</h2>
          <button onClick={onClose} className="text-[#0B1F3A]/60 hover:text-[#FF7900]">
            <X size={20} />
          </button>
        </div>
        <p className="mb-5 text-sm text-[#0B1F3A]/70">
          {isEdit ? "Update the details of this wallet." : "Fill in the details to add a new wallet."}
        </p>

        {errors.general && (
          <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{errors.general}</p>
        )}

        <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
          <div>
            <label className={labelClass}>
              Name <span className="text-[#FF7900]">*</span>
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Main Cash"
              autoComplete="off"
              className={inputClass("name")}
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label className={labelClass}>
              Account No <span className="text-[#FF7900]">*</span>
            </label>
            <input
              name="accountNo"
              value={form.accountNo}
              onChange={handleChange}
              placeholder="e.g. 611234567"
              autoComplete="off"
              className={inputClass("accountNo")}
            />
            {errors.accountNo && <p className="mt-1 text-sm text-red-600">{errors.accountNo}</p>}
          </div>

          <div>
            <label className={labelClass}>
              Type <span className="text-[#FF7900]">*</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setForm({ ...form, type: t });
                    setErrors({ ...errors, type: "" });
                  }}
                  className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                    form.type === t
                      ? "border-[#FF7900] bg-[#FF7900] text-white"
                      : "border-[#E2E8F0] bg-[#F5F7FA] text-[#0B1F3A] hover:border-[#FF7900]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type}</p>}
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
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Wallet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}