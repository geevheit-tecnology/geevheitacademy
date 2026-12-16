import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertTriangle, RotateCcw, Trash2, X } from "lucide-react";

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "warning" | "default";
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((accepted: boolean) => void) | null>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback((accepted: boolean) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setRequest(null);
    resolve?.(accepted);
  }, []);

  const confirm = useCallback<ConfirmFn>((options) => {
    if (resolverRef.current) {
      resolverRef.current(false);
    }
    setRequest(options);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  useEffect(() => {
    if (!request) return;
    confirmButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [request, close]);

  const tone = request?.tone ?? "default";
  const Icon =
    tone === "danger"
      ? Trash2
      : tone === "warning"
        ? AlertTriangle
        : RotateCcw;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {request && (
        <div
          className="confirm-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) close(false);
          }}
        >
          <div
            className={`confirm-modal confirm-modal-${tone}`}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-desc"
          >
            <button
              type="button"
              className="confirm-close"
              aria-label="Fechar"
              onClick={() => close(false)}
            >
              <X size={18} />
            </button>
            <div className={`confirm-icon confirm-icon-${tone}`}>
              <Icon size={24} aria-hidden="true" />
            </div>
            <h2 id="confirm-dialog-title">{request.title}</h2>
            <p id="confirm-dialog-desc">{request.description}</p>
            <div className="confirm-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => close(false)}
              >
                {request.cancelLabel ?? "Cancelar"}
              </button>
              <button
                ref={confirmButtonRef}
                type="button"
                className={
                  tone === "danger" ? "confirm-danger-button" : "primary"
                }
                onClick={() => close(true)}
              >
                {request.confirmLabel ?? "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  return useCallback<ConfirmFn>(
    async (options) => {
      if (ctx) return ctx(options);
      return window.confirm(options.description);
    },
    [ctx],
  );
}
