export function createCameraTourHud({
  tour,
  container = typeof document !== 'undefined' ? document.body : null,
  pollIntervalMs = 120,
  onIosClick = null,
  onAndroidClick = null,
  onQuickAction = null,
  quickActions = null,
  platformInfo = null,
}) {
  if (!tour) {
    throw new Error('createCameraTourHud requires a tour controller instance.');
  }
  if (!container || typeof document === 'undefined') {
    throw new Error('createCameraTourHud requires a valid DOM container.');
  }

  const defaultPlatformMeta = {
    ios: {
      title: 'iOS Build & Device Sheet',
      channel: 'v6.0.0-demo1 · DEMO / PITCH',
      status: 'TestFlight / Xcode Bridge Ready',
      runtime: 'WebGL + Touch/Gamepad',
      accent: '#60a5fa',
    },
    android: {
      title: 'Android Build & Device Sheet',
      channel: 'v6.0.0-demo1 · DEMO / PITCH',
      status: 'APK / Native Bridge Ready',
      runtime: 'WebGL + Touch/Gamepad',
      accent: '#34d399',
    },
  };

  const getPlatformMeta = (platform) => ({
    ...defaultPlatformMeta[platform],
    ...(platformInfo?.[platform] || {}),
  });

  const defaultQuickActions = [
    { id: 'focus_villa', label: 'Villa View' },
    { id: 'focus_district', label: 'District View' },
    { id: 'focus_logistics', label: 'Logistics View' },
    { id: 'focus_retail', label: 'Retail View' },
    { id: 'toggle_tour', label: 'Toggle Tour' },
    { id: 'ping_device', label: 'Ping Device' },
  ];

  const resolvedQuickActions =
    Array.isArray(quickActions) && quickActions.length > 0
      ? quickActions
      : defaultQuickActions;

  const host = document.createElement('div');
  host.setAttribute('data-tour-hud', 'true');
  host.style.cssText = [
    'position: fixed',
    'left: 50%',
    'bottom: 18px',
    'transform: translateX(-50%)',
    'z-index: 30',
    'display: flex',
    'flex-wrap: wrap',
    'align-items: center',
    'gap: 8px',
    'padding: 8px 12px',
    'border-radius: 12px',
    'background: rgba(15, 20, 28, 0.86)',
    'backdrop-filter: blur(10px)',
    'border: 1px solid rgba(255, 255, 255, 0.14)',
    'color: #f3f6fa',
    'font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'font-size: 12px',
    'line-height: 1.25',
    'box-shadow: 0 8px 28px rgba(0, 0, 0, 0.35)',
    'user-select: none',
  ].join(';');

  const btnBaseCss = [
    'appearance: none',
    'border: 1px solid rgba(255, 255, 255, 0.16)',
    'background: rgba(255, 255, 255, 0.08)',
    'color: #eef2f7',
    'padding: 6px 10px',
    'border-radius: 8px',
    'font-size: 11px',
    'font-weight: 600',
    'cursor: pointer',
    'transition: background 140ms ease, border-color 140ms ease, color 140ms ease',
  ].join(';');

  const makeDivider = () => {
    const div = document.createElement('span');
    div.style.cssText =
      'width: 1px; height: 18px; background: rgba(255,255,255,0.16); margin: 0 2px;';
    return div;
  };

  const sheet = document.createElement('div');
  sheet.setAttribute('data-platform-sheet', 'true');
  sheet.style.cssText = [
    'display: none',
    'position: absolute',
    'left: 0',
    'bottom: calc(100% + 10px)',
    'min-width: 330px',
    'max-width: 460px',
    'padding: 12px 14px',
    'border-radius: 12px',
    'background: rgba(13, 18, 26, 0.94)',
    'backdrop-filter: blur(12px)',
    'border: 1px solid rgba(255, 255, 255, 0.16)',
    'box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45)',
    'color: #f3f6fa',
  ].join(';');

  const sheetHeader = document.createElement('div');
  sheetHeader.style.cssText =
    'display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px;';

  const sheetTitle = document.createElement('div');
  sheetTitle.style.cssText =
    'font-size: 12px; font-weight: 700; letter-spacing: 0.01em;';
  sheetTitle.textContent = 'Build & Device Sheet';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close build sheet');
  closeBtn.style.cssText = [
    btnBaseCss,
    'padding: 3px 8px',
    'font-size: 11px',
    'background: rgba(255, 255, 255, 0.06)',
  ].join(';');
  closeBtn.textContent = '✕';

  sheetHeader.appendChild(sheetTitle);
  sheetHeader.appendChild(closeBtn);

  const sheetStatusGrid = document.createElement('div');
  sheetStatusGrid.style.cssText = [
    'display: grid',
    'grid-template-columns: auto 1fr',
    'gap: 4px 10px',
    'font-size: 11px',
    'color: #cbd5e1',
    'padding: 8px 10px',
    'border-radius: 8px',
    'background: rgba(255, 255, 255, 0.05)',
    'margin-bottom: 10px',
  ].join(';');

  const addStatusRow = (labelText) => {
    const k = document.createElement('span');
    k.style.cssText = 'color: #94a3b8; font-weight: 600;';
    k.textContent = labelText;

    const v = document.createElement('span');
    v.style.cssText =
      'color: #f8fafc; font-variant-numeric: tabular-nums; text-align: right;';
    v.textContent = '--';

    sheetStatusGrid.appendChild(k);
    sheetStatusGrid.appendChild(v);
    return v;
  };

  const statusVal = addStatusRow('Status');
  const channelVal = addStatusRow('Release');
  const runtimeVal = addStatusRow('Target');
  const stopVal = addStatusRow('Active View');
  const feedbackVal = addStatusRow('Last Action');

  const actionsLabel = document.createElement('div');
  actionsLabel.style.cssText =
    'font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; margin-bottom: 6px;';
  actionsLabel.textContent = 'Quick Actions';

  const actionsRow = document.createElement('div');
  actionsRow.style.cssText = 'display: flex; flex-wrap: wrap; gap: 6px;';

  let activeSheetPlatform = null;
  let lastActionSummary = 'Sheet opened';

  const fireQuickAction = (actionDef) => {
    const actionId = actionDef.id;
    const actionLabel = actionDef.label;
    const state = typeof tour.getState === 'function' ? tour.getState() : null;

    if (actionId === 'focus_villa') {
      tour.goTo('villa');
    } else if (actionId === 'focus_district') {
      tour.goTo('district');
    } else if (actionId === 'focus_logistics') {
      tour.goTo('logistics_hub');
    } else if (actionId === 'focus_retail') {
      tour.goTo('retail_block');
    } else if (actionId === 'toggle_tour') {
      if (state && state.running && !state.paused) {
        tour.pause();
      } else {
        tour.resume();
      }
    }

    lastActionSummary = `${actionLabel} (${(activeSheetPlatform || 'device').toUpperCase()})`;

    const payload = {
      actionId,
      actionLabel,
      platform: activeSheetPlatform,
      stop: state?.currentStop || null,
      mood: state?.mood || null,
      timestamp: Date.now(),
    };

    if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
      window.dispatchEvent(
        new CustomEvent('jupiter:quick-action', { detail: payload })
      );
    }

    if (typeof actionDef.onSelect === 'function') {
      actionDef.onSelect(payload);
    }

    if (typeof onQuickAction === 'function') {
      onQuickAction(payload);
    }

    renderSheetDetails();
    update();
  };

  const quickActionListeners = [];

  resolvedQuickActions.forEach((act, idx) => {
    const qBtn = document.createElement('button');
    qBtn.type = 'button';
    qBtn.setAttribute('data-quick-action', act.id || `action_${idx}`);
    qBtn.style.cssText = [
      btnBaseCss,
      'padding: 5px 9px',
      'font-size: 11px',
      'background: rgba(255, 255, 255, 0.09)',
    ].join(';');
    qBtn.textContent = act.label;
    const onSelectClick = () => fireQuickAction(act);
    qBtn.addEventListener('click', onSelectClick);
    quickActionListeners.push({ btn: qBtn, handler: onSelectClick });
    actionsRow.appendChild(qBtn);
  });

  sheet.appendChild(sheetHeader);
  sheet.appendChild(sheetStatusGrid);
  sheet.appendChild(actionsLabel);
  sheet.appendChild(actionsRow);
  host.appendChild(sheet);

  const platformWrap = document.createElement('div');
  platformWrap.style.cssText = 'display: flex; align-items: center; gap: 6px;';

  const iosBtn = document.createElement('button');
  iosBtn.type = 'button';
  iosBtn.setAttribute('data-platform', 'ios');
  iosBtn.style.cssText = [
    btnBaseCss,
    'background: rgba(96, 165, 250, 0.16)',
    'border-color: rgba(96, 165, 250, 0.42)',
    'color: #dbeafe',
  ].join(';');
  iosBtn.textContent = 'iOS';
  iosBtn.title = 'Open iOS Build & Device Sheet';

  const androidBtn = document.createElement('button');
  androidBtn.type = 'button';
  androidBtn.setAttribute('data-platform', 'android');
  androidBtn.style.cssText = [
    btnBaseCss,
    'background: rgba(52, 211, 153, 0.16)',
    'border-color: rgba(52, 211, 153, 0.42)',
    'color: #d1fae5',
  ].join(';');
  androidBtn.textContent = 'Android';
  androidBtn.title = 'Open Android Build & Device Sheet';

  platformWrap.appendChild(iosBtn);
  platformWrap.appendChild(androidBtn);

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.style.cssText = btnBaseCss;
  playBtn.textContent = 'Play';

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.style.cssText = btnBaseCss;
  nextBtn.textContent = 'Next ›';

  const stopButtons = new Map();
  const stops = typeof tour.getStops === 'function' ? tour.getStops() : [];

  const stopsWrap = document.createElement('div');
  stopsWrap.style.cssText =
    'display: flex; flex-wrap: wrap; align-items: center; gap: 6px;';

  stops.forEach((stop) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.style.cssText = btnBaseCss;
    btn.textContent = stop.label.replace(/\s+Overview$/i, '');
    btn.title = `${stop.label} (Sun ${stop.mood?.sunElevationDeg ?? '-'}°)`;
    btn.addEventListener('click', () => {
      tour.goTo(stop.id);
      update();
    });
    stopButtons.set(stop.id, btn);
    stopsWrap.appendChild(btn);
  });

  const telemetryWrap = document.createElement('div');
  telemetryWrap.style.cssText = [
    'display: flex',
    'align-items: center',
    'gap: 10px',
    'padding-left: 2px',
    'font-variant-numeric: tabular-nums',
    'color: #cbd5e1',
  ].join(';');

  const sunReadout = document.createElement('span');
  sunReadout.textContent = 'Sun: --°';

  const soffitReadout = document.createElement('span');
  soffitReadout.textContent = 'Soffit: --';

  const platformStatus = document.createElement('span');
  platformStatus.style.cssText = 'color: #93c5fd; font-weight: 600;';
  platformStatus.textContent = '';

  telemetryWrap.appendChild(sunReadout);
  telemetryWrap.appendChild(soffitReadout);
  telemetryWrap.appendChild(platformStatus);

  host.appendChild(platformWrap);
  host.appendChild(makeDivider());
  host.appendChild(playBtn);
  host.appendChild(nextBtn);
  host.appendChild(makeDivider());
  host.appendChild(stopsWrap);
  host.appendChild(makeDivider());
  host.appendChild(telemetryWrap);

  let statusClearTimer = null;

  const renderSheetDetails = () => {
    if (!activeSheetPlatform) return;
    const meta = getPlatformMeta(activeSheetPlatform);
    const state = typeof tour.getState === 'function' ? tour.getState() : null;
    const elev = state?.mood?.elevationDeg;

    sheet.style.borderColor =
      activeSheetPlatform === 'ios'
        ? 'rgba(96, 165, 250, 0.45)'
        : 'rgba(52, 211, 153, 0.45)';
    sheetTitle.textContent = meta.title;
    sheetTitle.style.color = meta.accent;

    statusVal.textContent = meta.status;
    channelVal.textContent = meta.channel;
    runtimeVal.textContent = meta.runtime;
    stopVal.textContent =
      state?.currentStop?.label +
        (typeof elev === 'number' ? ` (${elev.toFixed(1)}°)` : '') ||
      'Free Camera';
    feedbackVal.textContent = lastActionSummary;
  };

  const openSheet = (platform) => {
    if (platform !== 'ios' && platform !== 'android') return;
    if (activeSheetPlatform === platform && sheet.style.display === 'block') {
      closeSheet();
      return;
    }

    activeSheetPlatform = platform;
    lastActionSummary = `Opened ${platform.toUpperCase()} sheet`;
    sheet.style.display = 'block';
    renderSheetDetails();

    const state = typeof tour.getState === 'function' ? tour.getState() : null;
    const payload = {
      platform,
      sheetOpen: true,
      meta: getPlatformMeta(platform),
      stop: state?.currentStop || null,
      mood: state?.mood || null,
      timestamp: Date.now(),
    };

    platformStatus.textContent =
      platform === 'ios' ? 'iOS Sheet' : 'Android Sheet';
    platformStatus.style.color = platform === 'ios' ? '#93c5fd' : '#6ee7b7';

    if (statusClearTimer !== null) {
      clearTimeout(statusClearTimer);
    }
    statusClearTimer = setTimeout(() => {
      platformStatus.textContent = '';
      statusClearTimer = null;
    }, 2200);

    if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
      window.dispatchEvent(
        new CustomEvent('jupiter:platform-action', { detail: payload })
      );
    }

    const handler = platform === 'ios' ? onIosClick : onAndroidClick;
    if (typeof handler === 'function') {
      handler(payload);
    }
    update();
  };

  const closeSheet = () => {
    if (!activeSheetPlatform && sheet.style.display === 'none') return;
    activeSheetPlatform = null;
    sheet.style.display = 'none';
    update();
  };

  const handleKeyDown = (event) => {
    if (
      event.key === 'Escape' &&
      (activeSheetPlatform !== null || sheet.style.display === 'block')
    ) {
      closeSheet();
    }
  };

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('keydown', handleKeyDown);
  }

  const onIosBtnClick = () => openSheet('ios');
  const onAndroidBtnClick = () => openSheet('android');
  const onCloseBtnClick = () => closeSheet();

  const onPlayClick = () => {
    const state = typeof tour.getState === 'function' ? tour.getState() : null;
    if (state && state.running && !state.paused) {
      tour.pause();
    } else {
      tour.resume();
    }
    update();
  };

  const onNextClick = () => {
    tour.next();
    update();
  };

  iosBtn.addEventListener('click', onIosBtnClick);
  androidBtn.addEventListener('click', onAndroidBtnClick);
  closeBtn.addEventListener('click', onCloseBtnClick);
  playBtn.addEventListener('click', onPlayClick);
  nextBtn.addEventListener('click', onNextClick);

  const update = () => {
    const state = typeof tour.getState === 'function' ? tour.getState() : null;
    const isPlaying = Boolean(state && state.running && !state.paused);
    playBtn.textContent = isPlaying ? 'Pause' : 'Play';
    playBtn.style.background = isPlaying
      ? 'rgba(250, 204, 21, 0.22)'
      : 'rgba(56, 189, 248, 0.22)';
    playBtn.style.borderColor = isPlaying
      ? 'rgba(250, 204, 21, 0.55)'
      : 'rgba(56, 189, 248, 0.55)';

    iosBtn.style.boxShadow =
      activeSheetPlatform === 'ios'
        ? '0 0 0 1px rgba(96, 165, 250, 0.8)'
        : 'none';
    androidBtn.style.boxShadow =
      activeSheetPlatform === 'android'
        ? '0 0 0 1px rgba(52, 211, 153, 0.8)'
        : 'none';

    const activeId = state?.currentStop?.id || null;
    stopButtons.forEach((btn, id) => {
      const isActive = id === activeId;
      btn.style.background = isActive
        ? 'rgba(255, 255, 255, 0.24)'
        : 'rgba(255, 255, 255, 0.08)';
      btn.style.borderColor = isActive
        ? 'rgba(255, 255, 255, 0.52)'
        : 'rgba(255, 255, 255, 0.16)';
      btn.style.color = isActive ? '#ffffff' : '#e2e8f0';
    });

    const elev = state?.mood?.elevationDeg;
    const soffit = state?.mood?.soffitIntensity;
    sunReadout.textContent =
      typeof elev === 'number' ? `Sun: ${elev.toFixed(1)}°` : 'Sun: --°';
    soffitReadout.textContent =
      typeof soffit === 'number' ? `Soffit: ${soffit.toFixed(2)}` : 'Soffit: --';

    if (activeSheetPlatform && sheet.style.display === 'block') {
      renderSheetDetails();
    }
  };

  container.appendChild(host);
  update();

  const timerId = setInterval(update, Math.max(50, pollIntervalMs));

  const destroy = () => {
    clearInterval(timerId);
    if (statusClearTimer !== null) {
      clearTimeout(statusClearTimer);
    }
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('keydown', handleKeyDown);
    }
    quickActionListeners.forEach(({ btn, handler }) => {
      btn.removeEventListener('click', handler);
    });
    iosBtn.removeEventListener('click', onIosBtnClick);
    androidBtn.removeEventListener('click', onAndroidBtnClick);
    closeBtn.removeEventListener('click', onCloseBtnClick);
    playBtn.removeEventListener('click', onPlayClick);
    nextBtn.removeEventListener('click', onNextClick);
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  };

  return { element: host, update, openSheet, closeSheet, destroy };import { createMobileJoystick } from "./mobile-controls.js";
