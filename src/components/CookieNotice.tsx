import { useState } from "react";
import { Link } from "react-router-dom";

const noticeKey = "transportsim-cookie-notice-v1";

export function CookieNotice() {
  const [visible, setVisible] = useState(() => {
    try {
      return localStorage.getItem(noticeKey) !== "read";
    } catch {
      return true;
    }
  });

  if (!visible) return null;

  function dismiss() {
    try {
      localStorage.setItem(noticeKey, "read");
    } catch {
      // The notice can still be dismissed for the current page session.
    }
    setVisible(false);
  }

  return (
    <aside className="cookie-notice" aria-label="Armazenamento do navegador">
      <p>
        Usamos armazenamento essencial para sua sessão e rascunhos.{" "}
        <Link to="/cookies">Política de Cookies</Link>
      </p>
      <button className="secondary" type="button" onClick={dismiss}>
        Entendi
      </button>
    </aside>
  );
}
