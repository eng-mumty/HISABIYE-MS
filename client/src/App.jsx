import Sidebar from "./components/Sidebar";
import UsersPage from "./pages/UsersPage";

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] md:flex-row">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-8">
        <UsersPage />
      </main>
    </div>
  );
}
