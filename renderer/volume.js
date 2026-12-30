"use strict";
/* Volume level 0..2 (0%-200%, PotPlayer-style boost).
 * Up to 100% the <video> element volume does the work (gain = 1).
 * Above 100% element volume stays at 1 and a WebAudio GainNode boosts,
 * with a DynamicsCompressor that only engages while boosting so loud
 * peaks do not clip/distort. At/below 100% the compressor is set
 * transparent (threshold 0, ratio 1) so quality is untouched.
 * UMD so node tests can use it. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RMovelyVolume = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const MIN = 0, MAX = 2;
  const clampLevel = v => {
    v = Number(v);
    if (!isFinite(v)) return 1;
    return Math.max(MIN, Math.min(MAX, v));
  };
  function mapping(level) {
    const l = clampLevel(level);
    if (l <= 1) return {
      level: l, elementVolume: l, gain: 1, boosted: false,
      compressor: { threshold: 0, knee: 0, ratio: 1, attack: 0.003, release: 0.25 },
    };
    return {
      level: l, elementVolume: 1, gain: l, boosted: true,
      compressor: { threshold: -12, knee: 18, ratio: 12, attack: 0.003, release: 0.25 },
    };
  }
  const step = (level, delta) => clampLevel(Math.round((clampLevel(level) + delta) * 100) / 100);
  const pct = level => Math.round(clampLevel(level) * 100) + "%";
  return { MIN, MAX, clampLevel, mapping, step, pct };
});
