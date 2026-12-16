import {
  routePlanSchema,
  type RoutePlan,
  type RouteStop,
} from "../domain/route";
export interface State {
  id: number;
  sigla: string;
  nome: string;
}
export interface City {
  id: number;
  nome: string;
}
const cache = new Map<string, Promise<unknown>>();
const DEFAULT_TIMEOUT_MS = 12000;

function isTimeoutError(error: unknown) {
  return (
    error instanceof Error &&
    (error.name === "TimeoutError" ||
      error.name === "AbortError" ||
      /timed out/i.test(error.message))
  );
}

async function json<T>(url: string, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<T> {
  let pending = cache.get(url);
  if (!pending) {
    pending = fetch(url, { signal: AbortSignal.timeout(timeoutMs) })
      .then(async (r) => {
        if (!r.ok)
          throw Error("Serviço de mapas indisponível. Tente novamente.");
        return r.json();
      })
      .catch((e) => {
        cache.delete(url);
        if (isTimeoutError(e)) {
          throw Error(
            "O serviço de mapas demorou para responder. Tente novamente.",
          );
        }
        throw e;
      });
    cache.set(url, pending);
  }
  return pending as Promise<T>;
}

const normalize = (text: string | undefined) =>
  (text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const getStates = () =>
  json<State[]>(
    "https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome",
    15000,
  );
export const getCities = (uf: string) =>
  json<City[]>(
    `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${encodeURIComponent(uf)}/municipios?orderBy=nome`,
    15000,
  );

async function locateWithPhoton(
  city: Pick<RouteStop, "name" | "uf" | "cityId">,
  stateName: string,
): Promise<RouteStop | null> {
  const query = encodeURIComponent(`${city.name}, ${stateName}, Brasil`);
  const data = await json<{
    features: {
      geometry: { coordinates: [number, number] };
      properties: {
        countrycode?: string;
        name?: string;
        city?: string;
        state?: string;
      };
    }[];
  }>(`https://photon.komoot.io/api/?q=${query}&limit=5&bbox=-74,-34,-34,6`, 10000);
  const feature = data.features?.find(
    (f) =>
      f.properties.countrycode?.toUpperCase() === "BR" &&
      normalize(f.properties.state) === normalize(stateName) &&
      (normalize(f.properties.name) === normalize(city.name) ||
        normalize(f.properties.city) === normalize(city.name)),
  );
  if (!feature) return null;
  const [lng, lat] = feature.geometry.coordinates;
  return { ...city, lat, lng };
}

async function locateWithOpenMeteo(
  city: Pick<RouteStop, "name" | "uf" | "cityId">,
  stateName: string,
): Promise<RouteStop | null> {
  const query = encodeURIComponent(city.name);
  const data = await json<{
    results?: {
      name: string;
      latitude: number;
      longitude: number;
      country_code?: string;
      admin1?: string;
    }[];
  }>(
    `https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=10&language=pt&format=json&countryCode=BR`,
    10000,
  );
  const match =
    data.results?.find(
      (r) =>
        r.country_code?.toUpperCase() === "BR" &&
        normalize(r.admin1) === normalize(stateName) &&
        normalize(r.name) === normalize(city.name),
    ) ??
    data.results?.find(
      (r) =>
        r.country_code?.toUpperCase() === "BR" &&
        normalize(r.admin1) === normalize(stateName),
    );
  if (!match) return null;
  return { ...city, lat: match.latitude, lng: match.longitude };
}

async function locateWithNominatim(
  city: Pick<RouteStop, "name" | "uf" | "cityId">,
  stateName: string,
): Promise<RouteStop | null> {
  const params = new URLSearchParams({
    city: city.name,
    state: stateName,
    country: "Brasil",
    countrycodes: "br",
    format: "json",
    limit: "3",
  });
  const data = await json<{ lat: string; lon: string }[]>(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`,
    10000,
  );
  const first = data[0];
  if (!first) return null;
  return { ...city, lat: Number(first.lat), lng: Number(first.lon) };
}

export async function locateCity(
  city: Pick<RouteStop, "name" | "uf" | "cityId">,
): Promise<RouteStop> {
  const states = await getStates();
  const state = states.find((s) => s.sigla === city.uf);
  if (!state) throw Error("Selecione uma UF válida.");

  const providers = [locateWithPhoton, locateWithOpenMeteo, locateWithNominatim];
  for (const provider of providers) {
    try {
      const found = await provider(city, state.nome);
      if (found) return found;
    } catch {
      // Tenta o próximo serviço de geocodificação em caso de timeout ou indisponibilidade.
    }
  }
  throw Error(
    `Não foi possível localizar ${city.name}/${city.uf}. Escolha outra cidade ou tente novamente.`,
  );
}

function haversineKm(a: RouteStop, b: RouteStop) {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function estimatedRoadRoute(stops: RouteStop[]): RoutePlan {
  const ROAD_FACTOR = 1.22;
  const AVG_REFERENCE_SPEED_KMH = 65;
  const geometry: { lat: number; lng: number }[] = [];
  const legs: { distanceKm: number; durationHours: number }[] = [];
  const stepsPerLeg = 12;

  for (let i = 0; i < stops.length - 1; i++) {
    const start = stops[i];
    const end = stops[i + 1];
    const distanceKm = Math.max(1, haversineKm(start, end) * ROAD_FACTOR);
    legs.push({
      distanceKm: Number(distanceKm.toFixed(1)),
      durationHours: Number((distanceKm / AVG_REFERENCE_SPEED_KMH).toFixed(2)),
    });
    for (let s = i === 0 ? 0 : 1; s <= stepsPerLeg; s++) {
      const t = s / stepsPerLeg;
      geometry.push({
        lat: start.lat + (end.lat - start.lat) * t,
        lng: start.lng + (end.lng - start.lng) * t,
      });
    }
  }

  return routePlanSchema.parse({
    stops,
    geometry,
    legs,
    provider: "OSRM",
    calculatedAt: new Date().toISOString(),
  });
}

export async function calculateRoadRoute(
  stops: RouteStop[],
  strategy: "curta" | "economica" | "rapida",
): Promise<RoutePlan> {
  if (stops.length < 2 || stops.length > 8)
    throw Error("Configure origem, destino e até seis pontos intermediários.");
  if (stops.some((s, i) => i > 0 && s.cityId === stops[i - 1].cityId))
    throw Error("Cidades consecutivas devem ser diferentes.");
  const locations = stops.map((s) => `${s.lng},${s.lat}`).join(";");
  try {
    const data = await json<{
      code: string;
      routes: {
        distance: number;
        duration: number;
        geometry: { coordinates: [number, number][] };
        legs: { distance: number; duration: number }[];
      }[];
    }>(
      `https://router.project-osrm.org/route/v1/driving/${locations}?overview=simplified&geometries=geojson&alternatives=false&steps=false`,
      12000,
    );
    if (data.code !== "Ok" || !data.routes.length)
      return estimatedRoadRoute(stops);
    const candidates = [...data.routes].sort((a, b) =>
      strategy === "rapida" ? a.duration - b.duration : a.distance - b.distance,
    );
    const selected = candidates[0];
    const coordinates = selected.geometry.coordinates;
    const stride = Math.max(1, Math.ceil(coordinates.length / 2499));
    const geometry = coordinates
      .filter((_, i) => i % stride === 0 || i === coordinates.length - 1)
      .map(([lng, lat]) => ({ lat, lng }));
    return routePlanSchema.parse({
      stops,
      geometry,
      legs: selected.legs.map((l) => ({
        distanceKm: l.distance / 1000,
        durationHours: l.duration / 3600,
      })),
      provider: "OSRM",
      calculatedAt: new Date().toISOString(),
    });
  } catch {
    return estimatedRoadRoute(stops);
  }
}
