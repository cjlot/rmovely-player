; RMovely Player 1.1 - Windows installer (NSIS, built on Linux)
; Per-user install: no admin prompt. One install brings everything
; (app + playback engine). Settings live in %APPDATA% and
; survive install-over upgrades and uninstall.
Unicode True
!include "MUI2.nsh"
!include "x64.nsh"

!define APP_NAME "RMovely Player"
!define APP_VERSION "1.1"
!define APP_PUBLISHER "RMovely"
!define APP_EXE "RMovelyPlayer.exe"
!define UNINSTALL_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\RMovelyPlayer"

Name "${APP_NAME}"
OutFile "..\your_files\RMovely-Player-Setup-1.1.exe"
InstallDir "$LOCALAPPDATA\Programs\RMovelyPlayer"
InstallDirRegKey HKCU "${UNINSTALL_KEY}" "InstallLocation"
RequestExecutionLevel user
SetCompressor lzma
Icon "build\icon.ico"
UninstallIcon "build\icon.ico"
BrandingText "RMovely"

VIProductVersion "1.1.0.0"
VIAddVersionKey "ProductName" "${APP_NAME}"
VIAddVersionKey "CompanyName" "${APP_PUBLISHER}"
VIAddVersionKey "FileDescription" "${APP_NAME} Setup"
VIAddVersionKey "FileVersion" "1.1.0.0"
VIAddVersionKey "ProductVersion" "1.1.0.0"
VIAddVersionKey "OriginalFilename" "RMovely-Player-Setup-1.1.exe"

!define MUI_ICON "build\icon.ico"
!define MUI_UNICON "build\icon.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP_EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Start RMovely Player now"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_OK|MB_ICONSTOP "RMovely Player needs 64-bit Windows."
    Abort
  ${EndIf}
FunctionEnd

