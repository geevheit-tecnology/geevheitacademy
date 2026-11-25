import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ProcessScene } from "../src/components/ProcessScene";
import { enterpriseWorkflow } from "../src/domain/workflow";
import { legacyStages, legacyRequirements } from "../src/domain/mission";
import { stageGuidance } from "../src/domain/stageGuidance";

afterEach(cleanup);

it("apresenta a orientação e as conferências corretas dos 40 processos", () => {
  const { rerender } = render(
    <ProcessScene step={0} schemaVersion={2} completed={false} />,
  );
  enterpriseWorkflow.forEach((stage, step) => {
    rerender(<ProcessScene step={step} schemaVersion={2} completed={false} />);
    expect(screen.getByRole("heading", { name: stage.name })).toBeTruthy();
    expect(screen.getByText(stage.action)).toBeTruthy();
    stage.checks.forEach((check) =>
      expect(screen.getByText(check)).toBeTruthy(),
    );
    expect(screen.getByRole("img").getAttribute("aria-label")).toContain(
      stage.name,
    );
  });
});

it("preserva a orientação e as conferências das 20 etapas antigas", () => {
  const { rerender } = render(
    <ProcessScene step={0} schemaVersion={1} completed={false} />,
  );
  legacyStages.forEach((name, step) => {
    rerender(<ProcessScene step={step} schemaVersion={1} completed={false} />);
    expect(screen.getByRole("heading", { name })).toBeTruthy();
    expect(screen.getByText(stageGuidance[step][1])).toBeTruthy();
    legacyRequirements[step].forEach((check) =>
      expect(screen.getByText(check)).toBeTruthy(),
    );
  });
});

it("amplia e reduz a cena sem alterar a etapa", () => {
  render(<ProcessScene step={22} schemaVersion={2} completed={false} />);
  fireEvent.click(screen.getByRole("button", { name: "Ampliar cena" }));
  expect(
    screen
      .getByRole("button", { name: "Reduzir cena" })
      .getAttribute("aria-expanded"),
  ).toBe("true");
  expect(
    screen.getByRole("heading", { name: enterpriseWorkflow[22].name }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Reduzir cena" }));
  expect(
    screen
      .getByRole("button", { name: "Ampliar cena" })
      .getAttribute("aria-expanded"),
  ).toBe("false");
});

it("mostra a imagem de lacração e mantém a cena didática se ela falhar", () => {
  const { container } = render(
    <ProcessScene step={23} schemaVersion={2} completed={false} />,
  );
  const photo = container.querySelector("img");
  expect(photo?.getAttribute("src")).toContain("lacre.webp");
  fireEvent.error(photo!);
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("svg[viewBox='0 0 640 260']")).toBeTruthy();
  expect(
    screen.getByRole("heading", { name: "Amarração e lacração" }),
  ).toBeTruthy();
});
