"use strict";
/* RMovely Player v1.1 renderer.
 * CORE RULE: this code NEVER resizes the window. The window (canvas)
 * size is set only by the user dragging its edge/corner, or fullscreen.
 * Loading / dropping / auto-next video and zooming leave it untouched. */
const $ = id => document.getElementById(id);
const stage = $("stage"), video = $("video"), titleEl = $("title"), badge = $("resBadge");
const Z = window.RMovelyZoom, VOL = window.RMovelyVolume, PL = window.RMovelyPlaylist;
const ICON_PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4l14 8-14 8z"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4.2" height="16" rx="1"/><rect x="13.8" y="4" width="4.2" height="16" rx="1"/></svg>';
const baseName = p => p.split(/[\\/]/).pop();
const fileUrl = p => "file:///" + p.replace(/\\/g, "/").split("/").map(encodeURIComponent).join("/").replace(/^([A-Za-z])%3A/, "$1:");

function fmt(s) { if (!isFinite(s) || s < 0) s = 0; s = Math.floor(s);
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
  return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); }
let toastT = null;
function toast(msg) { const t = $("toast"); t.textContent = msg; t.style.opacity = 1;
  clearTimeout(toastT); toastT = setTimeout(() => t.style.opacity = 0, 1800); }

/* ---------- MX-style zoom inside the fixed canvas ---------- */
let zoom = { scale: 1, tx: 0, ty: 0 };
function applyZoom(show) {
  const p = Z.clampPan(zoom.scale, zoom.tx, zoom.ty, stage.clientWidth, stage.clientHeight);
  zoom.tx = p.tx; zoom.ty = p.ty;
  video.style.transform = `translate(${zoom.tx}px,${zoom.ty}px) scale(${zoom.scale})`;
  $("zoomPct").textContent = Math.round(zoom.scale * 100) + "%";
  $("zoomSlider").value = Math.round(zoom.scale * 100);
  $("btnZoom").classList.toggle("on", zoom.scale !== 1);
  stage.style.cursor = zoom.scale > 1 ? "grab" : "";
  if (show) toast("Zoom " + Math.round(zoom.scale * 100) + "%");
}
function zoomAtClient(clientX, clientY, newScale, show) {
  const r = stage.getBoundingClientRect();
  zoom = Z.zoomAt(zoom, clientX - r.left - r.width / 2, clientY - r.top - r.height / 2,
                  newScale, r.width, r.height);
  applyZoom(show);
}
function resetZoom(show) { zoom = { scale: 1, tx: 0, ty: 0 }; applyZoom(show); }
$("btnZoom").onclick = () => $("zoomPop").classList.toggle("open");
$("zoomIn").onclick = () => { const r = stage.getBoundingClientRect();
  zoomAtClient(r.left + r.width / 2, r.top + r.height / 2, zoom.scale * 1.25, true); };
$("zoomOut").onclick = () => { const r = stage.getBoundingClientRect();
  zoomAtClient(r.left + r.width / 2, r.top + r.height / 2, zoom.scale / 1.25, true); };
$("zoomReset").onclick = () => resetZoom(true);
$("zoomSlider").addEventListener("input", e => {
  const r = stage.getBoundingClientRect();
  zoomAtClient(r.left + r.width / 2, r.top + r.height / 2, +e.target.value / 100, false);
});

/* Pointer handling: pinch zoom, drag-pan when zoomed, click play/pause,
   double-click fullscreen. Drag is told apart from click by distance. */
