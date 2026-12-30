"use strict";
/* MX-style zoom math. Zoom is a transform on the video element only;
   it never touches the window/canvas size. UMD so node tests can use it. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RMovelyZoom = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const MIN = 0.5, MAX = 4;
  const clampScale = s => Math.max(MIN, Math.min(MAX, s));
  // Pan clamp: the zoomed picture can move, but never get lost off-stage.
  function clampPan(scale, tx, ty, stageW, stageH) {
    if (scale <= 1) return { tx: 0, ty: 0 };
    const mx = stageW * (scale - 1) / 2, my = stageH * (scale - 1) / 2;
    return {
      tx: Math.max(-mx, Math.min(mx, tx)),
      ty: Math.max(-my, Math.min(my, ty)),
    };
  }
  // Zoom around a point (cx, cy relative to stage center): the picture
  // point under the cursor/pinch stays under the cursor/pinch.
  function zoomAt(state, cx, cy, newScale, stageW, stageH) {
    const s = clampScale(newScale);
    const px = (cx - state.tx) / state.scale;
    const py = (cy - state.ty) / state.scale;
    const p = clampPan(s, cx - px * s, cy - py * s, stageW, stageH);
    return { scale: s, tx: p.tx, ty: p.ty };
  }
  return { MIN, MAX, clampScale, clampPan, zoomAt };
});
