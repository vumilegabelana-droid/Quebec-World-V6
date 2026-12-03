export const WORLD_SCALE = Object.freeze({
  regionCountX: 8,
  regionCountZ: 8,
  regionSize: 640,
  totalSize: 5120,
  demoGridSize: 50
});

export const RESEARCH_MANUFACTURING_SECTORS = Object.freeze({
  alpha: {
    id: 'alpha', code: 'ALPHA', name: 'Heavy Fabrication & Forging',
    worldPos: [-1600, 0, -1600], demoPos: [-15, 0, -15], color: 0x00ff88,
    initialStatus: { machineryStatus: 'Ready (Sim)', testingStatus: 'Pending (Sim)', dispatchStatus: 'Standby (Sim)' }
  },
  beta: {
    id: 'beta', code: 'BETA', name: 'Scaled Pilot Assembly Line',
    worldPos: [1600, 0, -1600], demoPos: [15, 0, -15], color: 0x38bdf8,
    initialStatus: { machineryStatus: 'Ready (Sim)', testingStatus: 'Pending (Sim)', dispatchStatus: 'Standby (Sim)' }
  },
  gamma: {
    id: 'gamma', code: 'GAMMA', name: 'Physical Prototyping & Outdoor Testing',
    worldPos: [-1600, 0, 1600], demoPos: [-15, 0, 15], color: 0xc084fc,
    initialStatus: { machineryStatus: 'Standby (Sim)', testingStatus: 'Pending (Sim)', dispatchStatus: 'Standby (Sim)' }
  },
  delta: {
    id: 'delta', code: 'DELTA', name: 'Logistics, Material Hub & Courier Bay',
    worldPos: [1600, 0, 1600], demoPos: [15, 0, 15], color: 0xffb703,
    initialStatus: { machineryStatus: 'Ready (Sim)', testingStatus: 'Not Required (Sim)', dispatchStatus: 'Standby (Sim)' }
  }
});

const deptRows = [
  ['member-banking', 'Member Banking', 'Member Banking Host', 'public', 'plaza', 0, 0, 0x38bdf8],
  ['world-welcome', 'World Welcome & Visitor Services', 'Welcome Host', 'public', 'plaza', -4, 0, 0x00ff88],
  ['community-relations', 'Community Relations', 'Community Host', 'public', 'plaza', 4, 0, 0x00ff88],
  ['alpha-fabrication', 'Heavy Fabrication', 'Fabrication Host', 'public', 'alpha', -18, -16, 0x00ff88],
  ['alpha-forging', 'Forging & Materials', 'Materials Host', 'private', 'alpha', -12, -16, 0xfbbf24],
  ['alpha-research', 'Industrial Research', 'Research Host', 'private', 'alpha', -18, -10, 0x00ff88],
  ['alpha-quality', 'Quality & Safety', 'Quality Host', 'public', 'alpha', -12, -10, 0x38bdf8],
  ['beta-assembly', 'Pilot Assembly', 'Assembly Host', 'public', 'beta', 12, -16, 0x38bdf8],
  ['beta-robotics', 'Robotics & Automation', 'Robotics Host', 'private', 'beta', 18, -16, 0xc084fc],
  ['beta-inventory', 'Pilot Inventory', 'Inventory Host', 'public', 'beta', 12, -10, 0x00ff88],
  ['beta-certification', 'Product Certification', 'Certification Host', 'private', 'beta', 18, -10, 0xfbbf24],
  ['gamma-prototyping', 'Physical Prototyping', 'Prototype Host', 'public', 'gamma', -18, 10, 0xc084fc],
  ['gamma-testing', 'Outdoor Testing', 'Testing Host', 'public', 'gamma', -12, 10, 0x00ff88],
  ['gamma-durability', 'Durability & Compliance', 'Compliance Host', 'private', 'gamma', -18, 16, 0xfbbf24],
  ['gamma-field-ops', 'Field Operations', 'Field Ops Host', 'public', 'gamma', -12, 16, 0x38bdf8],
  ['delta-logistics', 'Logistics & Materials', 'Logistics Host', 'public', 'delta', 12, 10, 0xffb703],
  ['delta-courier', 'Courier Dispatch', 'Courier Host', 'public', 'delta', 18, 10, 0x00ff88],
  ['delta-warehousing', 'Warehousing & Racks', 'Warehouse Host', 'private', 'delta', 12, 16, 0x38bdf8],
  ['delta-commerce', 'Commerce & Settlement', 'Commerce Host', 'private', 'delta', 18, 16, 0xc084fc],
  ['executive-governance', 'Executive Governance', 'Governance Host', 'private', 'plaza', 0, 5, 0xfbbf24]
];

export const FACTION_DEPARTMENTS_20 = Object.freeze(deptRows.map(
  ([id, deptName, npcTitle, scope, zone, x, z, fallbackColor], index) => ({
    id,
    index: index + 1,
    deptName,
    npcTitle,
    scope,
    zone,
    position: [x, 0, z],
    fallbackColor,
    glbPath: `./assets/models/npc_leader_${id}.glb`,
    greeting: `Welcome to ${deptName}. This is a prototype interaction.`,
    jobs: [
      { id: `${id}-trainee`, title: `${deptName} Trainee`, payQBC: 25 },
      { id: `${id}-coordinator`, title: `${deptName} Coordinator`, payQBC: 50 }
    ]
  })
));
