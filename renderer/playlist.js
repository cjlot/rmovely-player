"use strict";
/* Playlist ordering: natural sort (ep2 before ep10) for the multi-drop
 * queue. UMD so node tests can use it. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RMovelyPlaylist = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const VIDEO_EXT = /\.(mp4|mkv|webm|mov|avi|wmv|flv|m4v|ts|m2ts|mpg|mpeg|3gp|mp3|m4a|flac|wav|ogg)$/i;
  const isVideoPath = p => typeof p === "string" && VIDEO_EXT.test(p);
  const baseName = p => String(p).split(/[\\/]/).pop();

  // Natural compare: split into digit / non-digit chunks, compare
  // digit chunks numerically ("video2" < "video10"), rest case-insensitively.
  function naturalCompare(a, b) {
    const ca = String(a).match(/\d+|\D+/g) || [];
    const cb = String(b).match(/\d+|\D+/g) || [];
    for (let i = 0; i < Math.max(ca.length, cb.length); i++) {
      if (ca[i] === undefined) return -1;
      if (cb[i] === undefined) return 1;
      const na = /^\d+$/.test(ca[i]), nb = /^\d+$/.test(cb[i]);
      if (na && nb) {
        const d = Number(ca[i]) - Number(cb[i]);
        if (d) return d;
        if (ca[i].length !== cb[i].length) return ca[i].length - cb[i].length;
      } else {
        const d = ca[i].toLowerCase().localeCompare(cb[i].toLowerCase());
        if (d) return d;
      }
    }
    return 0;
  }
  const sortPaths = paths =>
    [...paths].filter(isVideoPath).sort((x, y) => naturalCompare(baseName(x), baseName(y)));

  return { VIDEO_EXT, isVideoPath, baseName, naturalCompare, sortPaths };
});
