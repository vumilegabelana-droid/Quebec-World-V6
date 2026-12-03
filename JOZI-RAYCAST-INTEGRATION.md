# Jozi District Raycast Integration

The Jozi selector is provided at `js/jozi-raycast-selector.js` and remains opt-in. It does not modify or replace the existing 24-building and Landmark-01 raycast logic in `world-3d.html`.

## Scene prerequisites

Before enabling it, `world-3d.html` must expose or import:

1. `renderer.domElement`
2. `camera`
3. a `THREE.Group` named `joziDistrictGroup`
4. modular Jozi meshes tagged with `mesh.userData.layer = 'jozi-modular'`
5. an `onSelect(buildingData, hitMesh)` callback

## Intended hookup

```js
import { attachJoziRaycastSelector } from './js/jozi-raycast-selector.js';

const detachJoziRaycast = attachJoziRaycastSelector({
  domElement: renderer.domElement,
  camera,
  group: joziDistrictGroup,
  dragThresholdPx: 6,
  onSelect: (buildingData) => {
    if (buildingData) {
      console.debug('[v6.0.0-demo1] Selected Jozi building:', buildingData);
    }
  }
});
```

## Current status

The active `world-3d.html` scene does not yet define `joziDistrictGroup` and no existing meshes are tagged `jozi-modular`. Therefore the helper is present but not live. Releasing this selector as integrated without those objects would produce no modular-building selections.

For the safest integration, create the Jozi group in the existing building setup and populate it only with the selected modular descendants. Preserve the existing `buildingBodies`, Landmark-01 logic, room entry/exit controls, and checkout/storefront hold.
