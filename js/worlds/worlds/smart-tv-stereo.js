import * as THREE from "three";

export const SMART_TV_STEREO_META = Object.freeze({
  zoneId: "LM-MEDIA",
  title: "Smart TV & Multi-Transport Stereo Hub",
  channels: [
    "Spotify",
    "YouTube",
    "Apple Music",
    "SABC TV",
    "Netflix",
    "DStv"
  ],
  anchor: [-320, 0, 240],
  baseTopY: 0.4,
  scaleMetersPerUnit: 1,
  entity: "Entity K2026244798",
  reg: "2026/244798/07",
  csd: "MAAA1704550",
  release: "v6.0.0-demo1",
  operating_demo: true,
  live_release: false,
  DISABLED_NON_SETTLEMENT: true,
  SETTLEMENT_REMOVED: true
});

const MX = SMART_TV_STEREO_META.anchor[0];
const MZ = SMART_TV_STEREO_META.anchor[2];
const M_DECK_Y = SMART_TV_STEREO_META.baseTopY;

export const MEDIA_HUB_RINGS = Object.freeze([
  { id: "MEDIA-SMARTTV", name: "Apartment Smart TV Hub", channel: "SABC TV", x: MX - 26, z: MZ + 18, color: "#38bdf8" },
  { id: "MEDIA-STEREO", name: "Transport Cabin Stereo", channel: "Spotify", x: MX + 26, z: MZ + 18, color: "#34d399" },
  { id: "MEDIA-BROADCAST", name: "Stream & Satellite Relay", channel: "DStv", x: MX, z: MZ - 34, color: "#fbbf24" }
]);

function seatOnDeck(object3D, deckY = M_DECK_Y) {
  object3D.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object3D);
  if (!box.isEmpty()) {
    object3D.position.y += deckY - box.min.y;
    object3D.updateMatrixWorld(true);
  }
  return object3D;
}

function makeMediaBanner(titleText, subText, accent = "#38bdf8") {
  const canvas = document.createElement("canvas");
  canvas.width = 420;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(7, 11, 22, 0.94)";
  ctx.fillRect(6, 6, 408, 84);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 408, 84);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(titleText, 210, 34);

  ctx.fillStyle = accent;
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillText(subText, 210, 66);

  const tex = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(26, 6.0, 1);

  return {
    sprite,
    updateText(nextTitle, nextSub) {
      ctx.fillStyle = "rgba(7, 11, 22, 0.94)";
      ctx.fillRect(8, 8, 404, 80);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, 408, 84);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText(nextTitle, 210, 34);

      ctx.fillStyle = accent;
      ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillText(nextSub, 210, 66);
      tex.needsUpdate = true;
    }
  };
}

