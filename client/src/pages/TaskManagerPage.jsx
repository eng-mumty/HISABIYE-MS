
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
  const [finishingTask, setFinishingTask] = useState(null); // task waiting for "Finish" confirmation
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

  // Runs when the user clicks "Finish Task" inside the confirm dialog
  const handleFinish = async () => {
    const task = finishingTask;
    setFinishingTask(null); // close the dialog

    if (!task || task.ends?.date) return;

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
      <nav className="mb-4 flex items-center gap-2 text-sm text-ink">
        <Home size={16} />
        <ChevronRight size={14} className="text-ink/50" />
        <span className="font-semibold">Task Manager</span>
      </nav>

      {pageError && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {pageError}
        </p>
      )}

      <div className="min-h-[320px] rounded-xl border border-line bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-white">
              <ClipboardList size={20} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-ink">
                Task Manager
              </h1>
              <p className="text-xs text-ink/60">
                Manage your tasks
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/50"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks"
                className="w-52 rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm text-ink outline-none focus:bg-white focus:ring-2 focus:ring-brand"
              />
            </div>

            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              <Plus size={18} />
              Create Task
            </button>

            <button
              onClick={handleRefresh}
              aria-label="Refresh"
              className="rounded-lg border border-line bg-white p-2 text-ink hover:bg-surface"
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
            <thead className="border-b border-line bg-surface">
              <tr className="text-xs uppercase tracking-wider text-ink">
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
                  <td colSpan="10" className="px-5 py-10 text-center text-sm text-ink">
                    Loading tasks...
                  </td>
                </tr>
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan="10" className="px-5 py-10 text-center text-sm text-ink">
                    {tasks.length === 0 ? "No tasks yet." : "No tasks found."}
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task, index) => {
                  const isFinished = Boolean(task.ends?.date);

                  return (
                    <tr
                      key={task._id}
                      className="border-b border-line last:border-0 hover:bg-brand-soft"
                    >
                      <td className="px-4 py-3 text-sm text-ink/70">
                        {index + 1}
                      </td>

                      <td className="px-4 py-3 text-sm font-semibold text-ink">
                        {task.title}
                      </td>

                      <td className="px-4 py-3 text-sm text-ink">
                        {task.customer?.name || "-"}
                      </td>

                      <td className="px-4 py-3 text-sm text-ink">
                        {task.starts?.user?.name || "-"}
                      </td>

                      <td className="px-4 py-3 text-sm text-ink">
                        {formatDate(task.starts?.date)}
                      </td>

                      <td className="px-4 py-3 text-sm text-ink">
                        {task.ends?.user?.name || "-"}
                      </td>

                      <td className="px-4 py-3 text-sm text-ink">
                        {formatDate(task.ends?.date)}
                      </td>

                      <td className="px-4 py-3 text-sm font-semibold text-ink">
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
                                className="rounded-lg p-2 text-ink hover:bg-line"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                onClick={() => setFinishingTask(task)}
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
                              className="rounded-lg p-2 text-brand hover:bg-brand-soft"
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

      {finishingTask && (
        <ConfirmDialog
          title="Finish Task"
          message={
            <>
              Are you sure you want to finish{" "}
              <strong className="text-ink">{finishingTask.title}</strong>?
            </>
          }
          confirmLabel="Finish Task"
          onCancel={() => setFinishingTask(null)}
          onConfirm={handleFinish}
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
