"use strict";
const { contextBridge, ipcRenderer, webUtils } = require("electron");

contextBridge.exposeInMainWorld("rmovely", {
  onOpenFiles: cb => ipcRenderer.on("open-files", (_e, files) => cb(files)),
  openFileDialog: () => ipcRenderer.invoke("open-file-dialog"),
  toggleFullscreen: () => ipcRenderer.invoke("toggle-fullscreen"),
  setTitle: t => ipcRenderer.send("set-title", t),
  pathForFile: file => { try { return webUtils.getPathForFile(file); } catch { return ""; } },
});
