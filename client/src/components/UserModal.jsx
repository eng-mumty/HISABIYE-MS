import { useState } from "react";
import { X } from "lucide-react";

export default function UserModal({ user, onClose, onSave }) {
  const isEdit = Boolean(user);

  const [form, setForm] = useState({
    name: user ? user.name : "",
    age: user ? String(user.age) : "",
    username: user ? user.username : "",
    role: user ? user.role || "staff" : "",
    password: "", // we never have the real password, so it starts empty
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" }); // clear that field's error
  };

  // Frontend validation (the backend checks again)
  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required.";
    if (form.age.trim() === "") newErrors.age = "Age is required.";
    else if (isNaN(Number(form.age)) || Number(form.age) <= 0)
      newErrors.age = "Age must be a valid number greater than zero.";
    if (!form.username.trim()) newErrors.username = "Username is required.";
    if (!form.role) newErrors.role = "Role is required.";
    if (!isEdit && !form.password.trim()) newErrors.password = "Password is required.";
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
      // Show errors sent by the backend (for example, duplicate username)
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
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0B1F3A]">{isEdit ? "Edit User" : "Add User"}</h2>
          <button onClick={onClose} className="text-[#0B1F3A]/60 hover:text-[#FF7900]">
            <X size={20} />
          </button>
        </div>
        <p className="mb-5 text-sm text-[#0B1F3A]/70">
          {isEdit ? "Update the information of this user." : "Fill in the details to add a new user."}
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
              placeholder="e.g. John Doe"
              autoComplete="off"
              className={inputClass("name")}
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label className={labelClass}>
              Age <span className="text-[#FF7900]">*</span>
            </label>
            <input
              name="age"
              type="number"
              value={form.age}
              onChange={handleChange}
              placeholder="e.g. 25"
              autoComplete="off"
              className={inputClass("age")}
            />
            {errors.age && <p className="mt-1 text-sm text-red-600">{errors.age}</p>}
          </div>

          <div>
            <label className={labelClass}>
              Username <span className="text-[#FF7900]">*</span>
            </label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="e.g. johndoe"
              autoComplete="off"
              className={inputClass("username")}
            />
            {errors.username && <p className="mt-1 text-sm text-red-600">{errors.username}</p>}
          </div>

          <div>
            <label className={labelClass}>
              Role <span className="text-[#FF7900]">*</span>
            </label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className={inputClass("role")}
            >
              <option value="">select</option>
              <option value="staff">staff</option>
              <option value="admin">admin</option>
            </select>
            {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
          </div>

          <div>
            <label className={labelClass}>
              Password {!isEdit && <span className="text-[#FF7900]">*</span>}
            </label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder={isEdit ? "" : "Enter password"}
              autoComplete="new-password"
              className={inputClass("password")}
            />
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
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
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Add User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}