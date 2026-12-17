import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { setStorageErrorHandler } from "./storage.js";

const UiContext = createContext(null);
export const useUi = () => useContext(UiContext);

export function UiProvider({ children }) {
  const [toastState, setToastState] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  const toast = useCallback((msg, bg = "#2563eb") => {
    const id = Date.now() + Math.random();
    setToastState({ msg, bg, id });
    setTimeout(() => setToastState((t) => (t && t.id === id ? null : t)), 2200);
  }, []);

  const ask = useCallback((message, onYes, label = "Delete") => {
    setConfirmState({ message, onYes, label });
  }, []);

  useEffect(() => {
    setStorageErrorHandler((msg) => toast(msg, "#ef4444"));
  }, [toast]);

  const close = () => setConfirmState(null);

  return (
    <UiContext.Provider value={{ toast, ask }}>
      {children}
      {confirmState && (
        <div className="confirm-back" onKeyDown={(e) => e.key === "Escape" && close()}>
          <div className="confirm-box" role="dialog">
            <p>{confirmState.message}</p>
            <div>
              <button type="button" className="pill" autoFocus onClick={close}>Cancel</button>
              <button
                type="button"
                className="pill danger"
                onClick={() => { close(); confirmState.onYes(); }}
              >
                {confirmState.label}
              </button>
            </div>
          </div>
        </div>
      )}
      {toastState && (
        <div className="toast" style={{ background: toastState.bg }}>{toastState.msg}</div>
      )}
    </UiContext.Provider>
  );
}
