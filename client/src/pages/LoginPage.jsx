import { useState } from "react";
import api from "../api/axios";

export default function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password) {
      setError("Username and password are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/login", {
        username: form.username.trim(),
        password: form.password,
      });
      onLogin(res.data); // { token, user }
    } catch (err) {
      setError(err.response?.data?.message || "Cannot reach the server. Is it running?");
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] px-3 py-2.5 text-sm text-[#0B1F3A] outline-none focus:bg-white focus:ring-2 focus:ring-[#FF7900]";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1F3A] p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl">
        <h1 className="mb-1 text-center text-2xl font-bold tracking-wide text-[#0B1F3A]">
          HISAB<span className="text-[#FF7900]">IYE</span>
        </h1>
        <p className="mb-6 text-center text-sm text-[#0B1F3A]/70">Login to continue</p>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#0B1F3A]">Username</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              autoComplete="username"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#0B1F3A]">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#FF7900] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}