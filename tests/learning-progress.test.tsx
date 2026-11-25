import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { LearningProgress } from "../src/components/LearningProgress";
import { createMission, defaults, reopenPlanning } from "../src/domain/mission";

afterEach(cleanup);

it("conta somente as etapas da trilha e reflete o replanejamento", () => {
  const mission = {
    ...createMission(defaults, 2, { track: "driver" }),
    step: 24,
  };
  const { rerender } = render(<LearningProgress mission={mission} />);
  const progress = () =>
    within(screen.getByRole("region", { name: "Módulos e progresso" }));
  expect(progress().getByText(/6\/15 etapas da trilha/)).toBeTruthy();
  expect(
    progress().getByText(/Liberação operacional · Etapa de contexto/),
  ).toBeTruthy();
  expect(
    progress().getByText(/Próxima etapa do cargo/).parentElement?.textContent,
  ).toContain("Transporte e execução");

  rerender(<LearningProgress mission={reopenPlanning(mission, 14)} />);
  expect(progress().getByText(/0\/15 etapas da trilha/)).toBeTruthy();
  expect(
    progress().getByText(/Alocação do veículo · Etapa de contexto/),
  ).toBeTruthy();
});
