
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import api from "../api/axios";

export default function TaskModal({ task, onClose, onSave }) {
  const isEdit = Boolean(task);

  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({
    title: task?.title || "",
    customer: task?.customer?._id || "",
    items: task?.items?.join("\n") || "",
    price: task ? String(task.price) : "0",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await api.get("/customers");
        setCustomers(res.data);
      } catch (error) {
        setErrors({ general: "Could not load customers." });
      }
    };

    fetchCustomers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "", general: "" });
  };

  const validate = () => {
    const newErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "Task title is required.";
    }

    if (!form.customer) {
      newErrors.customer = "Please select a customer.";
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      newErrors.price = "Enter a valid price.";
    }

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
      const data = {
        title: form.title.trim(),
        customer: form.customer,
        items: form.items
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        price: Number(form.price),
      };

      await onSave(data);
    } catch (error) {
      const data = error.response?.data;

      setErrors(
        data?.errors || {
          general: data?.message || "Something went wrong.",
        }
      );

      setSaving(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border bg-[#F5F7FA] px-3 py-2.5 text-sm text-[#0B1F3A] outline-none focus:bg-white focus:ring-2 focus:ring-[#FF7900] ${
      errors[field] ? "border-red-500" : "border-[#E2E8F0]"
    }`;

  const labelClass =
    "mb-1.5 block text-sm font-semibold text-[#0B1F3A]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0B1F3A]">
            {isEdit ? "Edit Task" : "Create Task"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="text-[#0B1F3A]/60 hover:text-[#FF7900]"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-5 text-sm text-[#0B1F3A]/70">
          {isEdit
            ? "Update task information."
            : "Fill in the details to create a new task."}
        </p>

        {errors.general && (
          <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {errors.general}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className={labelClass}>Task Title *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter task title"
              className={inputClass("title")}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Customer *</label>
            <select
              name="customer"
              value={form.customer}
              onChange={handleChange}
              className={inputClass("customer")}
            >
              <option value="">Select Customer</option>
              {customers.map((customer) => (
                <option key={customer._id} value={customer._id}>
                  {customer.name}
                </option>
              ))}
            </select>
            {errors.customer && (
              <p className="mt-1 text-sm text-red-600">
                {errors.customer}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>Task Items</label>
            <textarea
              name="items"
              value={form.items}
              onChange={handleChange}
              rows={4}
              placeholder="Enter each item on a new line"
              className={inputClass("items")}
            />
          </div>

          <div>
            <label className={labelClass}>Price *</label>
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="Enter price"
              className={inputClass("price")}
            />
            {errors.price && (
              <p className="mt-1 text-sm text-red-600">{errors.price}</p>
            )}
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
              {saving
                ? "Saving..."
                : isEdit
                ? "Save Changes"
                : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