Section "RMovely Player" SecMain
  SectionIn RO
  ; Upgrade: stop the running copy from this install folder only.
  ; Settings in %APPDATA%\RMovely Player are NOT touched.
  ExecWait `powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-Process RMovelyPlayer -ErrorAction SilentlyContinue | Where-Object { $$_.Path -like '$INSTDIR\*' } | Stop-Process -Force -ErrorAction SilentlyContinue"`
  Sleep 700
  SetOverwrite on
  SetOutPath "$INSTDIR"
  File /r "dist\win-unpacked\*"
  File "README.md"
  File "LICENSE"

  ; Keep the install folder tidy: hide runtime internals, keep the
  ; app, README, LICENSE, resources visible.
  SetFileAttributes "$INSTDIR\locales" HIDDEN
  SetFileAttributes "$INSTDIR\chrome_100_percent.pak" HIDDEN
  SetFileAttributes "$INSTDIR\chrome_200_percent.pak" HIDDEN
  SetFileAttributes "$INSTDIR\resources.pak" HIDDEN
  SetFileAttributes "$INSTDIR\icudtl.dat" HIDDEN
  SetFileAttributes "$INSTDIR\snapshot_blob.bin" HIDDEN
  SetFileAttributes "$INSTDIR\v8_context_snapshot.bin" HIDDEN
  SetFileAttributes "$INSTDIR\d3dcompiler_47.dll" HIDDEN
  SetFileAttributes "$INSTDIR\dxcompiler.dll" HIDDEN
  SetFileAttributes "$INSTDIR\ffmpeg.dll" HIDDEN
  SetFileAttributes "$INSTDIR\libEGL.dll" HIDDEN
  SetFileAttributes "$INSTDIR\libGLESv2.dll" HIDDEN
  SetFileAttributes "$INSTDIR\vk_swiftshader.dll" HIDDEN
  SetFileAttributes "$INSTDIR\vk_swiftshader_icd.json" HIDDEN
  SetFileAttributes "$INSTDIR\vulkan-1.dll" HIDDEN
  SetFileAttributes "$INSTDIR\RMovelyPlayer_wer.dll" HIDDEN
  SetFileAttributes "$INSTDIR\LICENSE.electron.txt" HIDDEN
  SetFileAttributes "$INSTDIR\LICENSES.chromium.html" HIDDEN


  ; File associations: appear in "Open with" for common video types
  ; (does not steal the user's current default player).
  WriteRegStr HKCU "Software\Classes\RMovelyPlayer.Video" "" "Video File"
  WriteRegStr HKCU "Software\Classes\RMovelyPlayer.Video\DefaultIcon" "" "$INSTDIR\${APP_EXE},0"
  WriteRegStr HKCU "Software\Classes\RMovelyPlayer.Video\shell\open\command" "" '"$INSTDIR\${APP_EXE}" "%1"'
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities" "ApplicationName" "${APP_NAME}"
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities" "ApplicationDescription" "RMovely Player - smooth 2K/4K/8K video player"
  WriteRegStr HKCU "Software\Classes\.mp4\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".mp4" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\Classes\.mkv\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".mkv" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\Classes\.webm\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".webm" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\Classes\.mov\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".mov" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\Classes\.avi\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".avi" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\Classes\.wmv\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".wmv" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\Classes\.flv\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".flv" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\Classes\.m4v\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".m4v" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\Classes\.ts\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".ts" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\Classes\.mpg\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".mpg" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\Classes\.mpeg\OpenWithProgids" "RMovelyPlayer.Video" ""
  WriteRegStr HKCU "Software\RMovely\RMovely Player\Capabilities\FileAssociations" ".mpeg" "RMovelyPlayer.Video"
  WriteRegStr HKCU "Software\RegisteredApplications" "RMovely Player" "Software\\RMovely\\RMovely Player\\Capabilities"

  WriteUninstaller "$INSTDIR\Uninstall.exe"

  CreateShortcut "$DESKTOP\RMovely Player.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
  CreateDirectory "$SMPROGRAMS\RMovely Player"
  CreateShortcut "$SMPROGRAMS\RMovely Player\RMovely Player.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
  CreateShortcut "$SMPROGRAMS\RMovely Player\Uninstall RMovely Player.lnk" "$INSTDIR\Uninstall.exe" "" "$INSTDIR\Uninstall.exe" 0

  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "Publisher" "${APP_PUBLISHER}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayIcon" "$INSTDIR\${APP_EXE},0"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${UNINSTALL_KEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "EstimatedSize" 344064
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  ExecWait `powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-Process RMovelyPlayer -ErrorAction SilentlyContinue | Where-Object { $$_.Path -like '$INSTDIR\*' } | Stop-Process -Force -ErrorAction SilentlyContinue"`
  Sleep 700
  Delete "$DESKTOP\RMovely Player.lnk"
  Delete "$SMPROGRAMS\RMovely Player\RMovely Player.lnk"
  Delete "$SMPROGRAMS\RMovely Player\Uninstall RMovely Player.lnk"
  RMDir "$SMPROGRAMS\RMovely Player"

  DeleteRegKey HKCU "Software\Classes\RMovelyPlayer.Video"
  DeleteRegKey HKCU "Software\RMovely\RMovely Player"
  DeleteRegValue HKCU "Software\RegisteredApplications" "RMovely Player"
  DeleteRegValue HKCU "Software\Classes\.mp4\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegValue HKCU "Software\Classes\.mkv\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegValue HKCU "Software\Classes\.webm\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegValue HKCU "Software\Classes\.mov\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegValue HKCU "Software\Classes\.avi\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegValue HKCU "Software\Classes\.wmv\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegValue HKCU "Software\Classes\.flv\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegValue HKCU "Software\Classes\.m4v\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegValue HKCU "Software\Classes\.ts\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegValue HKCU "Software\Classes\.mpg\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegValue HKCU "Software\Classes\.mpeg\OpenWithProgids" "RMovelyPlayer.Video"
  DeleteRegKey HKCU "${UNINSTALL_KEY}"
  ; Settings in %APPDATA%\RMovely Player are kept on purpose.
  RMDir /r "$INSTDIR"
SectionEnd
