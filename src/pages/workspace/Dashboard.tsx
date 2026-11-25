import { useEffect, useState } from "react";
import { LearningProgress } from "../../components/LearningProgress";
import {
  learningTracks,
  type LearningTrack,
} from "../../domain/learningTracks";
import type { Mission } from "../../domain/mission";
import { useMissionRepository } from "../../services/ServicesContext";
import { trainingModes } from "../../domain/training";
import { missionProgress } from "../../domain/mission";
import { ArrowRight, Plus } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { RouteMap } from "../../components/RouteMap";
import {
  missionStages,
  missionPosition,
  missionStageName,
  missionMode,
} from "../../domain/mission";
import { useAuth } from "../../features/auth/AuthContext";
import { Metric, type WorkspaceContext } from "./shared";

export function Dashboard() {
  const { missions, assignedTrack, setMessage } =
    useOutletContext<WorkspaceContext>();
  const { user } = useAuth();
  const repository = useMissionRepository();
  const active = assignedTrack
    ? missions.find((mission) => mission.track === assignedTrack)
    : undefined;
  const [finished, setFinished] = useState<{
    uid: string;
    track: LearningTrack;
    mission?: Mission;
  }>();
  useEffect(() => {
    if (!user || !assignedTrack || active) return;
    let current = true;
    void repository
      .list(user.uid, true)
      .then((history) => {
        if (current)
          setFinished({
            uid: user.uid,
            track: assignedTrack,
            mission: history.find((m) => m.track === assignedTrack),
          });
      })
      .catch(() => {
        if (current)
          setMessage("Não foi possível consultar o histórico da trilha.");
      });
    return () => {
      current = false;
    };
  }, [active, assignedTrack, repository, setMessage, user]);
  const completed =
    finished && finished.uid === user?.uid && finished.track === assignedTrack
      ? finished.mission
      : undefined;
  const trackMission = assignedTrack
    ? active ?? completed
    : missions.find((mission) => mission.schemaVersion === 2);
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">SUA EVOLUÇÃO COMEÇA AQUI</span>
          <h1>Olá, {user?.displayName?.split(" ")[0] || "operador"}.</h1>
          <p>Pronto para tomar as próximas decisões da operação?</p>
        </div>
        <Link className="primary" to="/app/nova">
          <Plus size={18} /> Nova missão
        </Link>
      </div>
      <div className="stats">
        <Metric label="Missões em andamento" value={String(missions.length)} />
        <Metric label="Etapas do treinamento" value="40" />
        <Metric label="Estratégias de rota" value="3" />
        <Metric label="Persistência" value="Nuvem" />
      </div>
      <section className="panel learning-panel">
        <h2>
          {assignedTrack
            ? `Trilha atribuída · ${learningTracks[assignedTrack].name}`
            : "Módulos do treinamento"}
        </h2>
        <LearningProgress mission={trackMission} track={assignedTrack} />
        {assignedTrack && (
          <Link
            className="secondary"
            to={
              trackMission
                ? `/app/operacao/${trackMission.id}`
                : "/app/nova?trilha=atribuida"
            }
          >
            {active
              ? "Continuar trilha"
              : completed
                ? "Rever trilha concluída"
                : "Iniciar trilha"}
          </Link>
        )}
      </section>
      <div className="panel-heading">
        <h2>Central de operações</h2>
        <span className="tag">Dados de treinamento</span>
      </div>
      {missions.length === 0 ? (
        <div className="empty-state">
          <RouteMap />
          <h2>Sua próxima operação começa aqui.</h2>
          <p>
            Crie uma missão, planeje a rota e acompanhe cada etapa até o
            resultado.
          </p>
          <Link className="primary" to="/app/nova">
            Criar primeira missão <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="mission-grid">
          {missions.map((m) => (
            <Link
              className="panel mission-card"
              to={`/app/operacao/${m.id}`}
              key={m.id}
            >
              <span className="tag">
                {m.input.difficulty} ·{" "}
                {m.schemaVersion === 1
                  ? "Fluxo original"
                  : m.track
                    ? learningTracks[m.track].name
                    : trainingModes[missionMode(m)].label}
              </span>
              <h3>{m.input.name}</h3>
              <p>
                {m.input.origin} → {m.input.destination}
              </p>
              <RouteMap input={m.input} progress={missionProgress(m)} />
              <div className="progress">
                <div
                  style={{
                    width: `${(missionPosition(m) / missionStages(m).length) * 100}%`,
                  }}
                />
              </div>
              <div className="panel-heading">
                <span>{missionStageName(m)}</span>
                <b>
                  {missionPosition(m) + 1}/{missionStages(m).length} →
                </b>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
