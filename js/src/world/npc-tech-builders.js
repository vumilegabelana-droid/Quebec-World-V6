export const TECH_BUILD_PHASES = Object.freeze([
  "01_STRUCTURE_AND_SHELL",
  "02_POWER_AND_WIRING",
  "03_SENSORS_DISPLAY_RIG",
  "04_SYSTEM_VERIFIED"
]);

export function createNpcTechBuilderSim(options = {}) {
  const techCatalog = options.techCatalog || [
    { id: "VEH-01", category: "VEHICLE", name: "Ground Cruiser", zone: "jozi" },
    { id: "RKT-01", category: "ROCKET", name: "LEO Booster", zone: "mars" },
    { id: "SMART_TV", category: "HARDWARE", name: "Smart TV + Soundbar", zone: "mfg-receipt" },
    { id: "LAPTOP", category: "HARDWARE", name: "Field Workstation Laptop", zone: "mfg-receipt" },
    { id: "SMARTPHONE", category: "HARDWARE", name: "Handheld Gate Terminal", zone: "cape-town" },
    { id: "GAMING_CONSOLE", category: "HARDWARE", name: "Sim Console & Pad", zone: "jupiter" },
    { id: "BLD-DBN-02", category: "DISTRICT_TECH", name: "River Mouth Lockhouse", zone: "durban" }
  ];

  const crew = options.crew || [
    { id: "NPC-TECH-01", name: "Frame & Pad Specialist", specialty: "VEHICLE / ROCKET" },
    { id: "NPC-TECH-02", name: "Hardware & Display Tech", specialty: "HARDWARE" },
    { id: "NPC-TECH-03", name: "Grid & Receipt Verifier", specialty: "DISTRICT_TECH" }
  ];

  let itemIdx = 0;
  let progress = 0;
  let completedCount = 0;
  const receipts = [];

  function step(deltaSeconds = 0.25) {
    const dt = Math.max(0, Number(deltaSeconds) || 0);
    progress = Math.min(100, progress + dt * 10);

    if (progress >= 100) {
      const finished = techCatalog[itemIdx];
      completedCount += 1;
      receipts.unshift({
        receiptId: `MFG-TECH-${String(completedCount).padStart(3, "0")}`,
        itemId: finished.id,
        itemName: finished.name,
        category: finished.category,
        zone: finished.zone,
        operating_demo: true,
        DISABLED_NON_SETTLEMENT: true,
        canGeneratePropulsionEnergy: false,
        piiIncluded: false
      });
      if (receipts.length > 12) receipts.pop();

      itemIdx = (itemIdx + 1) % techCatalog.length;
      progress = 0;
    }

    return getSnapshot();
  }

  function getSnapshot() {
    const activeItem = techCatalog[itemIdx];
    const phaseIdx = Math.min(
      TECH_BUILD_PHASES.length - 1,
      Math.floor((progress / 100) * TECH_BUILD_PHASES.length)
    );
    const activeNpc = crew[phaseIdx % crew.length];

    return {
      operating_demo: true,
      DISABLED_NON_SETTLEMENT: true,
      canGeneratePropulsionEnergy: false,
      piiIncluded: false,
      activeNpc,
      activeItem,
      phase: TECH_BUILD_PHASES[phaseIdx],
      progress: Math.round(progress),
      completedCount,
      receipts: receipts.slice()
    };
  }

  return { step, getSnapshot };
}