const pointers = new Map();
let pinchStart = null, dragStart = null, moved = false, clickTimer = null;
stage.addEventListener("pointerdown", e => {
  if (e.target.closest("#playlist,#dropMsg,#bigPlay,#zoomPop")) return;
  stage.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  moved = false;
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinchStart = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale: zoom.scale };
    dragStart = null;
  } else if (pointers.size === 1) {
    dragStart = { x: e.clientX, y: e.clientY, tx: zoom.tx, ty: zoom.ty };
  }
});
stage.addEventListener("pointermove", e => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2 && pinchStart) {
    const [a, b] = [...pointers.values()];
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    moved = true;
    zoomAtClient((a.x + b.x) / 2, (a.y + b.y) / 2,
                 pinchStart.scale * dist / pinchStart.dist, false);
    $("zoomPct").textContent = Math.round(zoom.scale * 100) + "%";
  } else if (dragStart && zoom.scale > 1) {
    const dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
    if (Math.hypot(dx, dy) > 5) moved = true;
    if (moved) { zoom.tx = dragStart.tx + dx; zoom.ty = dragStart.ty + dy; applyVolume(false);
applyZoom(false);
      stage.style.cursor = "grabbing"; }
  } else if (dragStart && Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 5) {
    moved = true;
  }
});
function endPointer(e) {
  const wasPinch = pointers.size === 2;
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinchStart = null;
  if (pointers.size === 0) {
    stage.style.cursor = zoom.scale > 1 ? "grab" : "";
    if (!moved && !wasPinch && video.src &&
        !e.target.closest("#playlist,#dropMsg,#bigPlay,#zoomPop")) {
      clearTimeout(clickTimer);
      clickTimer = setTimeout(togglePlay, 230); // cancelled by dblclick
    }
    dragStart = null;
  }
}
stage.addEventListener("pointerup", endPointer);
stage.addEventListener("pointercancel", endPointer);
stage.addEventListener("dblclick", e => {
  if (e.target.closest("#playlist,#zoomPop")) return;
  clearTimeout(clickTimer);
  toggleFull();
});
stage.addEventListener("wheel", e => {
  e.preventDefault();
  if (e.ctrlKey || e.metaKey) zoomAtClient(e.clientX, e.clientY, zoom.scale * (e.deltaY < 0 ? 1.12 : 1 / 1.12), true);
  else setVol(volLevel + (e.deltaY < 0 ? 0.05 : -0.05), true);
}, { passive: false });

/* ---------- Playlist / loading (NEVER resizes the window) ---------- */
let playlist = [], cur = -1;
function renderPlaylist() {
  $("plCount").textContent = playlist.length ? "(" + (cur + 1) + "/" + playlist.length + ")" : "";
  const box = $("plItems"); box.innerHTML = "";
  if (!playlist.length) { box.innerHTML = '<div class="plEmpty">No videos yet.<br>Drop multiple files to make a playlist.</div>'; return; }
  playlist.forEach((f, i) => {
    const d = document.createElement("div");
    d.className = "plItem" + (i === cur ? " active" : "");
    d.textContent = (i + 1) + ". " + f.name; d.title = f.name;
    d.onclick = () => playIndex(i);
    box.appendChild(d);
  });
  const act = box.querySelector(".active"); if (act) act.scrollIntoView({ block: "nearest" });
}
function playIndex(i) {
  if (i < 0 || i >= playlist.length) return;
  cur = i; abA = abB = null; $("btnAB").classList.remove("on");
  video.src = playlist[i].src;           /* window size untouched on purpose */
  titleEl.textContent = playlist[i].name;
  window.rmovely.setTitle(playlist[i].name + " — RMovely Player");
  $("dropMsg").style.display = "none";
  video.play().catch(() => {});
  renderPlaylist();
}
const pathItem = p => ({ name: baseName(p), src: fileUrl(p), path: p });
function setQueue(items, startIndex, msg) {
  playlist = items;
  renderPlaylist();
  playIndex(startIndex);
  if (msg) toast(msg);
}
/* Opening videos (user direction 2026-12-25):
 * - ONE video -> just that video. No folder auto-collection.
 * - MANY videos (multi drop / multi select) -> exactly those, natural
 *   order, queued and auto-played one after another until finished. */
async function openPaths(paths) {
  const vids = (paths || []).filter(p => PL.isVideoPath(p));
  if (!vids.length) return;
  const items = PL.sortPaths(vids).map(pathItem);
  setQueue(items, 0, items.length > 1
    ? items.length + " videos added — playing one after another" : null);
}
async function openFiles() { openPaths(await window.rmovely.openFileDialog()); }
$("openBtn").onclick = openFiles; $("btnOpenTop").onclick = openFiles;
window.rmovely.onOpenFiles(openPaths);

/* Drag & drop anywhere */
let dragN = 0;
addEventListener("dragenter", e => { e.preventDefault(); dragN++; $("dragOver").style.display = "flex"; });
addEventListener("dragleave", () => { if (--dragN <= 0) { dragN = 0; $("dragOver").style.display = "none"; } });
addEventListener("dragover", e => e.preventDefault());
addEventListener("drop", e => {
  e.preventDefault(); dragN = 0; $("dragOver").style.display = "none";
  const files = [...e.dataTransfer.files];
  files.filter(f => /\.(srt|vtt)$/i.test(f.name)).forEach(loadSubtitle);
  const media = files.filter(f => PL.isVideoPath(f.name) || /video|audio/.test(f.type));
  if (!media.length) return;
  const paths = media.map(f => window.rmovely.pathForFile(f)).filter(Boolean);
  if (paths.length === media.length) { openPaths(paths); return; }
  // No real paths (should not happen in Electron): queue blobs by name.
  const items = [...media].sort((a, b) => PL.naturalCompare(a.name, b.name))
    .map(f => ({ name: f.name, src: URL.createObjectURL(f) }));
  setQueue(items, 0, items.length > 1
    ? items.length + " videos added — playing one after another" : null);
});

