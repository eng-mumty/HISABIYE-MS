import { useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import UsersPage from "./pages/UsersPage";
import CustomersPage from "./pages/CustomersPage";
import TaskManagerPage from "./pages/TaskManagerPage";
import LoginPage from "./pages/LoginPage";
import WalletsPage from "./pages/WalletsPage";
import PaymentsPage from "./pages/PaymentsPage";

const getSavedUser = () => {
  try {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));

    return token && user ? user : null;
  } catch {
    return null;
  }
};

const firstPath = (user) =>
  user?.role === "admin" ? "/users" : "/customers";

function Layout({ user, onLogout }) {
  const [collapsed, setCollapsed] = useState(false); // desktop: icons only
  const [mobileOpen, setMobileOpen] = useState(false); // phone: sidebar open

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // The topbar button collapses the sidebar on desktop, and opens it on phones
  const toggleSidebar = () => {
    if (window.innerWidth < 768) {
      setMobileOpen(!mobileOpen);
    } else {
      setCollapsed(!collapsed);
    }
  };

  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar
        user={user}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={user} onLogout={onLogout} onToggleSidebar={toggleSidebar} />

        <main className="min-w-0 flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(getSavedUser);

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
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={firstPath(user)} replace />
          ) : (
            <LoginPage onLogin={handleLogin} />
          )
        }
      />

      <Route
        element={
          <Layout user={user} onLogout={handleLogout} />
        }
      >
        <Route
          path="/users"
          element={
            isAdmin ? (
              <UsersPage />
            ) : (
              <Navigate to="/customers" replace />
            )
          }
        />

        <Route
          path="/customers"
          element={<CustomersPage user={user} />}
        />

        <Route
          path="/tasks"
          element={<TaskManagerPage user={user} />}
        />

        {/* MOVED: now inside the Layout group */}
        <Route path="/wallets" element={<WalletsPage user={user} />} />
        <Route path="/payments" element={<PaymentsPage user={user} />} />
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to={user ? firstPath(user) : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
}