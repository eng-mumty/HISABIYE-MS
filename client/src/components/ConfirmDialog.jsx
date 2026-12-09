export default function ConfirmDialog({ user, title = "Delete User", onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3A]/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-[#0B1F3A]">{title}</h2>
        <p className="mt-2 text-sm text-[#0B1F3A]/80">
          Are you sure you want to delete <strong className="text-[#0B1F3A]">{user.name}</strong>? This
          cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-[#FF7900] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}