import { createOrbitCameraController } from "./camera-orbit.js";

// Inside initThreeGame(container) after creating `player` and `camera`:
const moveSpeed = 8.5;
const isMobile = session.device === "mobile";

const joystick = isMobile ? createMobileJoystick({ container }) : null;
const cameraOrbit = createOrbitCameraController(camera, {
  container,
  distance: isMobile ? 6.8 : 6.0,
  heightOffset: isMobile ? 2.4 : 2.1,
  lookAtHeight: 1.25,
  enableTouchDrag: isMobile
});
cameraOrbit.snapTo(player);

const camForward = new THREE.Vector3();
const camRight = new THREE.Vector3();
const moveDir = new THREE.Vector3();

const clock = new THREE.Clock();
let rafId = 0;

function animate() {
  rafId = requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (joystick) {
    const stick = joystick.getInput(); // x: [-1..1], y: [-1..1]
    if (stick.lengthSq() > 0) {
      cameraOrbit.getFlatBasis(camForward, camRight);

      moveDir
        .set(0, 0, 0)
        .addScaledVector(camForward, stick.y)
        .addScaledVector(camRight, stick.x);

      if (moveDir.lengthSq() > 0) {
        moveDir.normalize();
        const mag = Math.min(stick.length(), 1);

        player.position.x += moveDir.x * moveSpeed * mag * dt;
        player.position.z += moveDir.z * moveSpeed * mag * dt;
        player.rotation.y = Math.atan2(moveDir.x, moveDir.z);
      }
    }
  }

  cameraOrbit.update(player, dt);
  renderer.render(scene, camera);
}
animate();
}