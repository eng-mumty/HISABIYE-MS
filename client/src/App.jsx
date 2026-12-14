import { useState } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import UsersPage from "./pages/UsersPage";
import CustomersPage from "./pages/CustomersPage";
import LoginPage from "./pages/LoginPage";

// Reads the saved login (if any) from the browser
const getSavedUser = () => {
  try {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));
    return token && user ? user : null;
  } catch {
    return null;
  }
};

// The first page after login
const firstPath = (user) => (user?.role === "admin" ? "/users" : "/customers");

// Layout for logged-in pages: Sidebar + the open page
function Layout({ user, onLogout }) {
  // Not logged in: go to the Login page
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] md:flex-row">
      <Sidebar user={user} onLogout={onLogout} />
      <main className="min-w-0 flex-1 p-4 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(getSavedUser); // null = not logged in

  const handleLogin = ({ token, user }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const isAdmin = user?.role === "admin";

  return (
    <Routes>
      {/* Login page (if already logged in, go to the first page) */}
      <Route
        path="/login"
        element={
          user ? <Navigate to={firstPath(user)} replace /> : <LoginPage onLogin={handleLogin} />
        }
      />

      {/* Pages that need a login */}
      <Route element={<Layout user={user} onLogout={handleLogout} />}>
        <Route
          path="/users"
          element={isAdmin ? <UsersPage /> : <Navigate to="/customers" replace />}
        />
        <Route path="/customers" element={<CustomersPage user={user} />} />
      </Route>

      {/* Any other address */}
      <Route path="*" element={<Navigate to={user ? firstPath(user) : "/login"} replace />} />
    </Routes>
  );
}