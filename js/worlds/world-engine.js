import { WORLD_HUBS, ISLANDS_10, STATES_54 } from "./zones-catalog.js";

export function inspectSectorItem(item, kind) {
  if (!item) return "";
  const detail =
    kind === "island"
      ? `${item.code} · ${item.name} (${item.sector}) — ${item.status}`
      : `${item.code} · ${item.name} [Grid ${item.gridCoord}] — ${item.status}`;
  audit.record(kind === "island" ? "ISLAND_10_SELECT" : "STATE_54_SELECT", detail);
  return detail;
}

// Example quick-lookup helpers
export const getIslandById = (id) => ISLANDS_10.find((x) => x.id === id) || ISLANDS_10[0];
export const getStateById = (id) => STATES_54.find((x) => x.id === id) || STATES_54[0];
export const getHubById = (id) => WORLD_HUBS.find((x) => x.id === id) || WORLD_HUBS[0];