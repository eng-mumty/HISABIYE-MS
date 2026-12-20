import { useState } from "react";
import { X } from "lucide-react";

const PREFIX = "+252";

export default function CustomerModal({ customer, onClose, onSave }) {
  const isEdit = Boolean(customer);

  const [form, setForm] = useState({
    name: customer ? customer.name : "",
    // show only the part after +252
    phoneNumber: customer ? customer.phoneNumber.replace(/^\+?252/, "").replace(/\D/g, "") : "",
    address: customer ? customer.address : "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  // Phone: digits only, no leading 0 or 252, max 9 digits
  const handlePhoneChange = (e) => {
    let digits = e.target.value.replace(/\D/g, "");
    if (digits.startsWith("252") && digits.length > 9) digits = digits.slice(3);
    if (digits.startsWith("0")) digits = digits.slice(1);
    digits = digits.slice(0, 9);
    setForm({ ...form, phoneNumber: digits });
    setErrors({ ...errors, phoneNumber: "" });
  };

  // Frontend validation (the backend checks again)
  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required.";

    if (!form.phoneNumber) newErrors.phoneNumber = "Phone number is required.";
    else if (form.phoneNumber.length < 7 || form.phoneNumber.length > 9)
      newErrors.phoneNumber = "Enter 7 to 9 digits after +252.";

    if (!form.address.trim()) newErrors.address = "Address is required.";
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
      // save the full number, for example +252611234567
      await onSave({ ...form, phoneNumber: PREFIX + form.phoneNumber });
    } catch (err) {
      const data = err.response?.data;
      setErrors(data?.errors || { general: data?.message || "Something went wrong." });
      setSaving(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:bg-white focus:ring-2 focus:ring-brand ${
      errors[field] ? "border-red-500" : "border-line"
    }`;

  const labelClass = "mb-1.5 block text-sm font-semibold text-ink";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">
            {isEdit ? "Edit Customer" : "Add Customer"}
          </h2>
          <button onClick={onClose} className="text-ink/60 hover:text-brand">
            <X size={20} />
          </button>
        </div>
        <p className="mb-5 text-sm text-ink/70">
          {isEdit
            ? "Update the information of this customer."
            : "Fill in the details to add a new customer."}
        </p>

        {errors.general && (
          <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{errors.general}</p>
        )}

        <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
          <div>
            <label className={labelClass}>
              Name <span className="text-brand">*</span>
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Ali Hassan"
              autoComplete="off"
              className={inputClass("name")}
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label className={labelClass}>
              Phone Number <span className="text-brand">*</span>
            </label>
            <div
              className={`flex items-center overflow-hidden rounded-lg border bg-surface focus-within:bg-white focus-within:ring-2 focus-within:ring-brand ${
                errors.phoneNumber ? "border-red-500" : "border-line"
              }`}
            >
              <span className="select-none border-r border-line bg-line/60 px-3 py-2.5 text-sm font-semibold text-ink">
                {PREFIX}
              </span>
              <input
                name="phoneNumber"
                value={form.phoneNumber}
                onChange={handlePhoneChange}
                inputMode="numeric"
                maxLength={9}
                placeholder="611234567"
                autoComplete="off"
                className="w-full bg-transparent px-3 py-2.5 text-sm text-ink outline-none"
              />
            </div>
            {errors.phoneNumber && <p className="mt-1 text-sm text-red-600">{errors.phoneNumber}</p>}
          </div>

          <div>
            <label className={labelClass}>
              Address <span className="text-brand">*</span>
            </label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="e.g. muqadisho, kaaran"
              autoComplete="off"
              className={inputClass("address")}
            />
            {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}