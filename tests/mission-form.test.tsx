import { afterEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { MissionForm } from "../src/pages/workspace/MissionForm";
import { ServicesProvider } from "../src/services/ServicesContext";
import type { MissionRepository } from "../src/repositories/MissionRepository";
import type { Mission } from "../src/domain/mission";

const loadSettingsMock = vi.fn();
const saveSettingsMock = vi.fn();

vi.mock("../src/features/auth/AuthContext", () => ({
  useAuth: () => ({ user: { uid: "student-1", email: "aluno@teste.com" } }),
}));

vi.mock("../src/repositories/FirestoreMissionRepository", () => ({
  loadSettings: (...args: unknown[]) => loadSettingsMock(...args),
  saveSettings: (...args: unknown[]) => saveSettingsMock(...args),
}));

vi.mock("../src/components/RouteMap", () => ({
  RouteMap: () => <div data-testid="route-map" />,
}));

vi.mock("../src/services/geography", () => ({
  getStates: vi.fn(async () => [
    { id: 35, nome: "São Paulo", sigla: "SP" },
    { id: 33, nome: "Rio de Janeiro", sigla: "RJ" },
    { id: 31, nome: "Minas Gerais", sigla: "MG" },
  ]),
  getCities: vi.fn(async (uf: string) =>
    uf === "SP"
      ? [
          { id: 3550308, nome: "São Paulo" },
          { id: 3509502, nome: "Campinas" },
        ]
      : uf === "RJ"
        ? [{ id: 3304557, nome: "Rio de Janeiro" }]
        : [{ id: 3106200, nome: "Belo Horizonte" }],
  ),
  locateCity: vi.fn(async (stop: { name: string; uf: string; cityId: number }) => ({
    ...stop,
    lat: -19.9167,
    lng: -43.9345,
  })),
  calculateRoadRoute: vi.fn(async (stops) => ({
    stops,
    geometry: [
      { lat: stops[0].lat, lng: stops[0].lng },
      { lat: stops.at(-1).lat, lng: stops.at(-1).lng },
    ],
    legs: [{ distanceKm: 586.4, durationHours: 8.2 }],
    provider: "OSRM" as const,
    calculatedAt: "2026-12-11T00:00:00.000Z",
  })),
}));

afterEach(() => {
  cleanup();
  loadSettingsMock.mockReset();
  saveSettingsMock.mockReset();
});

function renderMissionForm(repository: MissionRepository, settings = false) {
  const setMessage = vi.fn();
  const reload = vi.fn(async () => {});
  render(
    <ServicesProvider repository={repository}>
      <MemoryRouter initialEntries={[settings ? "/app/configuracoes" : "/app/nova"]}>
        <Routes>
          <Route
            element={
              <Outlet
                context={{
                  missions: [],
                  assignedTrack: null,
                  reload,
                  message: "",
                  setMessage,
                }}
              />
            }
          >
            <Route
              path="/app/nova"
              element={<MissionForm settings={false} />}
            />
            <Route
              path="/app/configuracoes"
              element={<MissionForm settings={true} />}
            />
            <Route path="/app/operacao/:id" element={<div>Operação aberta</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ServicesProvider>,
  );
  return { setMessage, reload };
}

it("permite alterar origem, destino e todos os parâmetros numéricos sem travar ou perder a rota", async () => {
  loadSettingsMock.mockResolvedValue(null);
  let savedMission: Mission | undefined;
  const repository: MissionRepository = {
    get: vi.fn(async () => null),
    list: vi.fn(async () => []),
    save: vi.fn(async (_uid, mission) => {
      savedMission = mission;
      return mission;
    }),
    remove: vi.fn(async () => {}),
  };

  renderMissionForm(repository, false);

  await screen.findByRole("option", { name: "Campinas" });

  // Escolhe novo destino (MG -> Belo Horizonte) e calcula rota
  fireEvent.change(screen.getByLabelText("Destino — UF"), {
    target: { value: "MG" },
  });
  await screen.findByRole("option", { name: "Belo Horizonte" });
  fireEvent.change(screen.getByLabelText("Destino — cidade"), {
    target: { value: "3106200" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Calcular e aplicar rota" }));

  await waitFor(() =>
    expect((screen.getByLabelText("Destino") as HTMLInputElement).value).toBe(
      "Belo Horizonte, MG",
    ),
  );

  // Altera estratégia de rota (não deve descartar routePlan)
  fireEvent.change(screen.getByLabelText("Estratégia de rota"), {
    target: { value: "rapida" },
  });

  // Limpa e redigita campos numéricos sem travar com NaN
  const freightInput = screen.getByLabelText("Frete (R$)") as HTMLInputElement;
  fireEvent.change(freightInput, { target: { value: "" } });
  expect(freightInput.value).toBe("");
  fireEvent.change(freightInput, { target: { value: "6500" } });
  expect(freightInput.value).toBe("6500");

  const dieselInput = screen.getByLabelText("Diesel (R$/l)") as HTMLInputElement;
  fireEvent.change(dieselInput, { target: { value: "" } });
  expect(dieselInput.value).toBe("");
  fireEvent.change(dieselInput, { target: { value: "6.45" } });
  expect(dieselInput.value).toBe("6.45");

  fireEvent.change(screen.getByLabelText("Nome da missão"), {
    target: { value: "Rota BH Express" },
  });
  fireEvent.change(screen.getByLabelText("Dificuldade"), {
    target: { value: "Intermediária" },
  });

  // Seleciona modo Transporte (exige routePlan preservado) e cria missão
  fireEvent.click(screen.getByLabelText("Somente transporte"));
  fireEvent.click(
    screen.getByRole("button", { name: /Criar e iniciar missão/i }),
  );

  await screen.findByText("Operação aberta");
  expect(savedMission?.input.name).toBe("Rota BH Express");
  expect(savedMission?.input.destination).toBe("Belo Horizonte, MG");
  expect(savedMission?.input.route).toBe("rapida");
  expect(savedMission?.input.freight).toBe(6500);
  expect(savedMission?.input.diesel).toBe(6.45);
  expect(savedMission?.input.difficulty).toBe("Intermediária");
  expect(savedMission?.input.routePlan).toBeTruthy();
});
