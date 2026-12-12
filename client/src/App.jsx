import { useState } from "react";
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

export default function App() {
  const [user, setUser] = useState(getSavedUser); // null = not logged in
  const [page, setPage] = useState(() => (getSavedUser()?.role === "admin" ? "users" : "customers"));

  const handleLogin = ({ token, user }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
    setPage(user.role === "admin" ? "users" : "customers");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Not logged in: show only the Login page
  if (!user) return <LoginPage onLogin={handleLogin} />;

  const isAdmin = user.role === "admin";

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] md:flex-row">
      <Sidebar page={page} setPage={setPage} user={user} onLogout={handleLogout} />
      <main className="min-w-0 flex-1 p-4 sm:p-8">
        {page === "users" && isAdmin ? <UsersPage /> : <CustomersPage user={user} />}
      </main>
    </div>
  );
}