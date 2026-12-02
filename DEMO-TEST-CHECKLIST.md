# Full 3D Demo — Acceptance Checklist

**Fixed launch URL:** https://vumilegabelana-droid.github.io/Quebec-World-V6/

**Candidate status:** pending manual desktop and mobile testing. Do not call the build locked or tested until all applicable checks below pass.

## Before testing

- [ ] Confirm the GitHub Pages workflow for the candidate commit completed successfully: [Pages workflow runs](https://github.com/vumilegabelana-droid/Quebec-World-V6/actions/workflows/pages/pages-build-deployment).
- [ ] Open the fixed launch URL in a fresh browser tab after deployment; use a hard refresh if an older cached page appears.
- [ ] Confirm an internet connection and WebGL support. The Three.js modules load from a CDN.
- [ ] Record test date, candidate commit SHA, device model/OS, browser name/version, and tester.

## Desktop (Chrome and Safari where available)

- [ ] Root URL opens the full 3D world and does not show a blank page or WebGL error.
- [ ] Initial camera shows the world overview with streets and buildings visible.
- [ ] Orbit by dragging and zoom in/out; confirm controls remain responsive.
- [ ] Select several buildings from the Grid-01—24 list and by clicking visible building geometry.
- [ ] Select Landmark-01 and confirm its camera focus and label.
- [ ] Open Lobby-01, Office-01, Conference-01, and Bedroom-01; confirm each room renders.
- [ ] Exit each room and confirm the selected building/landmark and street context return.
- [ ] Use World Overview and Street controls; resize the browser window and confirm the canvas adapts.
- [ ] Check browser console for uncaught errors or failed Three.js imports.

## Mobile (at least one iOS Safari and one Android Chrome device, if available)

- [ ] Open the same fixed root URL in the full browser, not an in-app webview.
- [ ] Confirm the 3D world loads, with no overflow covering all scene controls.
- [ ] Test touch orbit, pinch zoom, building selection, Landmark-01, and room entry/exit.
- [ ] Confirm labels and buttons are legible, tappable, and do not block the central scene.
- [ ] Rotate the device between portrait and landscape; confirm the scene resizes.
- [ ] Leave the scene open for at least two minutes; check for browser reload, severe lag, or device overheating.

## Record results

- Desktop result: **pending**
- Mobile result: **pending**
- Candidate commit SHA: **pending**
- Test date / tester: **pending**
- Devices and browser versions: **pending**
- Known issues / notes: **none recorded yet**

## Lock decision

When every applicable test passes, update this file with the tested commit SHA and actual device/browser results. Freeze that candidate for sponsor demos. Keep further code changes on a development branch until the checklist is rerun and a new demo candidate is accepted.
