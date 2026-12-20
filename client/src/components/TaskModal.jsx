
import { useEffect, useState } from "react";
import { X, Plus, Trash2, ListChecks } from "lucide-react";
import api from "../api/axios";

export default function TaskModal({ task, onClose, onSave }) {
  const isEdit = Boolean(task);

  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({
    title: task?.title || "",
    customer: task?.customer?._id || "",
    items: task?.items ? [...task.items] : [], // Task Items is an array of strings
    price: task ? String(task.price) : "0",
  });

  const [newItem, setNewItem] = useState(""); // text in the "add item" box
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

  // Add the typed item to the end of the items array
  const addItem = () => {
    const text = newItem.trim();
    if (!text) return;

    setForm({ ...form, items: [...form.items, text] });
    setNewItem("");
  };

  // Remove one item by its position in the array
  const removeItem = (indexToRemove) => {
    setForm({
      ...form,
      items: form.items.filter((_, index) => index !== indexToRemove),
    });
  };

  // Pressing Enter in the item box adds the item instead of submitting the form
  const handleItemKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addItem();
    }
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
        items: form.items.map((item) => item.trim()).filter(Boolean), // already an array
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
    `w-full rounded-lg border bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:bg-white focus:ring-2 focus:ring-brand ${
      errors[field] ? "border-red-500" : "border-line"
    }`;

  const labelClass =
    "mb-1.5 block text-sm font-semibold text-ink";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">
            {isEdit ? "Edit Task" : "Create Task"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="text-ink/60 hover:text-brand"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-5 text-sm text-ink/70">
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
            <label className={labelClass}>
              Task Items{" "}
              <span className="font-normal text-ink/50">({form.items.length})</span>
            </label>

            {/* Type an item, then press Enter or click Add */}
            <div className="flex gap-2">
              <input
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                onKeyDown={handleItemKeyDown}
                placeholder="Add an item, e.g. Design homepage"
                className={inputClass("items")}
              />
              <button
                type="button"
                onClick={addItem}
                disabled={!newItem.trim()}
                className="flex shrink-0 items-center gap-1 rounded-lg bg-brand px-3 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
              >
                <Plus size={16} />
                Add
              </button>
            </div>

            {/* The items array, one row per item */}
            {form.items.length === 0 ? (
              <p className="mt-2 flex items-center gap-2 rounded-lg border border-dashed border-line px-3 py-3 text-sm text-ink/50">
                <ListChecks size={16} />
                No items yet.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {form.items.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm text-ink">{item}</span>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      title="Remove item"
                      className="rounded-md p-1 text-ink/50 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {errors.items && (
              <p className="mt-1 text-sm text-red-600">{errors.items}</p>
            )}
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
              className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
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
