import { learningTracks } from "../../domain/learningTracks";
import {
  trainingModes,
  difficultyRules,
  type TrainingMode,
} from "../../domain/training";
import { RoutePlanner } from "../../components/RoutePlanner";
import { useConfirm } from "../../components/ConfirmDialog";
import { useMissionRepository } from "../../services/ServicesContext";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router-dom";
import {
  createMission,
  defaults,
  inputSchema,
  routes,
  type MissionInput,
} from "../../domain/mission";
import { useAuth } from "../../features/auth/AuthContext";
import { errorMessage } from "../../features/auth/authService";
import {
  loadSettings,
  saveSettings,
} from "../../repositories/FirestoreMissionRepository";
import { type WorkspaceContext } from "./shared";
type ParameterKey = Exclude<keyof MissionInput, "routePlan">;
const numberConstraints: Partial<
  Record<ParameterKey, { min: number; max?: number }>
> = {
  freight: { min: 0 },
  distance: { min: 0.01, max: 10000 },
  speed: { min: 1, max: 80 },
  consumption: { min: 0.01, max: 30 },
  diesel: { min: 0.01, max: 100 },
  toll: { min: 0 },
  driverHourly: { min: 0 },
  maintenance: { min: 0 },
  daily: { min: 0 },
  food: { min: 0 },
  miscellaneous: { min: 0 },
  loading: { min: 0 },
  unloading: { min: 0 },
  pauseEvery: { min: 0.25 },
  pauseDuration: { min: 0 },
  shiftHours: { min: 0.25 },
  restHours: { min: 0 },
  deadline: { min: 0.01 },
};
const labels: Record<ParameterKey, string> = {
  name: "Nome da missão",
  client: "Cliente",
  origin: "Origem",
  destination: "Destino",
  cargo: "Carga",
  vehicle: "Veículo",
  driver: "Motorista",
  difficulty: "Dificuldade",
  route: "Estratégia de rota",
  freight: "Frete (R$)",
  distance: "Distância (km)",
  speed: "Velocidade média (km/h, máximo educativo 80)",
  consumption: "Consumo (km/l)",
  diesel: "Diesel (R$/l)",
  toll: "Pedágios (R$)",
  driverHourly: "Motorista (R$/h)",
  maintenance: "Manutenção preventiva (R$)",
  daily: "Diária (R$/24h)",
  food: "Alimentação (R$/24h)",
  miscellaneous: "Diversos (R$)",
  loading: "Carregamento (h)",
  unloading: "Descarga (h)",
  pauseEvery: "Pausa a cada (h de direção)",
  pauseDuration: "Duração da pausa (h)",
  shiftHours: "Jornada de direção (h)",
  restHours: "Descanso entre jornadas (h)",
  deadline: "Prazo total (h)",
};
type FormDraft = {
  [K in ParameterKey]: string;
} & { routePlan?: MissionInput["routePlan"] };

function toDraft(input: MissionInput): FormDraft {
  const draft = {} as FormDraft;
  for (const key of Object.keys(defaults) as ParameterKey[]) {
    draft[key] = String(input[key]);
  }
  if (input.routePlan) draft.routePlan = input.routePlan;
  return draft;
}

function toMissionInput(draft: FormDraft): MissionInput {
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(defaults) as ParameterKey[]) {
    result[key] =
      typeof defaults[key] === "number"
        ? draft[key].trim() === ""
          ? Number.NaN
          : Number(draft[key].replace(",", "."))
        : draft[key];
  }
  if (draft.routePlan) result.routePlan = draft.routePlan;
  return result as MissionInput;
}

