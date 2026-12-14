import * as THREE from 'three';
import { BaseCharacterRig } from './BaseCharacterRig.js';

export const NPC_ARCHETYPES = {
  // MALE NPCs
  FOUNDER_MALE: {
    characterId: 'qw-v6-char-founder-01',
    displayName: 'Vumile — Founder / CEO & Landlord',
    gender: 'male',
    role: 'FOUNDER',
    hairStyle: 'cropped',
    outfitStyle: 'executive',
    primaryColor: 0x16202a,
    secondaryColor: 0x2b3a4a,
    skinColor: 0x5c3a28,
    accentColor: 0x22c55e,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },
  SECURITY_MALE: {
    characterId: 'qw-v6-npc-sec-m01',
    displayName: 'Estate Compliance Officer (Male)',
    gender: 'male',
    role: 'SECURITY',
    hairStyle: 'cropped',
    outfitStyle: 'tactical',
    primaryColor: 0x111827,
    secondaryColor: 0x1f2937,
    skinColor: 0x4a3123,
    accentColor: 0xef4444,
    hasVisor: true,
    defaultIdleState: 'idle',
  },
  ARCHITECT_MALE: {
    characterId: 'qw-v6-npc-arch-m01',
    displayName: 'Infrastructure Lead (Male)',
    gender: 'male',
    role: 'ARCHITECT',
    hairStyle: 'cropped',
    outfitStyle: 'executive',
    primaryColor: 0x334155,
    secondaryColor: 0xd97706,
    skinColor: 0x8d5524,
    accentColor: 0xf59e0b,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },

  // FEMALE NPCs
  OPERATIONS_DIRECTOR_FEMALE: {
    characterId: 'qw-v6-npc-ops-f01',
    displayName: 'Director of Operations (Female)',
    gender: 'female',
    role: 'EXECUTIVE',
    hairStyle: 'updo',
    outfitStyle: 'executive',
    primaryColor: 0x1e293b,
    secondaryColor: 0x475569,
    skinColor: 0x6d4730,
    accentColor: 0x22c55e,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },
  CONCIERGE_FEMALE: {
    characterId: 'qw-v6-npc-concierge-f01',
    displayName: 'Tenant Concierge (Female)',
    gender: 'female',
    role: 'CONCIERGE',
    hairStyle: 'bob',
    outfitStyle: 'executive',
    primaryColor: 0x1e3a8a,
    secondaryColor: 0x3b82f6,
    skinColor: 0xc68642,
    accentColor: 0x38bdf8,
    defaultIdleState: 'idle',
  },
  SECURITY_FEMALE: {
    characterId: 'qw-v6-npc-sec-f01',
    displayName: 'District Patrol Officer (Female)',
    gender: 'female',
    role: 'SECURITY',
    hairStyle: 'ponytail',
    outfitStyle: 'tactical',
    primaryColor: 0x111827,
    secondaryColor: 0x374151,
    skinColor: 0x8d5524,
    accentColor: 0xef4444,
    hasVisor: true,
    defaultIdleState: 'idle',
  },
};

export class NPCCharacter extends BaseCharacterRig {
  constructor(archetypeKey = 'CONCIERGE_FEMALE', options = {}) {
    const preset = NPC_ARCHETYPES[archetypeKey] || NPC_ARCHETYPES.CONCIERGE_FEMALE;
    super({
      ...preset,
      ...options,
    });

    this.waypoints = options.waypoints || [];
    this.currentWaypointIndex = 0;
    this.patrolSpeed = options.patrolSpeed || 1.75;
    this.interactRadius = options.interactRadius || 2.6;
    this.waitTimer = 0;
    this.isPlayerNearby = false;
    this.dialogueLines = options.dialogueLines || [
      `Welcome to Quebec World V6. I am ${this.config.displayName}.`,
    ];
  }

