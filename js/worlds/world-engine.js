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
export const getHubById = (id) => WORLD_HUBS.find((x) => x.id === id) || WORLD_HUBS[0];<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Quebec World V6 — Unified 3D Prototype (v6.0.0-demo1)</title>
  <script type="importmap">
    {
      "imports": {
        "three": "https://unpkg.com/three@0.170.0/build/three.module.js",
        "three/addons/": "https://unpkg.com/three@0.170.0/examples/jsm/"
      }
    }
  </script>
  <style>
    :root {
      --bg: #070b16;
      --panel: rgba(13, 20, 38, 0.9);
      --line: rgba(148, 163, 184, 0.24);
      --ink: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
      --ok: #34d399;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: var(--bg);
      color: var(--ink);
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
    }
    #canvas-host { position: fixed; inset: 0; }
    .hud-top {
      position: fixed;
      top: 12px;
      left: 12px;
      right: 12px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      z-index: 10;
      pointer-events: none;
    }
    .hud-box {
      pointer-events: auto;
      background: var(--panel);
      backdrop-filter: blur(10px);
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 8px 12px;
      font-size: 12px;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(52, 211, 153, 0.16);
      color: var(--ok);
      font-weight: 700;
      font-size: 11px;
      margin-left: 6px;
    }
    .zone-bar {
      position: fixed;
      bottom: 12px;
      left: 12px;
      right: 12px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
      z-index: 10;
      pointer-events: none;
    }
    .zone-bar button, .hud-box a, .hud-box button {
      pointer-events: auto;
      background: var(--panel);
      color: var(--ink);
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 7px 11px;
      font-size: 12px;
      cursor: pointer;
      text-decoration: none;
    }
    .zone-bar button.active {
      background: var(--accent);
      color: #04101f;
      font-weight: 700;
      border-color: var(--accent);
    }
    .side-drawer {
      position: fixed;
      top: 62px;
      right: 12px;
      width: min(340px, calc(100vw - 24px));
      max-height: calc(100vh - 128px);
      overflow-y: auto;
      background: var(--panel);
      backdrop-filter: blur(12px);
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 12px;
      z-index: 12;
      font-size: 12px;
    }
    .side-drawer h3 { margin: 10px 0 6px; font-size: 12px; color: var(--accent); text-transform: uppercase; letter-spacing: 0.04em; }
    .side-drawer h3:first-child { margin-top: 0; }
    .row-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 6px; }
    .row-btns button {
      background: rgba(15, 23, 42, 0.85);
      color: var(--ink);
      border: 1px solid var(--line);
      border-radius: 7px;
      padding: 6px 8px;
      font-size: 11px;
      cursor: pointer;
      text-align: left;
    }
    .row-btns button.selected { border-color: var(--accent); background: rgba(56,