/* Resolution badge — real video size shown, window still does not move */
video.addEventListener("loadedmetadata", () => {
  const w = video.videoWidth, h = video.videoHeight;
  if (w) { const tag = h >= 4320 ? "8K" : h >= 2160 ? "4K" : h >= 1440 ? "2K" : h >= 1080 ? "FHD" : h >= 720 ? "HD" : "SD";
    badge.textContent = w + " x " + h + "  " + tag; badge.style.display = "block"; }
  updateTime();
});
video.addEventListener("error", () => {
  if (video.src) toast("This codec cannot be played here (some HEVC/MKV) — try the MP4/WebM version");
});

/* ---------- Controls ---------- */
function togglePlay() { if (!video.src) { openFiles(); return; }
  video.paused ? video.play().catch(() => {}) : video.pause(); }
$("btnPlay").onclick = togglePlay;
$("bigPlay").onclick = togglePlay;
video.addEventListener("play", () => { $("btnPlay").innerHTML = ICON_PAUSE; $("bigPlay").style.display = "none"; });
video.addEventListener("pause", () => { $("btnPlay").innerHTML = ICON_PLAY;
  if (video.src && !video.ended) $("bigPlay").style.display = "flex"; });
$("btnStop").onclick = () => { video.pause(); video.currentTime = 0; };
$("btnNext").onclick = () => { if (cur < playlist.length - 1) playIndex(cur + 1); else toast("Last video"); };
$("btnPrev").onclick = () => { if (cur > 0) playIndex(cur - 1); else toast("First video"); };
video.addEventListener("ended", () => {
  if (video.loop) return;
  if (cur < playlist.length - 1) playIndex(cur + 1);
  else if (playlist.length > 1) toast("Playlist finished (" + playlist.length + " videos)");
});
$("btnBack").onclick = () => video.currentTime = Math.max(0, video.currentTime - 10);
$("btnFwd").onclick = () => video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
function toggleFull() { window.rmovely.toggleFullscreen(); }
$("btnFull").onclick = toggleFull;

/* Seek bar */
const seekWrap = $("seekWrap");
function seekRatio(e) { const r = $("seekTrack").getBoundingClientRect();
  return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); }
let seeking = false;
seekWrap.addEventListener("pointerdown", e => { seeking = true; seekWrap.setPointerCapture(e.pointerId);
  if (video.duration) video.currentTime = seekRatio(e) * video.duration; });
seekWrap.addEventListener("pointermove", e => {
  const tip = $("seekTip");
  if (video.duration) { tip.style.display = "block";
    tip.style.left = (seekRatio(e) * 100) + "%"; tip.textContent = fmt(seekRatio(e) * video.duration); }
  if (seeking && video.duration) video.currentTime = seekRatio(e) * video.duration;
});
seekWrap.addEventListener("pointerup", () => seeking = false);
seekWrap.addEventListener("pointerleave", () => $("seekTip").style.display = "none");
function updateTime() {
  const d = video.duration || 0, c = video.currentTime || 0;
  $("time").innerHTML = "<b>" + fmt(c) + "</b> / " + fmt(d);
  const p = d ? c / d * 100 : 0;
  $("seekFill").style.width = p + "%"; $("seekKnob").style.left = p + "%";
  try { if (video.buffered.length && d)
    $("seekBuf").style.width = (video.buffered.end(video.buffered.length - 1) / d * 100) + "%"; } catch {}
}
video.addEventListener("timeupdate", () => {
  updateTime();
  if (abA != null && abB != null && video.currentTime >= abB) video.currentTime = abA;
});
video.addEventListener("progress", updateTime);

/* Volume / speed / loop / A-B / aspect */
/* Volume 0%-200%: slider always visible in the bar. Above 100% a
 * WebAudio gain boosts (compressor guards against clipping). The
 * media-element source is created ONCE; context resumes on gestures
 * and on play, so there is no silence / double-audio path. */