  update(delta, elapsedTime, playerPosition = null) {
    let animState = this.config.defaultIdleState || 'idle';
    let speedRatio = 0;

    if (playerPosition) {
      const dist = this.root.position.distanceTo(playerPosition);
      this.isPlayerNearby = dist <= this.interactRadius;

      if (this.isPlayerNearby) {
        const dx = playerPosition.x - this.root.position.x;
        const dz = playerPosition.z - this.root.position.z;
        const targetAngle = Math.atan2(dx, dz);
        this.root.rotation.y += (targetAngle - this.root.rotation.y) * Math.min(1, delta * 8);

        animState = this.config.role === 'FOUNDER' ? 'mark_sign_off' : 'talk';
        this.updatePose(animState, elapsedTime, 0);
        return;
      }
    }

    if (this.waypoints.length > 0) {
      if (this.waitTimer > 0) {
        this.waitTimer -= delta;
      } else {
        const target = this.waypoints[this.currentWaypointIndex];
        const toTarget = new THREE.Vector3().subVectors(target, this.root.position);
        toTarget.y = 0;
        const dist = toTarget.length();

        if (dist < 0.15) {
          this.waitTimer = 2.5;
          this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
        } else {
          toTarget.normalize();
          this.root.position.addScaledVector(toTarget, this.patrolSpeed * delta);

          const targetAngle = Math.atan2(toTarget.x, toTarget.z);
          this.root.rotation.y += (targetAngle - this.root.rotation.y) * Math.min(1, delta * 8);

          animState = 'walk';
          speedRatio = this.patrolSpeed / 4.2;
        }
      }
    }

    this.updatePose(animState, elapsedTime, speedRatio);
  }import * as THREE from 'three';
import { BaseCharacterRig } from './BaseCharacterRig.js';

export const NPC_ARCHETYPES = {
  // MALE NPCs
  FOUNDER_MALE: {
    characterId: 'qw-v6-char-founder-01',
    displayName: 'Vumile — Founder / CEO & Landlord',
    gender: 'male',
    role: 'FOUNDER',
    hairStyle: 'cropped',
    outfitStyle: 'executive',
    primaryColor: 0x16202a,
    secondaryColor: 0x2b3a4a,
    skinColor: 0x5c3a28,
    accentColor: 0x22c55e,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },
  SECURITY_MALE: {
    characterId: 'qw-v6-npc-sec-m01',
    displayName: 'Estate Compliance Officer (Male)',
    gender: 'male',
    role: 'SECURITY',
    hairStyle: 'cropped',
    outfitStyle: 'tactical',
    primaryColor: 0x111827,
    secondaryColor: 0x1f2937,
    skinColor: 0x4a3123,
    accentColor: 0xef4444,
    hasVisor: true,
    defaultIdleState: 'idle',
  },
  ARCHITECT_MALE: {
    characterId: 'qw-v6-npc-arch-m01',
    displayName: 'Infrastructure Lead (Male)',
    gender: 'male',
    role: 'ARCHITECT',
    hairStyle: 'cropped',
    outfitStyle: 'executive',
    primaryColor: 0x334155,
    secondaryColor: 0xd97706,
    skinColor: 0x8d5524,
    accentColor: 0xf59e0b,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },

  // FEMALE NPCs
  OPERATIONS_DIRECTOR_FEMALE: {
    characterId: 'qw-v6-npc-ops-f01',
    displayName: 'Director of Operations (Female)',
    gender: 'female',
    role: 'EXECUTIVE',
    hairStyle: 'updo',
    outfitStyle: 'executive',
    primaryColor: 0x1e293b,
    secondaryColor: 0x475569,
    skinColor: 0x6d4730,
    accentColor: 0x22c55e,
    hasTablet: true,
    defaultIdleState: 'inspect_console',
  },
  CONCIERGE_FEMALE: {
    characterId: 'qw-v6-npc-concierge-f01',
    displayName: 'Tenant Concierge (Female)',
    gender: 'female',
    role: 'CONCIERGE',
    hairStyle: 'bob',
    outfitStyle: 'executive',
    primaryColor: 0x1e3a8a,
    secondaryColor: 0x3b82f6,
    skinColor: 0xc68642,
    accentColor: 0x38bdf8,
    defaultIdleState: 'idle',
  },
  SECURITY_FEMALE: {
    characterId: 'qw-v6-npc-sec-f01',
    displayName: 'District Patrol Officer (Female)',
    gender: 'female',
    role: 'SECURITY',
    hairStyle: 'ponytail',
    outfitStyle: 'tactical',
    primaryColor: 0x111827,
    secondaryColor: 0x374151,
    skinColor: 0x8d5524,
    accentColor: 0xef4444,
    hasVisor: true,
    defaultIdleState: 'idle',
  },
};

export class NPCCharacter extends BaseCharacterRig {
  constructor(archetypeKey = 'CONCIERGE_FEMALE', options = {}) {
    const preset = NPC_ARCHETYPES[archetypeKey] || NPC_ARCHETYPES.CONCIERGE_FEMALE;
    super({
      ...preset,
      ...options,
    });

    this.waypoints = options.waypoints || [];
    this.currentWaypointIndex = 0;
    this.patrolSpeed = options.patrolSpeed || 1.75;
    this.interactRadius = options.interactRadius || 2.6;
    this.waitTimer = 0;
    this.isPlayerNearby = false;
    this.dialogueLines = options.dialogueLines || [
      `Welcome to Quebec World V6. I am ${this.config.displayName}.`,
    ];
  }

