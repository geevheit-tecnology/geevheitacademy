export const learningModules = [
  { name: "Proposta e cotação", end: 12, scene: "proposta" },
  { name: "Planejamento", end: 18, scene: "planejamento" },
  { name: "Coleta e expedição", end: 25, scene: "coleta" },
  { name: "Transporte", end: 28, scene: "transporte" },
  { name: "Entrega", end: 34, scene: "entrega" },
  { name: "Fechamento", end: 40, scene: "fechamento" },
] as const;

export const learningTracks = {
  commercial: { name: "Comercial" },
  operations: { name: "Operacional" },
  driver: { name: "Motorista/Conferente" },
  leader: { name: "Líder" },
} as const;

export type LearningTrack = keyof typeof learningTracks;

const trackSteps: Record<
  Exclude<LearningTrack, "leader">,
  readonly number[]
> = {
  commercial: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 40],
  operations: [
    4, 5, 6, 7, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 27, 28, 30, 31,
    33, 34, 35, 36, 39, 40,
  ],
  driver: [16, 17, 21, 22, 23, 24, 26, 27, 28, 29, 30, 31, 32, 33, 34],
};

export function isLearningTrack(value: unknown): value is LearningTrack {
  return typeof value === "string" && Object.hasOwn(learningTracks, value);
}

export function isTrackStep(track: LearningTrack, step: number) {
  return track === "leader" || trackSteps[track].includes(step + 1);
}

export function learningModuleForStep(step: number) {
  return learningModules.find((module) => step < module.end);
}
