import { useEffect, useState, type ReactNode } from "react";

export function OperationDesk({
  scene,
  map,
  children,
  defaultVisual = "cena",
  negotiation = false,
}: {
  scene: ReactNode;
  map: ReactNode;
  children: ReactNode;
  defaultVisual?: "cena" | "mapa";
  negotiation?: boolean;
}) {
  const [view, setView] = useState<"etapa" | "cena" | "mapa">(
    negotiation ? "mapa" : "etapa",
  );
  const [visual, setVisual] = useState(defaultVisual);
  const [mapOpened, setMapOpened] = useState(() => negotiation ||
    (defaultVisual === "mapa" && !!window.matchMedia?.("(min-width: 1001px)").matches));
  useEffect(() => {
    const media = window.matchMedia?.("(min-width: 1001px)");
    if (!media) return;
    const reveal = () => {
      if (media.matches && defaultVisual === "mapa") setMapOpened(true);
    };
    reveal();
    media.addEventListener("change", reveal);
    return () => media.removeEventListener("change", reveal);
  }, [defaultVisual]);
  return (
    <div className={`operation-desk operation-desk-${view}`}>
      <nav className="operation-desk-nav" aria-label="Visualização da operação">
        {(
          [
            ["etapa", "Preencher etapa"],
            ["cena", "Cena"],
            ["mapa", "Mapa / negociação"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={view === key}
            className={key === "etapa" ? "operation-desk-task-button" : ""}
            onClick={() => {
              setView(key);
              if (key !== "etapa") setVisual(key);
              if (key === "mapa") setMapOpened(true);
            }}
          >
            {key === "mapa" ? (negotiation ? "Negociação" : "Mapa") : label}
          </button>
        ))}
      </nav>
      <div className="operation-grid compact-operation-grid">
        <section
          className="operation-map-column"
          aria-label="Apoio visual da etapa"
        >
          <div hidden={visual === "mapa"}>{scene}</div>
          <div hidden={visual !== "mapa"}>{mapOpened ? map : null}</div>
        </section>
        {children}
      </div>
    </div>
  );
}