  update(delta, elapsedTime, playerPosition = null) {
    let animState = this.config.defaultIdleState || 'idle';
    let speedRatio = 0;

    if (playerPosition) {
      const dist = this.root.position.distanceTo(playerPosition);
      this.isPlayerNearby = dist <= this.interactRadius;

      if (this.isPlayerNearby) {
        const dx = playerPosition.x - this.root.position.x;
        const dz = playerPosition.z - this.root.position.z;
        const targetAngle = Math.atan2(dx, dz);
        this.root.rotation.y += (targetAngle - this.root.rotation.y) * Math.min(1, delta * 8);

        animState = this.config.role === 'FOUNDER' ? 'mark_sign_off' : 'talk';
        this.updatePose(animState, elapsedTime, 0);
        return;
      }
    }

    if (this.waypoints.length > 0) {
      if (this.waitTimer > 0) {
        this.waitTimer -= delta;
      } else {
        const target = this.waypoints[this.currentWaypointIndex];
        const toTarget = new THREE.Vector3().subVectors(target, this.root.position);
        toTarget.y = 0;
        const dist = toTarget.length();

        if (dist < 0.15) {
          this.waitTimer = 2.5;
          this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
        } else {
          toTarget.normalize();
          this.root.position.addScaledVector(toTarget, this.patrolSpeed * delta);

          const targetAngle = Math.atan2(toTarget.x, toTarget.z);
          this.root.rotation.y += (targetAngle - this.root.rotation.y) * Math.min(1, delta * 8);

          animState = 'walk';
          speedRatio = this.patrolSpeed / 4.2;
        }
      }
    }

    this.updatePose(animState, elapsedTime, speedRatio);
  }
import * as THREE from 'three';
import { PlayerCharacter } from './PlayerCharacter.js';
import { NPCCharacter } from './NPCCharacter.js';

export function initQuebecWorldCharacters(scene, selectedGender = 'female') {
  // 1. Spawn Selected User Player ('MALE_EXPLORER' or 'FEMALE_EXPLORER')
  const presetKey = selectedGender === 'female' ? 'FEMALE_EXPLORER' : 'MALE_EXPLORER';
  const player = new PlayerCharacter(presetKey);
  player.root.position.set(0, 0, 5);
  scene.add(player.root);

  // 2. Spawn Founder (Male) & Operations Director (Female) at Central Plaza
  const founder = new NPCCharacter('FOUNDER_MALE', {
    entity: 'K2026244798 (South Africa) (Pty) Ltd',
    dialogueLines: ['Quebec World V6 OPERATING_DEMO active.'],
  });
  founder.root.position.set(-1.2, 0, -2);
  scene.add(founder.root);

  const opsDirector = new NPCCharacter('OPERATIONS_DIRECTOR_FEMALE', {
    dialogueLines: ['All district lease registries and telemetry nodes are green.'],
  });
  opsDirector.root.position.set(1.2, 0, -2);
  scene.add(opsDirector.root);

  // 3. Spawn Tenant Concierge (Female) & Patrolling Security (Male + Female)
  const concierge = new NPCCharacter('CONCIERGE_FEMALE');
  concierge.root.position.set(3.5, 0, 1.5);
  scene.add(concierge.root);

  const femalePatrol = new NPCCharacter('SECURITY_FEMALE', {
    waypoints: [
      new THREE.Vector3(-5, 0, -4),
      new THREE.Vector3(5, 0, -4),
      new THREE.Vector3(5, 0, 4),
      new THREE.Vector3(-5, 0, 4),
    ],
  });
  femalePatrol.root.position.set(-5, 0, -4);
  scene.add(femalePatrol.root);

  const npcs = [founder, opsDirector, concierge, femalePatrol];

  return { player, npcs };
}
}