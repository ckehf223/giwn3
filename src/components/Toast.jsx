export default function Toast({ message }) {
  return (
    <div
      id="toast"
      className={`toast ${message ? 'visible' : ''}`}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  );
}
