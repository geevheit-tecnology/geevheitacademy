import { learningModuleForStep } from "../domain/learningTracks";
import { useState } from "react";
import {
  Boxes,
  ClipboardCheck,
  FileText,
  Handshake,
  Monitor,
  Truck,
  Wrench,
  Wallet,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { enterpriseWorkflow } from "../domain/workflow";
import { legacyRequirements, legacyStages } from "../domain/mission";
import { stageGuidance } from "../domain/stageGuidance";

const sceneImages = import.meta.glob<string>("../assets/training/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});
const stepImages: Partial<Record<number, string>> = {
  3: "coleta",
  4: "planejamento",
  5: "planejamento",
  6: "faturamento",
  10: "credito",
  11: "credito",
  13: "frota",
  14: "frota",
  15: "manutencao",
  16: "motorista",
  18: "doca",
  19: "documentacao",
  20: "doca",
  21: "coleta",
  22: "carregamento",
  23: "lacre",
  24: "planejamento",
  25: "transporte",
  26: "monitoramento",
  27: "contingencia",
  28: "doca",
  29: "doca",
  30: "descarga",
  31: "entrega",
  32: "frota",
  33: "comprovante",
  34: "fechamento",
  35: "fechamento",
  36: "faturamento",
  37: "faturamento",
  38: "indicadores",
  39: "indicadores",
};

const sceneDescriptions: Record<string, string> = {
  proposta: "Equipe analisa uma cotação de frete",
  planejamento: "Equipe de frota confere o planejamento em uma tela",
  coleta: "Conferente escaneia caixas na doca de coleta",
  transporte: "Caminhão de carga segue pela rodovia",
  entrega: "Motorista e recebedor conferem a entrega na doca",
  fechamento: "Analista concilia documentos da operação",
  manutencao: "Mecânico mede o sulco do pneu do caminhão",
  carregamento: "Empilhadeira posiciona um palete no caminhão",
  lacre: "Trabalhador aplica um lacre na porta do baú",
  monitoramento: "Operadora acompanha a posição dos caminhões",
  contingencia: "Mecânico inspeciona o caminhão com o motorista",
  comprovante: "Recebedora confere o comprovante com o motorista",
  credito: "Analista revisa contrato e limite de crédito no escritório",
  frota: "Supervisor avalia caminhões disponíveis no pátio da transportadora",
  motorista: "Motorista e gestor alinham rota e jornada na cabine",
  documentacao: "Expedidor confere CT-e, MDF-e e notas fiscais na mesa",
  doca: "Caminhão manobra com segurança para encostar na doca",
  descarga: "Equipe descarrega paletes e confere volumes com coletor",
  faturamento: "Especialista financeiro confere faturas de frete no computador",
  indicadores: "Equipe logística analisa indicadores e resultados na sala",
};

// Each legacy step retains its own guidance and checks; only the illustration is shared.
const legacyScenes = [
  9, 5, 19, 15, 16, 20, 22, 24, 25, 26, 27, 28, 30, 31, 32, 33, 34, 35, 38, 39,
];
const sceneKinds = [
  0, 0, 2, 3, 1, 1, 7, 7, 0, 0, 7, 2, 2, 4, 4, 5, 4, 1, 3, 2, 3, 3, 3, 3, 6, 4,
  1, 5, 3, 3, 3, 2, 4, 2, 2, 7, 7, 7, 1, 0,
];
const settings = [
  {
    label: "Atendimento comercial",
    Icon: Handshake,
    place: "Escritório da transportadora",
  },
  {
    label: "Planejamento e controle",
    Icon: Monitor,
    place: "Torre de controle",
  },
  {
    label: "Conferência documental",
    Icon: FileText,
    place: "Mesa de documentação",
  },
  { label: "Movimentação da carga", Icon: Boxes, place: "Armazém e doca" },
  {
    label: "Programação da frota",
    Icon: Truck,
    place: "Pátio da transportadora",
  },
  { label: "Inspeção do veículo", Icon: Wrench, place: "Área de manutenção" },
  { label: "Execução da viagem", Icon: Truck, place: "Percurso da operação" },
  {
    label: "Controle financeiro",
    Icon: Wallet,
    place: "Financeiro da transportadora",
  },
];

export function ProcessScene({
  step,
  schemaVersion,
  completed,
}: {
  step: number;
  schemaVersion: 1 | 2;
  completed: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [failedImage, setFailedImage] = useState<string>();
  const processStep = schemaVersion === 1 ? legacyScenes[step] : step;
  const record = enterpriseWorkflow[processStep];
  if (!record) return null;
  const kind = sceneKinds[processStep];
  const imageName =
    stepImages[processStep] ?? learningModuleForStep(processStep)?.scene;
  const image = sceneImages[`../assets/training/${imageName}.webp`];
  const showImage = image && failedImage !== image;
  const { label, Icon, place } = settings[kind];
  const title = schemaVersion === 1 ? legacyStages[step] : record.name;
  const action = schemaVersion === 1 ? stageGuidance[step][1] : record.action;
  const checks =
    schemaVersion === 1 ? (legacyRequirements[step] ?? []) : record.checks;
  return (
    <section
      className={`process-scene${expanded ? " process-scene-expanded" : ""}`}
      aria-label={`Cena da etapa: ${title}`}
    >
      <div className="process-scene-heading">
        <span className="eyebrow">CENA ILUSTRADA • TREINAMENTO</span>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          {expanded ? "Reduzir cena" : "Ampliar cena"}
        </button>
      </div>
      <div
        className="process-scene-art"
        role="img"
        aria-label={
          showImage && imageName
            ? `${title}. ${sceneDescriptions[imageName]}.`
            : `${label}: ${place}. ${title}.`
        }
      >
        {showImage ? (
          <img
            className="process-scene-photo"
            src={image}
            alt=""
            width="512"
            height="512"
            decoding="async"
            onError={() => setFailedImage(image)}
          />
        ) : (
          <svg viewBox="0 0 640 260" aria-hidden="true" focusable="false">
            <rect width="640" height="260" rx="16" fill="#e9f0e6" />
            <circle cx="560" cy="48" r="25" fill="#daeea5" />
            <path d="M0 220H640" stroke="#a8b8a5" strokeWidth="3" />
            {(kind === 3 || kind === 4 || kind === 5) && (
              <g>
                <path
                  d="M28 215V72L145 26L262 72V215"
                  fill="#cad8c6"
                  stroke="#78917c"
                  strokeWidth="3"
                />
                <path d="M65 215V99H222V215" fill="#8ca58d" />
                {[0, 1, 2].map((i) => (
                  <path
                    key={i}
                    d={`M65 ${117 + i * 24}H222`}
                    stroke="#b7c8b2"
                    strokeWidth="4"
                  />
                ))}
              </g>
            )}
            {kind === 3 || kind === 4 || kind === 5 || kind === 6 ? (
              <g>
                {kind === 6 && (
                  <g>
                    <path
                      d="M0 104L120 65L245 103L390 38L640 110V218H0Z"
                      fill="#cad8c6"
                    />
                    <path
                      d="M0 240H640"
                      stroke="white"
                      strokeWidth="3"
                      strokeDasharray="24 20"
                    />
                  </g>
                )}
                <rect
                  x="280"
                  y="100"
                  width="207"
                  height="98"
                  rx="6"
                  fill="#194c3c"
                />
                <path
                  d="M487 133H540L577 169V198H487Z"
                  fill="#daeea5"
                  stroke="#194c3c"
                  strokeWidth="3"
                />
                <path d="M505 143H535L555 165H505Z" fill="#91b5bd" />
                {[321, 458, 542].map((x) => (
                  <g key={x}>
                    <circle cx={x} cy="201" r="18" fill="#263f37" />
                    <circle cx={x} cy="201" r="8" fill="#d5ded0" />
                  </g>
                ))}
                {kind === 3 && (
                  <g fill="#d5ac71" stroke="#8b683e" strokeWidth="2">
                    <rect x="163" y="166" width="53" height="49" />
                    <rect x="218" y="166" width="53" height="49" />
                    <rect x="191" y="116" width="53" height="49" />
                  </g>
                )}
              </g>
            ) : (
              <g>
                <rect
                  x="190"
                  y="159"
                  width="300"
                  height="15"
                  rx="4"
                  fill="#a87c50"
                />
                <path
                  d="M211 174V220M469 174V220"
                  stroke="#8b683e"
                  strokeWidth="9"
                />
                <rect
                  x="262"
                  y="62"
                  width="147"
                  height="89"
                  rx="7"
                  fill="#194c3c"
                />
                <rect
                  x="272"
                  y="72"
                  width="127"
                  height="67"
                  rx="3"
                  fill="#d4e6cf"
                />
                <path d="M335 151V159" stroke="#194c3c" strokeWidth="7" />
                {kind === 2 ? (
                  <g fill="white" stroke="#78917c" strokeWidth="2">
                    <path d="M426 87H478V155H426Z" />
                    <path d="M437 105H466M437 117H466M437 129H459" />
                  </g>
                ) : (
                  <path
                    d="M288 120L311 102L333 111L361 88L385 95"
                    fill="none"
                    stroke="#38785d"
                    strokeWidth="5"
                  />
                )}
              </g>
            )}
            <g>
              <circle cx="107" cy="124" r="17" fill="#bd885e" />
              <path d="M82 198V163Q107 140 132 163V198Z" fill="#e8b34f" />
              <path
                d="M95 198V219M120 198V219"
                stroke="#263f37"
                strokeWidth="10"
              />
              <path
                d="M129 166L155 155"
                stroke="#bd885e"
                strokeWidth="9"
                strokeLinecap="round"
              />
            </g>
          </svg>
        )}
        <span className="process-scene-place">
          <Icon size={18} />
          {place}
        </span>
      </div>
      <div className="process-scene-copy">
        <span className="eyebrow">
          {completed ? "CICLO CONCLUÍDO" : record.department}
        </span>
        <h2>{title}</h2>
        <p>{action}</p>
        <div className="process-scene-checks">
          <b>
            <ClipboardCheck size={18} /> Pontos de conferência
          </b>
          <ul>
            {checks.map((check) => (
              <li key={check}>{check}</li>
            ))}
          </ul>
        </div>
        <p className="process-scene-caption">
          Cena didática simulada. As conferências e os registros da etapa são
          realizados nos controles da operação.
        </p>
      </div>
    </section>
  );
}
