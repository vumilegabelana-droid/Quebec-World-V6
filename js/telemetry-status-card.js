export function createTelemetryStatusCard({
  container = document.body,
  eventsUrl = "http://localhost:8787/events",
  maxRecent = 6
} = {}) {
  let eventSource = null;
  let reconnectTimer = null;
  let closed = false;
  const recentTransitions = [];

  const rootEl = document.createElement("aside");
  rootEl.setAttribute("aria-label", "Live zone telemetry");
  Object.assign(rootEl.style, {
    position: "fixed",
    top: "max(16px, env(safe-area-inset-top))",
    right: "max(16px, env(safe-area-inset-right))",
    width: "min(320px, calc(100vw - 32px))",
    background: "rgba(11, 18, 34, 0.88)",
    border: "1px solid rgba(255, 255, 255, 0.14)",
    borderRadius: "16px",
    padding: "14px",
    color: "#f3f6fc",
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: "13px",
    boxShadow: "0 14px 36px rgba(0, 0, 0, 0.42)",
    backdropFilter: "blur(10px)",
    zIndex: "40",
    pointerEvents: "auto"
  });

  rootEl.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
      <div style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px;letter-spacing:0.02em;">
        <span data-role="status-dot" style="width:8px;height:8px;border-radius:50%;background:#f59e0b;display:inline-block;"></span>
        <span>Live Telemetry</span>
      </div>
      <span data-role="status-text" style="font-size:11px;color:#9fb0cc;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">connecting</span>
    </div>

    <div data-role="latest-box" style="background:rgba(22,34,59,0.9);border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:10px 12px;margin-bottom:10px;">
      <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#38bdf8;margin-bottom:4px;">Latest Transition</div>
      <div data-role="latest-main" style="font-weight:700;font-size:14px;line-height:1.3;">Waiting for event...</div>
      <div data-role="latest-meta" style="margin-top:4px;font-size:11px;color:#9fb0cc;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-all;">sid: — · ts: —</div>
    </div>

    <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#9fb0cc;margin-bottom:6px;">Recent Transitions</div>
    <ul data-role="history-list" style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;max-height:168px;overflow-y:auto;"></ul>
  `;

  container.appendChild(rootEl);

  const statusDot = rootEl.querySelector('[data-role="status-dot"]');
  const statusText = rootEl.querySelector('[data-role="status-text"]');
  const latestMain = rootEl.querySelector('[data-role="latest-main"]');
  const latestMeta = rootEl.querySelector('[data-role="latest-meta"]');
  const historyList = rootEl.querySelector('[data-role="history-list"]');

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatShortTime(evt) {
    if (evt.isoTimestamp) {
      const d = new Date(evt.isoTimestamp);
      if (!Number.isNaN(d.getTime())) return d.toLocaleTimeString([], { hour12: false });
    }
    if (typeof evt.timestamp === "number") {
      const d = new Date(evt.timestamp);
      if (!Number.isNaN(d.getTime())) return d.toLocaleTimeString([], { hour12: false });
    }
    return "—";
  }

  function setConnectionState(state, label) {
    if (state === "live") {
      statusDot.style.background = "#22c55e";
      statusText.style.color = "#4ade80";
    } else if (state === "error") {
      statusDot.style.background = "#f87171";
      statusText.style.color = "#f87171";
    } else {
      statusDot.style.background = "#f59e0b";
      statusText.style.color = "#9fb0cc";
    }
    statusText.textContent = label;
  }

  function render() {
    const latest = recentTransitions[0];
    if (!latest) {
      latestMain.textContent = "Waiting for event...";
      latestMeta.textContent = "sid: — · ts: —";
    } else {
      const zoneLabel = escapeHtml(latest.zone || "default");
      const spawnLabel = escapeHtml(latest.spawn || "fallback");
      const districtLabel = latest.district ? ` (${escapeHtml(latest.district)})` : "";
      latestMain.innerHTML = `${zoneLabel} → <span style="color:#38bdf8;">${spawnLabel}</span><span style="font-weight:400;color:#9fb0cc;">${districtLabel}</span>`;
      latestMeta.textContent = `sid: ${escapeHtml(latest.sid || "—")} · ${formatShortTime(latest)}`;
    }

    const items = recentTransitions.slice(1, maxRecent + 1);
    historyList.innerHTML = items
      .map((item) => {
        const z = escapeHtml(item.zone || "default");
        const s = escapeHtml(item.spawn || "fallback");
        const sid = escapeHtml(item.sid || "—");
        const t = formatShortTime(item);
        return `
          <li style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:9px;padding:6px 8px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="min-width:0;">
              <div style="font-weight:600;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${z} → ${s}</div>
              <div style="font-size:10px;color:#9fb0cc;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">sid: ${sid}</div>
            </div>
            <span style="font-size:10px;color:#9fb0cc;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;flex-shrink:0;">${t}</span>
          </li>
        `;
      })
      .join("");
  }

  function pushTransition(evt, atHead = true) {
    if (!evt || typeof evt !== "object") return;
    if (atHead) {
      recentTransitions.unshift(evt);
      if (recentTransitions.length > maxRecent + 1) {
        recentTransitions.pop();
      }
    } else {
      recentTransitions.push(evt);
      if (recentTransitions.length > maxRecent + 1) {
        recentTransitions.length = maxRecent + 1;
      }
    }
    render();
  }

  function connect() {
    if (closed) return;
    if (eventSource) {
      eventSource.close();
      eventSource = null;
    }

    setConnectionState("connecting", "connecting");
    const es = new EventSource(eventsUrl);
    eventSource = es;

    es.onopen = () => {
      if (!closed) setConnectionState("live", "live");
    };

    es.addEventListener("history", (e) => {
      try {
        const parsed = JSON.parse(e.data);
        const list = Array.isArray(parsed.transitions) ? parsed.transitions : [];
        recentTransitions.length = 0;
        for (let i = list.length - 1; i >= 0 && recentTransitions.length < maxRecent + 1; i--) {
          recentTransitions.push(list[i]);
        }
        render();
      } catch (_) {
        // Ignore malformed history payload
      }
    });

    es.addEventListener("zone_transition", (e) => {
      try {
        const evt = JSON.parse(e.data);
        pushTransition(evt, true);
      } catch (_) {
        // Ignore malformed event payload
      }
    });

    es.onerror = () => {
      if (closed) return;
      setConnectionState("error", "retrying");
      es.close();
      eventSource = null;
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connect, 2500);
    };
  }

  render();
  connect();

  return {
    pushLocalEvent(evt) {
      pushTransition(evt, true);
    },
    dispose() {
      closed = true;
      clearTimeout(reconnectTimer);
      if (eventSource) {
        eventSource.close();
        eventSource = null;
      }
      rootEl.remove();
    }
  };
}