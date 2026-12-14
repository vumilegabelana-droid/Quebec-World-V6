export const WORLD_HUBS = Object.freeze([
  {
    id: "jozi",
    label: "3D Jozi Blueprint",
    pos: [0, 18, 42],
    target: [0, 0, 0],
    accent: "#38bdf8",
    summary: "Johannesburg CBD, Sandton, Glendale & urban mobility corridors (Simulation Blueprint)"
  },
  {
    id: "capetown",
    label: "Cape Town",
    pos: [-68, 22, 24],
    target: [-55, 0, 0],
    accent: "#2dd4bf",
    summary: "Table Bay coastal corridors, harbor nodes & coastal launch telemetry"
  },
  {
    id: "durban",
    label: "Durban Coast",
    pos: [68, 20, 24],
    target: [55, 0, 0],
    accent: "#fb923c",
    summary: "East coast port sector, coastal logistics & V6-Alpha launch pad"
  },
  {
    id: "islands10",
    label: "10 Islands",
    pos: [0, 34, -58],
    target: [0, 0, -75],
    accent: "#a78bfa",
    summary: "Archipelago of 10 simulation islands with telemetry relays & research outposts"
  },
  {
    id: "states54",
    label: "54 States Grid",
    pos: [95, 42, -55],
    target: [85, 0, -75],
    accent: "#facc15",
    summary: "54-state simulation matrix for scenario modeling & regional routing"
  },
  {
    id: "labhub",
    label: "Supercomputer & Lab Hub",
    pos: [-95, 24, -55],
    target: [-85, 0, -75],
    accent: "#f472b6",
    summary: "Lab research cycles, 3D manufacturing receipt totem & indoor WiFi telemetry node"
  }
]);

export const ISLANDS_10 = Object.freeze(
  Array.from({ length: 10 }, (_, idx) => {
    const num = idx + 1;
    const angle = (idx / 10) * Math.PI * 2;
    return {
      id: `island-${String(num).padStart(2, "0")}`,
      code: `ISL-0${num === 10 ? 10 : num}`,
      name: `Quebec Island ${num}`,
      sector: num <= 5 ? "North Atoll" : "South Atoll",
      offset: [Math.cos(angle) * 18, 0.5, Math.sin(angle) * 18],
      status: "Active Simulation Node"
    };
  })
);

export const STATES_54 = Object.freeze(
  Array.from({ length: 54 }, (_, idx) => {
    const num = idx + 1;
    const row = Math.floor(idx / 9);
    const col = idx % 9;
    return {
      id: `state-${String(num).padStart(2, "0")}`,
      code: `ST-${String(num).padStart(2, "0")}`,
      name: `Simulation State ${num}`,
      gridCoord: `R${row + 1}C${col + 1}`,
      offset: [(col - 4) * 3.2, 0.5, (row - 2.5) * 3.2],
      status: "Non-Settlement Demo Grid"
    };
  })
);