export function installSmartTvStereoHub(scene) {
  const mediaGroup = new THREE.Group();
  mediaGroup.name = "SmartTvAndStereoHub2550";

  // Media Lounge Deck seated flush on ground (y = 0)
  const loungeDeck = new THREE.Mesh(
    new THREE.BoxGeometry(156, 0.4, 156),
    new THREE.MeshStandardMaterial({ color: "#111e38", roughness: 0.78, metalness: 0.2 })
  );
  loungeDeck.position.set(MX, 0, MZ);
  seatOnDeck(loungeDeck, 0);
  mediaGroup.add(loungeDeck);

  // Smart TV Wall & Screen seated flush on M_DECK_Y
  const tvAssembly = new THREE.Group();
  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(34, 20, 3.2),
    new THREE.MeshStandardMaterial({ color: "#0f172a", metalness: 0.5, roughness: 0.35 })
  );
  tvFrame.position.set(0, 13, 0);
  tvAssembly.add(tvFrame);

  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(30.5, 16.8),
    new THREE.MeshStandardMaterial({
      color: "#0ea5e9",
      emissive: "#0284c7",
      emissiveIntensity: 0.45,
      roughness: 0.2
    })
  );
  tvScreen.position.set(0, 13, 1.7);
  tvAssembly.add(tvScreen);

  const tvStand = new THREE.Mesh(
    new THREE.BoxGeometry(10, 3.2, 6),
    new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.4, roughness: 0.45 })
  );
  tvStand.position.set(0, 1.6, 0);
  tvAssembly.add(tvStand);

  tvAssembly.position.set(MX, 0, MZ - 16);
  seatOnDeck(tvAssembly, M_DECK_Y);
  mediaGroup.add(tvAssembly);

  // Left & Right Stereo Speaker Towers seated flush on M_DECK_Y
  const speakerCones = [];
  [-24, 24].forEach((offsetX, idx) => {
    const tower = new THREE.Group();
    const cabinet = new THREE.Mesh(
      new THREE.BoxGeometry(7.5, 22, 8.5),
      new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.4, roughness: 0.4 })
    );
    cabinet.position.set(0, 11, 0);
    tower.add(cabinet);

    const woofer = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.4, 1.2, 20),
      new THREE.MeshStandardMaterial({
        color: idx === 0 ? "#38bdf8" : "#34d399",
        emissive: idx === 0 ? "#0284c7" : "#059669",
        emissiveIntensity: 0.45
      })
    );
    woofer.rotation.x = Math.PI / 2;
    woofer.position.set(0, 9, 4.3);
    tower.add(woofer);

    tower.position.set(MX + offsetX, 0, MZ - 14);
    seatOnDeck(tower, M_DECK_Y);
    mediaGroup.add(tower);
    speakerCones.push(woofer);
  });

  let activeChannelIndex = 0;
  let activeChannel = SMART_TV_STEREO_META.channels[activeChannelIndex];

  const banner = makeMediaBanner(
    "SMART TV & CABIN STEREO",
    `ACTIVE: ${activeChannel.toUpperCase()}`,
    "#38bdf8"
  );
  banner.sprite.position.set(MX, M_DECK_Y + 31, MZ - 16);
  mediaGroup.add(banner.sprite);

  // Interactive Media Hub Checkpoint Rings seated flush on M_DECK_Y
  const interactiveRings = [];
  MEDIA_HUB_RINGS.forEach((item) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(10.5, 0.55, 10, 32),
      new THREE.MeshStandardMaterial({
        color: item.color,
        emissive: item.color,
        emissiveIntensity: 0.5
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(item.x, 0, item.z);
    seatOnDeck(ring, M_DECK_Y + 0.15);
    mediaGroup.add(ring);
    interactiveRings.push({ config: item, ring, lastTriggered: 0 });
  });

  scene.add(mediaGroup);

  function setChannel(channelName) {
    const idx = SMART_TV_STEREO_META.channels.indexOf(channelName);
    if (idx >= 0) {
      activeChannelIndex = idx;
      activeChannel = SMART_TV_STEREO_META.channels[idx];
    } else {
      activeChannelIndex = (activeChannelIndex + 1) % SMART_TV_STEREO_META.channels.length;
      activeChannel = SMART_TV_STEREO_META.channels[activeChannelIndex];
    }
    banner.updateText("SMART TV & CABIN STEREO", `ACTIVE: ${activeChannel.toUpperCase()}`);
    return activeChannel;
  }

  function cycleChannel() {
    const nextIdx = (activeChannelIndex + 1) % SMART_TV_STEREO_META.channels.length;
    return setChannel(SMART_TV_STEREO_META.channels[nextIdx]);
  }

  return {
    group: mediaGroup,
    meta: SMART_TV_STEREO_META,
    rings: MEDIA_HUB_RINGS,
    setChannel,
    cycleChannel,
    getChannel: () => activeChannel,
    update(dt, roverPosition, onChannelSwitched) {
      const now = performance.now();
      const pulse = 1 + Math.sin(now * 0.008) * 0.14;
      speakerCones.forEach((cone) => {
        cone.scale.set(pulse, 1, pulse);
      });

      interactiveRings.forEach((entry) => {
        entry.ring.rotation.z += dt * 1.1;
        if (!roverPosition) return;
        const dist = Math.hypot(
          roverPosition.x - entry.config.x,
          roverPosition.z - entry.config.z
        );
        if (dist < 14 && now - entry.lastTriggered > 5000) {
          entry.lastTriggered = now;
          const chosen = entry.config.channel
            ? setChannel(entry.config.channel)
            : cycleChannel();
          if (typeof onChannelSwitched === "function") {
            onChannelSwitched({
              ringId: entry.config.id,
              ringName: entry.config.name,
              channel: chosen
            });
          }
        }
      });
    }
  };import {
  installSmartTvStereoHub,
  SMART_TV_STEREO_META
} from "./worlds/smart-tv-stereo.js";

const smartTvStereo = installSmartTvStereoHub(scene);
const mediaBar = document.getElementById("media-bar");
const mediaActiveTag = document.getElementById("media-active-tag");

function syncMediaUi(channelName) {
  const current = channelName || smartTvStereo.getChannel();
  mediaActiveTag.textContent = `TV/AUX: ${current}`;
  mediaBar.querySelectorAll("button[data-ch]").forEach((btn) => {
    btn.classList.toggle("accent", btn.dataset.ch === current);
  });
}

SMART_TV_STEREO_META.channels.forEach((ch) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.dataset.ch = ch;
  btn.textContent = ch;
  btn.addEventListener("click", () => {
    smartTvStereo.setChannel(ch);
    syncMediaUi(ch);
  });
  mediaBar.appendChild(btn);
});
syncMediaUi(smartTvStereo.getChannel());
}