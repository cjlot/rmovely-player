![RMovely Player v1.1](assets/thumbnail.png)

# RMovely Player v1.1

Smooth 2K/4K/8K video player for Windows & Mac — fixed canvas size, zoom & drag-pan.

By **RMovely** · Website: https://rmovely.com/ · YouTube: https://www.youtube.com/@rmovely · Telegram: https://t.me/rahelorg

## Download

| Your computer | File | Size |
|---|---|---|
| Windows PC | [RMovely-Player-Setup-1.1.exe](https://drive.google.com/uc?id=1qmVIXuXMFQfR7NVQ13TY-P7Vhq2EycZH&export=download) | 109.0 MB |
| Mac — Apple Silicon (M1/M2/M3/M4) | [RMovely-Player-1.1-mac-arm64.zip](https://drive.google.com/uc?id=1Dj2hnf-jLUM-ksUR2nZPe_FBH-7ZKrwa&export=download) | 115.2 MB |
| Mac — Intel | [RMovely-Player-1.1-mac-x64.zip](https://drive.google.com/uc?id=1jOygVhD_zRD1GOj0n75X3bJGhO4AXgMo&export=download) | 119.4 MB |

The size is because the video engine is inside the app, so it plays smoothly and works fully offline.

## Install

### Windows
1. Download `RMovely-Player-Setup-1.1.exe` and double-click it.
2. If Windows shows a blue warning, click **More info → Run anyway** (the app is not code-signed yet).
3. It installs for your user only — no admin password needed. Desktop and Start Menu shortcuts are created, and you can uninstall it anytime from Settings → Apps.
4. After installing, double-clicking a video file can open it in RMovely Player (right-click a video → Open with → RMovely Player).

### Mac
1. Download the zip for your Mac type (Apple Silicon or Intel — check Apple menu → About This Mac).
2. Unzip it, then drag **RMovely Player.app** into the **Applications** folder.
3. First open: right-click the app → **Open → Open**. On newer macOS, go to System Settings → Privacy & Security → **Open Anyway** (the app is not notarized by Apple yet).
4. If macOS says the app is "damaged", follow the steps in `INSTALL-MAC.txt` inside the zip — it takes one minute in Terminal.
5. After that, right-click any video → Open With → RMovely Player.

## How it works

- **Fixed canvas size (the main feature):** Drag the player window to the size you like. That size stays exactly the same for every next video — dropping a new video, auto-next, or a different resolution never resizes it. Only your own drag or fullscreen changes the size, and leaving fullscreen restores your exact previous size. Your size is remembered when you reopen the app.
- **Zoom & drag-pan:** Zoom inside the fixed canvas to look at any part closely — pinch on a trackpad, Ctrl + mouse wheel (Cmd + wheel on Mac), or the zoom button (+ / − / % / Reset, up to 400%). Drag the zoomed video with the mouse to pan around. Zooming never changes the window size.
- **Volume up to 200%:** The speaker slider is always visible next to the time. Quiet videos can be boosted up to 200% without distortion. Up/Down arrows and the mouse wheel also change volume, M mutes. Your volume is remembered.
- **Many videos at once:** Drag & drop many files together — they queue in natural order (ep2 before ep10) and play one after another until finished. Opening one video plays just that one video.
- **Playlist:** Press F6 to see the queue. It opens as an overlay and never resizes the canvas.
- **Playback controls:** Play/pause, stop, ±10 seconds, previous/next, seek bar with buffered and hover time, speed 0.25×–3×, loop, A-B repeat, aspect Fit/Fill/Stretch, screenshot, right-click menu, keyboard shortcuts, and a resolution badge (for example 3840×2160 4K).
- **Subtitles:** Load .srt or .vtt subtitle files.
- **Smooth 2K/4K/8K:** Uses hardware decoding. Note: some codecs (certain HEVC/MKV files) cannot be decoded by the built-in engine; the player shows a clear message for those instead of failing silently.

## Privacy

No API key, no account, no internet needed. The player works fully offline, and your settings (window size, volume) stay only on your own computer.

## License

MIT License — Copyright (c) 2026 RMovely. Anyone may use, copy, modify and share this software, as long as the copyright notice above stays included. See the LICENSE file for the full text.

Built with Electron. Electron and Chromium license texts ship inside the installed app folder and remain the property of their respective copyright holders.
