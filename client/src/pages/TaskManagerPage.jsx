
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ClipboardList,
  Search,
  RefreshCw,
  Home,
  ChevronRight,
  CheckCircle,
  Clock,
} from "lucide-react";

import api from "../api/axios";
import TaskModal from "../components/TaskModal";
import ConfirmDialog from "../components/ConfirmDialog";

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString();
};

export default function TaskManagerPage({ user }) {
  const isAdmin = user?.role === "admin";

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data);
      setPageError("");
    } catch (error) {
      setPageError("Could not load tasks. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchTasks();
    setRefreshing(false);
  };

  const filteredTasks = tasks.filter((task) => {
    const text = search.trim().toLowerCase();

    return (
      task.title.toLowerCase().includes(text) ||
      task.customer?.name?.toLowerCase().includes(text)
    );
  });

  const openAdd = () => {
    setEditingTask(null);
    setShowModal(true);
  };

  const openEdit = (task) => {
    if (task.ends?.date) return;
    setEditingTask(task);
    setShowModal(true);
  };

  const handleSave = async (form) => {
    if (editingTask) {
      await api.put(`/tasks/${editingTask._id}`, form);
    } else {
      await api.post("/tasks", form);
    }

    setShowModal(false);
    setEditingTask(null);
    await fetchTasks();
  };

  const handleFinish = async (task) => {
    if (task.ends?.date) return;

    const confirmed = window.confirm(
      `Are you sure you want to finish "${task.title}"?`
    );

    if (!confirmed) return;

    try {
      await api.patch(`/tasks/${task._id}/finish`);
      await fetchTasks();
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Could not finish task."
      );
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/tasks/${deletingTask._id}`);
      setDeletingTask(null);
      await fetchTasks();
    } catch (error) {
      setPageError(
        error.response?.data?.message || "Could not delete task."
      );
      setDeletingTask(null);
    }
  };

  return (
    <div>
      <nav className="mb-4 flex items-center gap-2 text-sm text-[#0B1F3A]">
        <Home size={16} />
        <ChevronRight size={14} className="text-[#0B1F3A]/50" />
        <span className="font-semibold">Task Manager</span>
      </nav>

      {pageError && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {pageError}
        </p>
      )}

      <div className="min-h-[320px] rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1F3A] text-white">
              <ClipboardList size={20} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-[#0B1F3A]">
                Task Manager
              </h1>
              <p className="text-xs text-[#0B1F3A]/60">
                Manage your tasks
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0B1F3A]/50"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks"
                className="w-52 rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] py-2 pl-9 pr-3 text-sm text-[#0B1F3A] outline-none focus:bg-white focus:ring-2 focus:ring-[#FF7900]"
              />
            </div>

            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-[#FF7900] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              <Plus size={18} />
              Create Task
            </button>

            <button
              onClick={handleRefresh}
              aria-label="Refresh"
              className="rounded-lg border border-[#E2E8F0] bg-white p-2 text-[#0B1F3A] hover:bg-[#F5F7FA]"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="border-b border-[#E2E8F0] bg-[#F5F7FA]">
              <tr className="text-xs uppercase tracking-wider text-[#0B1F3A]">
                <th className="px-4 py-3 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Started By</th>
                <th className="px-4 py-3 font-semibold">Start Date</th>
                <th className="px-4 py-3 font-semibold">Finished By</th>
                <th className="px-4 py-3 font-semibold">End Date</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="10" className="px-5 py-10 text-center text-sm text-[#0B1F3A]">
                    Loading tasks...
                  </td>
                </tr>
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan="10" className="px-5 py-10 text-center text-sm text-[#0B1F3A]">
                    {tasks.length === 0 ? "No tasks yet." : "No tasks found."}
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task, index) => {
                  const isFinished = Boolean(task.ends?.date);

                  return (
                    <tr
                      key={task._id}
                      className="border-b border-[#E2E8F0] last:border-0 hover:bg-[#FFF6EE]"
                    >
                      <td className="px-4 py-3 text-sm text-[#0B1F3A]/70">
                        {index + 1}
                      </td>

                      <td className="px-4 py-3 text-sm font-semibold text-[#0B1F3A]">
                        {task.title}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#0B1F3A]">
                        {task.customer?.name || "-"}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#0B1F3A]">
                        {task.starts?.user?.name || "-"}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#0B1F3A]">
                        {formatDate(task.starts?.date)}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#0B1F3A]">
                        {task.ends?.user?.name || "-"}
                      </td>

                      <td className="px-4 py-3 text-sm text-[#0B1F3A]">
                        {formatDate(task.ends?.date)}
                      </td>

                      <td className="px-4 py-3 text-sm font-semibold text-[#0B1F3A]">
                        {Number(task.price || 0).toLocaleString()}
                      </td>

                      <td className="px-4 py-3">
                        {isFinished ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">
                            <CheckCircle size={13} />
                            Finished
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-2 py-1 text-xs font-semibold text-orange-700">
                            <Clock size={13} />
                            In Progress
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          {!isFinished && (
                            <>
                              <button
                                onClick={() => openEdit(task)}
                                title="Edit Task"
                                className="rounded-lg p-2 text-[#0B1F3A] hover:bg-[#E2E8F0]"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                onClick={() => handleFinish(task)}
                                title="Finish Task"
                                className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                              >
                                <CheckCircle size={17} />
                              </button>
                            </>
                          )}

                          {isAdmin && (
                            <button
                              onClick={() => setDeletingTask(task)}
                              title="Delete Task"
                              className="rounded-lg p-2 text-[#FF7900] hover:bg-orange-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <TaskModal
          task={editingTask}
          onClose={() => {
            setShowModal(false);
            setEditingTask(null);
          }}
          onSave={handleSave}
        />
      )}

      {deletingTask && (
        <ConfirmDialog
          user={{ name: deletingTask.title }}
          title="Delete Task"
          onCancel={() => setDeletingTask(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
