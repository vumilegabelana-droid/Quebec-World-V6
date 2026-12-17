<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — QR Release Link &amp; Card Builder</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #070b14;
      --panel: #0e1626;
      --panel-2: #131f36;
      --border: #253654;
      --text: #eef4ff;
      --muted: #93a7c8;
      --accent: #38bdf8;
      --accent-soft: rgba(56, 189, 248, 0.14);
      --ok: #34d399;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 20px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.45;
    }

    .app {
      max-width: 980px;
      margin: 0 auto;
      display: grid;
      gap: 18px;
    }

    .topbar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 14px 18px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
    }

    .topbar h1 {
      margin: 0;
      font-size: 1.15rem;
    }

    .topbar p {
      margin: 2px 0 0;
      font-size: 0.85rem;
      color: var(--muted);
    }

    .badge {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 6px 10px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      border: 1px solid rgba(56, 189, 248, 0.35);
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 18px;
      align-items: start;
    }

    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px;
      display: grid;
      gap: 14px;
    }

    .card h2 {
      margin: 0;
      font-size: 1rem;
    }

    .fields {
      display: grid;
      gap: 12px;
    }

    label {
      display: grid;
      gap: 5px;
      font-size: 0.85rem;
      color: var(--muted);
    }

    input,
    select,
    textarea {
      width: 100%;
      padding: 9px 11px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--panel-2);
      color: var(--text);
      font-size: 0.9rem;
    }

    textarea {
      min-height: 76px;
      resize: vertical;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8rem;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    button {
      padding: 9px 14px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--panel-2);
      color: var(--text);
      font-weight: 600;
      font-size: 0.85rem;
      cursor: pointer;
    }

    button.primary {
      background: var(--accent);
      color: #04101d;
      border-color: var(--accent);
    }

    .qr-preview {
      display: grid;
      place-items: center;
      gap: 10px;
      padding: 16px;
      border-radius: 10px;
      background: #ffffff;
      color: #090d16;
    }

    .qr-preview canvas {
      display: block;
      max-width: 100%;
      height: auto;
    }

    .qr-caption {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.78rem;
      text-align: center;
      word-break: break-all;
    }

    .status {
      min-height: 1.2em;
      font-size: 0.82rem;
      color: var(--ok);
    }

    .meta-box {
      padding: 12px;
      border-radius: 8px;
      background: var(--panel-2);
      border: 1px solid var(--border);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.76rem;
      color: var(--muted);
      white-space: pre-wrap;
      word-break: break-word;
    }

    @media print {
      body {
        background: #ffffff;
        color: #090d16;
        padding: 0;
      }

      .no-print {
        display: none !important;
      }

      .app {
        max-width: none;
      }

      .card {
        background: #ffffff;
        color: #090d16;
        border: 1px solid #cbd5e1;
      }

      .qr-caption {
        color: #090d16;
      }
    }
  </style>
</head>
<body>
  <main class="app">
    <header class="topbar">
      <div>
        <h1>Quebec World V6 — QR Release Link &amp; Card</h1>
        <p>Non-settlement operating demo helper · Zero PII · Manual copy-and-paste release</p>
      </div>
      <span class="badge">operating_demo: true · live_release: false</span>
    </header>

    <section class="grid">
      <div class="card no-print">
        <h2>Release Parameters</h2>
        <div class="fields">
          <label>
            Base Lobby URL
            <input id="baseUrlInput" type="url" />
          </label>
          <label>
            Role
            <select id="roleSelect">
              <option value="JUPITER_LEARNER">JUPITER_LEARNER</option>
              <option value="OPEN_WORLD_EXPLORER">OPEN_WORLD_EXPLORER</option>
              <option value="WORLD_ARCHITECT">WORLD_ARCHITECT</option><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quebec World V6 — QR Release Link &amp; Card Builder</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #070b14;
      --panel: #0e1626;
      --panel-2: #131f36;
      --border: #253654;
      --text: #eef4ff;
      --muted: #93a7c8;
      --accent: #38bdf8;
      --accent-soft: rgba(56, 189, 248, 0.14);
      --ok: #34d399;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 20px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.45;
    }

    .app {
      max-width: 980px;
      margin: 0 auto;
      display: grid;
      gap: 18px;
    }

    .topbar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 14px 18px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
    }

    .topbar h1 {
      margin: 0;
      font-size: 1.15rem;
    }

    .topbar p {
      margin: 2px 0 0;
      font-size: 0.85rem;
      color: var(--muted);
    }

    .badge {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 6px 10px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      border: 1px solid rgba(56, 189, 248, 0.35);
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 18px;
      align-items: start;
    }

    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px;
      display: grid;
      gap: 14px;
    }

    .card h2 {
      margin: 0;
      font-size: 1rem;
    }

    .fields {
      display: grid;
      gap: 12px;
    }

    label {
      display: grid;
      gap: 5px;
      font-size: 0.85rem;
      color: var(--muted);
    }

    input