import {
  isTrackStep,
  learningModules,
  learningModuleForStep,
  learningTracks,
  type LearningTrack,
} from "../domain/learningTracks";
import {
  missionSequence,
  missionStageName,
  type Mission,
} from "../domain/mission";
import { enterpriseWorkflow } from "../domain/workflow";

export function LearningProgress({
  mission,
  track,
}: {
  mission?: Mission;
  track?: LearningTrack | null;
}) {
  const focus = mission?.track ?? track;
  const sequence = mission
    ? missionSequence(mission)
    : enterpriseWorkflow.map((_, step) => step);
  const focusSteps = focus
    ? sequence.filter((step) => isTrackStep(focus, step))
    : sequence;
  const isDone = (step: number) =>
    Boolean(mission && (mission.completed || step < mission.step));
  const completed = focusSteps.filter(isDone).length;
  const next = focusSteps.find((step) => !isDone(step));

  return (
    <section className="learning-progress" aria-label="Módulos e progresso">
      {focus && (
        <p>
          <strong>Trilha {learningTracks[focus].name}</strong> · {completed}/
          {focusSteps.length} etapas da trilha
          {next === undefined && " · Trilha concluída"}
        </p>
      )}
      {mission && !mission.completed && (
        <p>
          <strong>Próximo passo:</strong> {missionStageName(mission)}
          {focus && !isTrackStep(focus, mission.step) && " · Etapa de contexto"}
        </p>
      )}
      {focus && next !== undefined && next !== mission?.step && (
        <p>
          <strong>Próxima etapa do cargo:</strong>{" "}
          {enterpriseWorkflow[next].name}
        </p>
      )}
      <ul className="learning-modules">
        {learningModules.map((module) => {
          const steps = focusSteps.filter(
            (step) => learningModuleForStep(step) === module,
          );
          if (!steps.length) return null;
          const done = steps.filter(isDone).length;
          return (
            <li key={module.name}>
              <details>
                <summary>
                  {module.name}{" "}
                  <b>
                    {done}/{steps.length}
                  </b>
                </summary>
                <progress
                  aria-label={module.name}
                  max={steps.length}
                  value={done}
                />
                <ol>
                  {steps.map((step) => (
                    <li
                      key={step}
                      value={step + 1}
                      aria-current={
                        mission?.step === step && !mission.completed
                          ? "step"
                          : undefined
                      }
                    >
                      {enterpriseWorkflow[step].name}
                      {isDone(step) && " · Concluída"}
                    </li>
                  ))}
                </ol>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
