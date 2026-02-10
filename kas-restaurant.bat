@echo off
title Restaurant System Launcher
mode con: cols=60 lines=20

:: Set colors
color 0A

echo.
echo   ╔═══════════════════════════════════════╗
echo   ║    RESTAURANT ORDER SYSTEM v1.0      ║
echo   ╚═══════════════════════════════════════╝
echo.
echo   Initializing system launch...
echo.

:: Close any existing Edge windows (optional)
taskkill /f /im msedge.exe 2>nul
timeout /t 1 /nobreak >nul

:: Get current directory path
for %%i in ("%CD%") do set "CURRENT_PATH=%%~fi"
set "RECEPTION_URL=file:///%CURRENT_PATH:\=/%/receptionist.html"
set "KITCHEN_URL=file:///%CURRENT_PATH:\=/%/kitchen.html"

echo   Step 1: Opening Receptionist Station...
echo   (Will open on primary monitor)
echo.
start "" "msedge.exe" "%RECEPTION_URL%" --new-window --window-size=1400,900

echo   Waiting for window to load...
timeout /t 3 /nobreak >nul

echo.
echo   Step 2: Opening Kitchen Display...
echo   (Will open in fullscreen mode)
echo.
start "" "msedge.exe" "%KITCHEN_URL%" --new-window --start-fullscreen

echo.
echo   Waiting for kitchen display to load...
timeout /t 4 /nobreak >nul

echo.
echo   ╔═══════════════════════════════════════╗
echo   ║           LAUNCH COMPLETE!           ║
echo   ╚═══════════════════════════════════════╝
echo.
echo   ✓ Receptionist: Monitor 1 (Left)
echo   ✓ Kitchen: Monitor 2 (Right - Fullscreen)
echo.
echo   TROUBLESHOOTING:
echo   • If kitchen not fullscreen: Press F11
echo   • To swap monitors: Drag windows
echo   • To restart: Close both & run this again
echo.
echo   System will auto-refresh every 30 seconds.
echo   Orders auto-remove after 2 minutes.
echo.
echo   Press any key to close this window...
pause >nul >nul