export function MissionForm({ settings = false }: { settings?: boolean }) {
  const { user } = useAuth();
  const confirmDialog = useConfirm();
  const missionRepository = useMissionRepository();
  const navigate = useNavigate();
  const { setMessage, reload, assignedTrack } =
    useOutletContext<WorkspaceContext>();
  const [searchParams] = useSearchParams();
  const requestedTrack =
    !settings && searchParams.get("trilha") === "atribuida";
  const track = requestedTrack ? assignedTrack : null;
  const [draft, setDraft] = useState<FormDraft>(() => toDraft(defaults));
  const editedRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [mode, setMode] = useState<TrainingMode>("complete");
  const [expectedPackages, setExpectedPackages] = useState("100");
  const currentValues = toMissionInput(draft);

  function updateField(key: ParameterKey, value: string) {
    editedRef.current = true;
    setFormError("");
    setDraft((current) => ({ ...current, [key]: value }));
  }

  useEffect(() => {
    if (!user) return;
    let active = true;
    void loadSettings(user.uid)
      .then((v) => {
        if (!active || editedRef.current || !v) return;
        const parsed = inputSchema.safeParse(v);
        if (parsed.success) setDraft(toDraft(parsed.data));
      })
      .catch((e) => {
        if (active) setMessage(errorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [user, setMessage]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user || (requestedTrack && !track)) return;
    setBusy(true);
    setFormError("");
    try {
      const parsed = inputSchema.safeParse(toMissionInput(draft));
      if (!parsed.success)
        throw Error(
          parsed.error.issues
            .map((i) => `${labels[i.path[0] as ParameterKey]}: valor inválido`)
            .join("; "),
        );
      if (settings) {
        await saveSettings(user.uid, parsed.data);
        setMessage("Configurações salvas na nuvem.");
      } else {
        const packages = Number(expectedPackages);
        const saved = await missionRepository.save(
          user.uid,
          createMission(parsed.data, 2, {
            mode: track ? "complete" : mode,
            ...(track
              ? { track }
              : mode === "transport"
                ? { expectedPackages: packages }
                : {}),
          }),
        );
        await reload();
        navigate(`/app/operacao/${saved.id}`);
      }
    } catch (e) {
      const msg = errorMessage(e);
      setFormError(msg);
      setMessage(msg);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            {settings
              ? "PREFERÊNCIAS DO INSTRUTOR"
              : "PLANEJE SUA PRÓXIMA OPERAÇÃO"}
          </span>
          <h1>
            {settings
              ? "Configurações"
              : track
                ? `Trilha ${learningTracks[track].name}`
                : "Nova missão"}
          </h1>
          <p>
            Escolha o foco e o grau de dificuldade. Treine uma área por vez ou
            percorra o ciclo completo da transportadora.
          </p>
        </div>
      </div>
      <form className="panel mission-form" onSubmit={submit}>
        {requestedTrack && (
          <p>
            {track
              ? "A missão segue a cadeia da operação. O progresso da trilha conta as etapas do seu cargo."
              : "A trilha atribuída ainda não está disponível. Consulte a visão geral."}
          </p>
        )}
        {!settings && !requestedTrack && (
          <fieldset className="training-mode-picker">
            <legend>O que você quer treinar?</legend>
            <div className="training-mode-grid">
              {Object.entries(trainingModes).map(([key, item]) => (
                <label key={key} className={mode === key ? "selected" : ""}>
                  <input
                    id={`training-mode-${key}`}
                    aria-label={item.label}
                    type="radio"
                    name="training-mode"
                    value={key}
                    checked={mode === key}
                    onChange={() => setMode(key as TrainingMode)}
                  />
                  <b>{item.label}</b>
                  <span>{item.count} processos</span>
                  <small>{item.summary}</small>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {!settings && !requestedTrack && mode === "transport" && (
          <label className="transport-packages">
            Volumes previstos na ordem já planejada
            <input
              type="number"
              min="1"
              max="1000000"
              step="1"
              required
              value={expectedPackages}
              onChange={(e) => {
                setFormError("");
                setExpectedPackages(e.target.value);
              }}
            />
            <small>
              O transporte começa com carga, veículo e roteiro definidos. A
              quantidade será conferida na descarga.
            </small>
          </label>
        )}
        <RoutePlanner
          value={currentValues}
          onChange={(next) => {
            editedRef.current = true;
            setFormError("");
            setDraft((current) => ({
              ...current,
              origin: next.origin,
              destination: next.destination,
              distance: String(Number(next.distance.toFixed(2))),
              routePlan: next.routePlan,
            }));
          }}
          disabled={busy || (requestedTrack && !track)}
        />
        <h2>Dados e parâmetros de treinamento</h2>
        <p className="field-hint">
          Origem, destino e distância são preenchidos automaticamente ao
          calcular a rota acima. Os demais parâmetros podem ser editados
          livremente.
        </p>
        <div className="form-grid">
          {(Object.keys(defaults) as ParameterKey[]).map((key) => {
            const isReadOnly =
              key === "origin" || key === "destination" || key === "distance";
            const isNumber = typeof defaults[key] === "number";
            const constraints = numberConstraints[key];
            return (
              <label key={key} htmlFor={`mission-${key}`}>
                {labels[key]}
                {key === "route" ? (
                  <select
                    id={`mission-${key}`}
                    aria-label={labels[key]}
                    value={draft.route}
                    disabled={busy || (requestedTrack && !track)}
                    onChange={(e) => {
                      const route = e.target.value as MissionInput["route"];
                      editedRef.current = true;
                      setFormError("");
                      setDraft((current) => ({
                        ...current,
                        route,
                        speed: String(routes[route].speed),
                        toll: String(routes[route].toll),
                      }));
                    }}
                  >
                    {Object.entries(routes).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                ) : key === "difficulty" ? (
                  <select
                    id={`mission-${key}`}
                    aria-label={labels[key]}
                    value={draft.difficulty}
                    disabled={busy || (requestedTrack && !track)}
                    onChange={(e) => updateField("difficulty", e.target.value)}
                  >
                    {["Iniciante", "Intermediária", "Avançada"].map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`mission-${key}`}
                    aria-label={labels[key]}
                    readOnly={isReadOnly}
                    disabled={busy || (requestedTrack && !track)}
                    required
                    maxLength={isNumber ? undefined : 100}
                    type={isNumber ? "number" : "text"}
                    min={isNumber ? (constraints?.min ?? 0) : undefined}
                    max={isNumber ? constraints?.max : undefined}
                    step={isNumber ? "any" : undefined}
                    value={draft[key]}
                    onChange={(e) => updateField(key, e.target.value)}
                  />
                )}
              </label>
            );
          })}
        </div>
        <div className="notice">
          {
            difficultyRules[
              (draft.difficulty as MissionInput["difficulty"]) || "Iniciante"
            ].description
          }{" "}
          A dificuldade e a modalidade ficam fixas depois que a missão é criada.
        </div>
        {formError && (
          <div className="notice" role="alert">
            {formError}
          </div>
        )}
        <div className="actions">
          <button
            className="primary"
            disabled={busy || (requestedTrack && !track)}
          >
            {busy
              ? "Salvando…"
              : settings
                ? "Salvar preferências"
                : "Criar e iniciar missão"}{" "}
            <ArrowRight size={18} />
          </button>
          {settings && (
            <button
              type="button"
              className="secondary"
              onClick={async () => {
                if (
                  await confirmDialog({
                    title: "Restaurar valores padrão?",
                    description:
                      "Os parâmetros voltarão ao padrão inicial. Clique em Salvar preferências depois para sincronizar.",
                    confirmLabel: "Restaurar padrões",
                    tone: "default",
                  })
                ) {
                  editedRef.current = true;
                  setFormError("");
                  setDraft(toDraft(defaults));
                }
              }}
            >
              Restaurar padrões
            </button>
          )}
        </div>
      </form>
    </>
  );
}
