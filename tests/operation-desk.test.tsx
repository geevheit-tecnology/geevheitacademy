import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { OperationDesk } from "../src/components/OperationDesk";

afterEach(cleanup);
it("preserva o rascunho ao alternar entre formulário, cena e mapa", () => {
  render(
    <OperationDesk scene={<p>Cena de coleta</p>} map={<p>Mapa da rota</p>}>
      <aside className="operation-control-column">
        <label>
          Contato
          <input />
        </label>
      </aside>
    </OperationDesk>,
  );
  fireEvent.change(screen.getByLabelText("Contato"), {
    target: { value: "Responsável da doca" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Mapa" }));
  expect(screen.getByText("Mapa da rota")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Cena" }));
  fireEvent.click(screen.getByRole("button", { name: "Preencher etapa" }));
  expect((screen.getByLabelText("Contato") as HTMLInputElement).value).toBe(
    "Responsável da doca",
  );
});

it("abre a negociação diretamente e preserva seu componente ao alternar", () => {
  render(
    <OperationDesk
      negotiation
      defaultVisual="mapa"
      scene={<p>Cena</p>}
      map={
        <label>
          Argumento
          <input />
        </label>
      }
    >
      <aside className="operation-control-column">Registro</aside>
    </OperationDesk>,
  );
  expect(
    screen
      .getByRole("button", { name: "Negociação" })
      .getAttribute("aria-pressed"),
  ).toBe("true");
  fireEvent.change(screen.getByLabelText("Argumento"), {
    target: { value: "Prazo e qualidade" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Preencher etapa" }));
  fireEvent.click(screen.getByRole("button", { name: "Negociação" }));
  expect((screen.getByLabelText("Argumento") as HTMLInputElement).value).toBe(
    "Prazo e qualidade",
  );
});
