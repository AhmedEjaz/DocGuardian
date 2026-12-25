import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastContext = createContext(null);
const VISIBLE_MS = 9000;

// showToast({ type: "success" | "error", title, text, details: [[label, value]] })
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const close = (id) =>
    setToasts((current) => current.filter((toast) => toast.id !== id));

  const showToast = useCallback((toast) => {
    const id = nextId.current++;
    setToasts((current) => [...current.slice(-2), { id, ...toast }]);
    setTimeout(() => close(id), VISIBLE_MS);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toasts" role="status">
        {toasts.map(({ id, type, title, text, details = [] }) => (
          <div key={id} className={`toast ${type}`}>
            <button aria-label="Close message" onClick={() => close(id)}>×</button>
            <strong>{title}</strong>
            {text && <p>{text}</p>}
            {details.map(([label, value]) => (
              <p key={label}>{label}:<br />{value}</p>
            ))}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
