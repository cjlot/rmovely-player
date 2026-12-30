"use strict";
/* RMovely Player v1.1 — Electron main process.
 *
 * CORE RULE: the window IS the canvas. Its size changes ONLY when the
 * user drags the window edge/corner, or enters/exits fullscreen.
 * Nothing here resizes the window when a video loads or changes.
 * Window size+position persist in userData across restarts and
 * install-over upgrades (settings live outside the install folder). */
const { app, BrowserWindow, ipcMain, dialog, Menu } = require("electron");
const path = require("path");
const fs = require("fs");

app.setName("RMovely Player");
// Hardware acceleration stays ON (default) for smooth 2K/4K/8K decode.
// Allow sound to start when a video is opened by double-clicking the
// file (no click inside the app yet), incl. the WebAudio volume boost.
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");

const VIDEO_EXT = /\.(mp4|mkv|webm|mov|avi|wmv|flv|m4v|ts|m2ts|mpg|mpeg|3gp|mp3|m4a|flac|wav|ogg)$/i;
function fileArgs(argv) {
  return argv.filter(a => VIDEO_EXT.test(a) && fs.existsSync(a));
}

const stateFile = () => path.join(app.getPath("userData"), "window-state.json");
function loadState() {
  try { return JSON.parse(fs.readFileSync(stateFile(), "utf8")); } catch { return {}; }
}
let saveTimer = null;
function saveState(win) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (!win || win.isDestroyed() || win.isFullScreen() || win.isMaximized()) return;
    try {
      fs.mkdirSync(path.dirname(stateFile()), { recursive: true });
      fs.writeFileSync(stateFile(), JSON.stringify(win.getBounds()));
    } catch {}
  }, 400);
}

let win = null;
let pendingFiles = fileArgs(process.argv.slice(app.isPackaged ? 1 : 2));

function createWindow() {
  const s = loadState();
  win = new BrowserWindow({
    width: s.width || 1060,
    height: s.height || 700,
    x: s.x, y: s.y,
    minWidth: 480, minHeight: 340,
    backgroundColor: "#0b100e",
    title: "RMovely Player",
    icon: path.join(__dirname, "..", "assets", "logo.png"),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      // Local-only app (loads only its own renderer, no remote content).
      // webSecurity off is required so the WebAudio volume-boost graph
      // (createMediaElementSource) is not silenced by file:// CORS rules.
      webSecurity: false,
    },
  });
  if (process.platform === "darwin") {
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { role: "appMenu" }, { role: "editMenu" }, { role: "windowMenu" },
    ]));
  } else {
    Menu.setApplicationMenu(null);
  }
  win.loadFile(path.join(__dirname, "..", "renderer", "index.html"));

  // Persist size/position whenever the USER resizes or moves the window.
  win.on("resize", () => saveState(win));
  win.on("move", () => saveState(win));
  win.on("close", () => saveState(win));

  win.webContents.on("did-finish-load", () => {
    if (pendingFiles.length) { win.webContents.send("open-files", pendingFiles); pendingFiles = []; }
  });
  win.on("closed", () => { win = null; });
}

// macOS: double-click / Open With delivers files via open-file, not argv.
// Play in the existing window at the exact same size; if the app is still
// starting, queue the file for did-finish-load. Never resize.
app.on("open-file", (e, filePath) => {
  e.preventDefault();
  if (!VIDEO_EXT.test(filePath)) return;
  if (win && !win.isDestroyed()) {
    if (win.isMinimized()) win.restore();
    win.focus();
    win.webContents.send("open-files", [filePath]);
  } else {
    pendingFiles.push(filePath);
  }
});

// Single instance: opening another video file reuses the same window
// (and therefore keeps the exact canvas size the user set).
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", (_e, argv) => {
    const files = fileArgs(argv);
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
      if (files.length) win.webContents.send("open-files", files);
    }
  });
  app.whenReady().then(createWindow);
  app.on("window-all-closed", () => app.quit());
  app.on("activate", () => { if (!win) createWindow(); });
}

ipcMain.handle("open-file-dialog", async () => {
  const r = await dialog.showOpenDialog(win, {
    title: "Open Video",
    properties: ["openFile", "multiSelections"],
    filters: [
      { name: "Video files", extensions: ["mp4", "mkv", "webm", "mov", "avi", "wmv", "flv", "m4v", "ts", "m2ts", "mpg", "mpeg", "3gp"] },
      { name: "Audio files", extensions: ["mp3", "m4a", "flac", "wav", "ogg"] },
      { name: "All files", extensions: ["*"] },
    ],
  });
  return r.canceled ? [] : r.filePaths;
});
ipcMain.handle("toggle-fullscreen", () => {
  if (win) win.setFullScreen(!win.isFullScreen());
  return win ? win.isFullScreen() : false;
});
ipcMain.on("set-title", (_e, t) => { if (win) win.setTitle(t); });
