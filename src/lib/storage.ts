import seedData from "../data/sistemaVehicular.json";
import type { SistemaVehicularDB } from "../types/sistema";

const STORAGE_KEY = "sistema-vehicular-db-v1";

export function cloneDB(db: SistemaVehicularDB): SistemaVehicularDB {
  return JSON.parse(JSON.stringify(db)) as SistemaVehicularDB;
}

export function getInitialDB(): SistemaVehicularDB {
  if (typeof window === "undefined") {
    return cloneDB(seedData as SistemaVehicularDB);
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    const initial = cloneDB(seedData as SistemaVehicularDB);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    const parsed = JSON.parse(stored) as SistemaVehicularDB;
    const hasCurrentPrototypeUsers = parsed.usuarios.some((user) => user.correo === "admin@123");
    const hasLocationField = parsed.solicitudes_vehiculo.every((solicitud) => "ubicacion_destino" in solicitud);
    const hasDemoLinkedTrip = parsed.solicitudes_vehiculo.some((solicitud) => solicitud.id_solicitud === 3);
    if (!hasCurrentPrototypeUsers || !hasLocationField || !hasDemoLinkedTrip) {
      const initial = cloneDB(seedData as SistemaVehicularDB);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return parsed;
  } catch {
    const initial = cloneDB(seedData as SistemaVehicularDB);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
}

export function persistDB(db: SistemaVehicularDB) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetDB(): SistemaVehicularDB {
  const initial = cloneDB(seedData as SistemaVehicularDB);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

export function nextId<T extends Record<string, unknown>>(items: T[], key: keyof T): number {
  return items.reduce((max, item) => Math.max(max, Number(item[key]) || 0), 0) + 1;
}

export function downloadDB(db: SistemaVehicularDB) {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sistema-vehicular-datos.json";
  link.click();
  URL.revokeObjectURL(url);
}
