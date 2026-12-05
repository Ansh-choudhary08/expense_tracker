export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div
      className={`toast toast-${toast.type || 'info'}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <span className="toast-message">{toast.message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}