let volLevel = 1;
try { const saved = parseFloat(localStorage.getItem("rmovely-volume"));
  if (isFinite(saved)) volLevel = VOL.clampLevel(saved); } catch {}
let audioCtx = null, gainNode = null, compNode = null;
function ensureAudioGraph() {
  if (audioCtx) { if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {}); return; }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const src = audioCtx.createMediaElementSource(video);
    gainNode = audioCtx.createGain();
    compNode = audioCtx.createDynamicsCompressor();
    src.connect(gainNode); gainNode.connect(compNode); compNode.connect(audioCtx.destination);
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  } catch { audioCtx = null; gainNode = null; compNode = null; }
}
function applyVolume(showToast) {
  const m = VOL.mapping(volLevel);
  video.volume = m.elementVolume;
  if (m.boosted) ensureAudioGraph();
  if (gainNode) {
    gainNode.gain.value = m.gain;
    compNode.threshold.value = m.compressor.threshold;
    compNode.knee.value = m.compressor.knee;
    compNode.ratio.value = m.compressor.ratio;
    compNode.attack.value = m.compressor.attack;
    compNode.release.value = m.compressor.release;
  }
  $("vol").value = volLevel;
  $("volPct").textContent = VOL.pct(volLevel);
  $("btnMute").classList.toggle("muted", video.muted || volLevel === 0);
  try { localStorage.setItem("rmovely-volume", String(volLevel)); } catch {}
  if (showToast) toast("Volume " + VOL.pct(volLevel) + (m.boosted ? " (boost)" : ""));
}
function setVol(v, showToast) {
  volLevel = VOL.step(v, 0); video.muted = false; applyVolume(showToast);
}
$("vol").addEventListener("input", e => setVol(+e.target.value, false));
$("vol").addEventListener("change", () => applyVolume(true));
$("btnMute").onclick = () => { video.muted = !video.muted; applyVolume(false);
  toast(video.muted ? "Muted" : "Volume " + VOL.pct(volLevel)); };
video.addEventListener("play", () => { if (volLevel > 1) ensureAudioGraph();
  else if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {}); });
addEventListener("pointerdown", () => {
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {}); }, true);
const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3];
function setSpeed(dir) { let i = SPEEDS.indexOf(video.playbackRate);
  if (i < 0) i = 3; i = Math.max(0, Math.min(SPEEDS.length - 1, i + dir));
  video.playbackRate = SPEEDS[i]; $("speedLbl").textContent = SPEEDS[i].toFixed(2) + "x";
  toast("Speed " + SPEEDS[i].toFixed(2) + "x"); }
$("btnSpeedUp").onclick = () => setSpeed(1);
$("btnSpeedDown").onclick = () => setSpeed(-1);
$("btnLoop").onclick = () => { video.loop = !video.loop;
  $("btnLoop").classList.toggle("on", video.loop); toast(video.loop ? "Loop ON" : "Loop OFF"); };
let abA = null, abB = null;
$("btnAB").onclick = () => {
  if (abA == null) { abA = video.currentTime; toast("A set at " + fmt(abA) + " — press again for B"); }
  else if (abB == null) { abB = video.currentTime; if (abB < abA) [abA, abB] = [abB, abA];
    $("btnAB").classList.add("on"); toast("A-B repeat " + fmt(abA) + " → " + fmt(abB)); }
  else { abA = abB = null; $("btnAB").classList.remove("on"); toast("A-B repeat OFF"); }
};
$("aspect").onchange = e => { video.className = e.target.value;
  toast("Aspect: " + e.target.options[e.target.selectedIndex].text); };

/* Playlist panel + screenshot (single frame only; playback is never
   drawn to canvas, so hardware decode stays smooth) */
const togglePl = () => $("playlist").classList.toggle("open");
$("btnPlaylist").onclick = togglePl; $("btnPlaylistTop").onclick = togglePl;
$("plClose").onclick = togglePl;
$("btnShot").onclick = () => {
  if (!video.videoWidth) { toast("No video playing"); return; }
  const c = document.createElement("canvas");
  c.width = video.videoWidth; c.height = video.videoHeight;
  c.getContext("2d").drawImage(video, 0, 0);
  const a = document.createElement("a");
  a.download = "RMovely-" + fmt(video.currentTime).replace(/:/g, "-") + ".png";
  a.href = c.toDataURL("image/png"); a.click(); toast("Screenshot saved");
};

