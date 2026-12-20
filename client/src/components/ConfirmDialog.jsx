export default function ConfirmDialog({
  user,
  title = "Delete User",
  message, // ADDED: custom text (used by Finish)
  confirmLabel = "Delete", // ADDED: button text (used by Finish)
  onCancel,
  onConfirm,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-ink">{title}</h2>
        <p className="mt-2 text-sm text-ink/80">
          {/* ADDED: if a message is given show it, otherwise show the delete text */}
          {message || (
            <>
              Are you sure you want to delete <strong className="text-ink">{user.name}</strong>? This
              cannot be undone.
            </>
          )}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}