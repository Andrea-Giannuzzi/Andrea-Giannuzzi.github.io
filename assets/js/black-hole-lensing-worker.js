/* Traces lensing tables (P.computeLensingTable, about 1.5 s of rays) off
 * the main thread for the 3D view, for each new hole and when the camera has
 * moved away from the distance the current table was traced at (see
 * lensingTables in black-hole-3d-core.js). A table that cannot be built
 * comes back as null, and the view then draws the stars at their true
 * positions.
 */
self.window = self;
importScripts("black-hole-physics.js");

self.onmessage = ({ data: { params, cameraRadius } }) => {
  let table = null;
  try {
    table = self.KerrNewmanPhysics.computeLensingTable(params, { cameraRadius });
  } catch (_) {
    table = null;
  }
  self.postMessage({ table });
};