/* Subtitles: .vtt direct, .srt converted */
let subURL = null;
function loadSubtitle(file) {
  file.text().then(txt => {
    if (/\.srt$/i.test(file.name))
      txt = "WEBVTT\n\n" + txt.replace(/\r+/g, "").replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2");
    if (subURL) URL.revokeObjectURL(subURL);
    subURL = URL.createObjectURL(new Blob([txt], { type: "text/vtt" }));
    [...video.querySelectorAll("track")].forEach(t => t.remove());
    const tr = document.createElement("track");
    tr.kind = "subtitles"; tr.label = file.name; tr.srclang = "en"; tr.src = subURL; tr.default = true;
    video.appendChild(tr);
    setTimeout(() => { if (video.textTracks[0]) video.textTracks[0].mode = "showing"; }, 60);
    toast("Subtitle: " + file.name);
  });
}
$("btnSub").onclick = () => $("subInput").click();
$("subInput").addEventListener("change", e => { if (e.target.files[0]) loadSubtitle(e.target.files[0]); e.target.value = ""; });

/* Right-click menu (PotPlayer style) */
const ctx = $("ctx");
const MENU = [
  ["Open File(s)", "Ctrl+O", openFiles],
  ["Open Subtitle", "", () => $("subInput").click()],
  ["Playlist", "F6", togglePl], null,
  ["Play / Pause", "Space", togglePlay],
  ["Next Video", "PageDown", () => $("btnNext").click()],
  ["Previous Video", "PageUp", () => $("btnPrev").click()], null,
  ["Zoom In", "Ctrl+Wheel", () => $("zoomIn").click()],
  ["Zoom Out", "", () => $("zoomOut").click()],
  ["Reset Zoom", "", () => resetZoom(true)],
  ["Volume Up", "Up", () => setVol(volLevel + 0.1, true)],
  ["Volume Down", "Down", () => setVol(volLevel - 0.1, true)],
  ["Speed Faster", "X", () => setSpeed(1)],
  ["Speed Slower", "Z", () => setSpeed(-1)],
  ["Loop", "L", () => $("btnLoop").click()],
  ["Screenshot", "S", () => $("btnShot").click()], null,
  ["Fullscreen", "Enter", toggleFull],
];
stage.addEventListener("contextmenu", e => {
  e.preventDefault(); ctx.innerHTML = "";
  MENU.forEach(m => {
    if (!m) { ctx.appendChild(document.createElement("hr")); return; }
    const d = document.createElement("div");
    d.innerHTML = "<b style='font-weight:500'></b><span></span>";
    d.querySelector("b").textContent = m[0]; d.querySelector("span").textContent = m[1];
    d.onclick = () => { ctx.style.display = "none"; m[2](); };
    ctx.appendChild(d);
  });
  ctx.style.display = "block";
  ctx.style.left = Math.min(e.clientX, innerWidth - 235) + "px";
  ctx.style.top = Math.max(4, Math.min(e.clientY, innerHeight - ctx.offsetHeight - 10)) + "px";
});
addEventListener("click", e => { if (!ctx.contains(e.target)) ctx.style.display = "none"; });

/* Keyboard (PotPlayer style) */
addEventListener("keydown", e => {
  if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
  const k = e.key;
  if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === "o") { e.preventDefault(); openFiles(); }
  else if (k === " ") { e.preventDefault(); togglePlay(); }
  else if (k === "ArrowRight") video.currentTime = Math.min(video.duration || 0, video.currentTime + 5);
  else if (k === "ArrowLeft") video.currentTime = Math.max(0, video.currentTime - 5);
  else if (k === "ArrowUp") { e.preventDefault(); setVol(volLevel + 0.05, true); }
  else if (k === "ArrowDown") { e.preventDefault(); setVol(volLevel - 0.05, true); }
  else if (k === "Enter" || k.toLowerCase() === "f") toggleFull();
  else if (k === "PageDown") $("btnNext").click();
  else if (k === "PageUp") $("btnPrev").click();
  else if (k === "F6") { e.preventDefault(); togglePl(); }
  else if (k.toLowerCase() === "m") $("btnMute").click();
  else if (k.toLowerCase() === "l") $("btnLoop").click();
  else if (k.toLowerCase() === "x") setSpeed(1);
  else if (k.toLowerCase() === "z") setSpeed(-1);
  else if (k.toLowerCase() === "s") $("btnShot").click();
  else if (k.toLowerCase() === "c") $("btnStop").click();
});
applyZoom(false);
