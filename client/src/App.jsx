import { useState } from "react";
import Sidebar from "./components/Sidebar";
import UsersPage from "./pages/UsersPage";
import CustomersPage from "./pages/CustomersPage";

export default function App() {
  const [page, setPage] = useState("users"); // which page is open

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] md:flex-row">
      <Sidebar page={page} setPage={setPage} />
      <main className="min-w-0 flex-1 p-4 sm:p-8">
        {page === "users" ? <UsersPage /> : <CustomersPage />}
      </main>
    </div>
  );
}