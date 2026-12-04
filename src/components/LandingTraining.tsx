import { useRef, useState } from "react";
import {
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Handshake,
  MapPinned,
  PackageCheck,
  Pause,
  Play,
  Truck,
} from "lucide-react";
import negotiation from "../assets/training/proposta.webp";
import planning from "../assets/training/planejamento.webp";
import transport from "../assets/training/transporte.webp";
import delivery from "../assets/training/entrega.webp";
import closing from "../assets/training/fechamento.webp";

const stages = [
  { icon: Handshake, label: "Negociação" },
  { icon: MapPinned, label: "Planejamento de rota" },
  { icon: ClipboardCheck, label: "Liberação do veículo" },
  { icon: Truck, label: "Transporte" },
  { icon: PackageCheck, label: "Comprovante de entrega" },
  { icon: ChartNoAxesCombined, label: "Fechamento financeiro" },
];

const scenes = [
  {
    image: negotiation,
    title: "Negocie o frete",
    description: "Calcule custos, prepare a proposta e teste sua margem.",
  },
  {
    image: planning,
    title: "Planeje a viagem",
    description: "Escolha a rota, dimensione a frota e confira os documentos.",
  },
  {
    image: transport,
    title: "Acompanhe a operação",
    description: "Registre a jornada e tome decisões diante de imprevistos.",
  },
  {
    image: delivery,
    title: "Conclua a entrega",
    description: "Registre o aceite e organize o comprovante da entrega.",
  },
  {
    image: closing,
    title: "Analise o resultado",
    description:
      "Compare o planejado com o realizado e veja o impacto no caixa.",
  },
];

export function TrainingTicker() {
  const [paused, setPaused] = useState(false);

  return (
    <section
      className="training-ticker"
      aria-label="Do comercial ao financeiro"
    >
      <div className="training-ticker-window">
        <div className="training-ticker-track" data-paused={paused}>
          {[false, true].map((duplicate) => (
            <ul key={String(duplicate)} aria-hidden={duplicate || undefined}>
              {stages.map(({ icon: Icon, label }) => (
                <li key={label}>
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? "Reproduzir faixa" : "Pausar faixa"}
      >
        {paused ? <Play size={17} /> : <Pause size={17} />}
      </button>
    </section>
  );
}

export function TrainingCarousel() {
  const track = useRef<HTMLUListElement>(null);

  function move(direction: number) {
    const list = track.current;
    const firstCard = list?.firstElementChild;
    if (!list || !firstCard) return;
    const gap = parseFloat(getComputedStyle(list).columnGap);
    list.scrollBy({
      left: direction * (firstCard.getBoundingClientRect().width + gap),
    });
  }

  return (
    <section
      className="training-carousel"
      aria-labelledby="training-carousel-title"
    >
      <div className="training-carousel-header">
        <h3 id="training-carousel-title">Explore as etapas</h3>
        <div>
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Etapa anterior"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Próxima etapa"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      </div>
      <ul
        className="training-carousel-track"
        ref={track}
        tabIndex={0}
        aria-label="Cenas de treinamento"
      >
        {scenes.map(({ image, title, description }) => (
          <li key={title}>
            <img src={image} alt="" width="640" height="360" loading="lazy" />
            <div>
              <h4>{title}</h4>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
