@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Whack That Person - Launcher
pushd "%~dp0" || (
  echo ERROR: Could not open the project folder.
  pause
  exit /b 1
)
echo.
echo ===========================================
echo   WHACK THAT PERSON! - Local game launcher
echo ===========================================
echo.

if not exist "package.json" (
  echo This ZIP is a development handoff, not yet the built game.
  echo Open this folder in OpenCode and execute prompts\MASTER-PROMPT.md.
  echo Run this launcher again after OpenCode creates package.json and the app.
  goto :failure
)

where node.exe >nul 2>&1
if errorlevel 1 (
  echo ERROR: Node.js is not installed or is not on PATH.
  echo Install a supported LTS version from https://nodejs.org/en/download
  echo Then reopen this launcher.
  goto :failure
)
where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo ERROR: npm was not found. Repair or reinstall Node.js with npm enabled.
  goto :failure
)

echo Node version:
node --version
echo npm version:
call npm.cmd --version
if errorlevel 1 (
  echo ERROR: npm is not working.
  goto :failure
)

where powershell.exe >nul 2>&1
if errorlevel 1 (
  set "HAS_PS=0"
) else (
  set "HAS_PS=1"
)

if "%HAS_PS%"=="1" (
  powershell.exe -NoLogo -NoProfile -Command "$c=New-Object Net.Sockets.TcpClient; try { $c.Connect('localhost',5173); exit 0 } catch { exit 1 } finally { $c.Dispose() }" >nul 2>&1
  if not errorlevel 1 (
    echo ERROR: Port 5173 is already in use. Stop the other local server first.
    goto :failure
  )
)

if not exist "node_modules\.bin\vite.cmd" goto :install
call npm.cmd ls --depth=0 >nul 2>&1
if errorlevel 1 goto :install
echo Dependencies already present.
goto :launch

:install
echo Installing project dependencies. This may take a few minutes...
if exist "package-lock.json" (
  call npm.cmd ci
) else (
  call npm.cmd install
)
if errorlevel 1 (
  echo ERROR: Dependency installation failed. Check the npm error above,
  echo your Node.js version and your internet connection.
  goto :failure
)
if not exist "node_modules\.bin\vite.cmd" (
  echo ERROR: Vite is missing after installation. Check package.json.
  goto :failure
)

:launch
echo Starting Vite on http://localhost:5173 ...
start "Whack That Person - Vite server" "%ComSpec%" /d /k "npm.cmd run dev -- --host localhost --port 5173 --strictPort"
if errorlevel 1 (
  echo ERROR: Could not start the development server.
  goto :failure
)

if "%HAS_PS%"=="0" (
  echo PowerShell not available. Wait for Vite to report ready in its window,
  echo then open http://localhost:5173 in your browser manually.
  goto :done
)

echo Waiting for the local game to respond...
powershell.exe -NoLogo -NoProfile -Command "$end=(Get-Date).AddSeconds(40); do { try { $r=Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:5173/' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; Start-Sleep -Milliseconds 600 } while ((Get-Date) -lt $end); exit 1"
if errorlevel 1 (
  echo ERROR: The local site did not respond on port 5173.
  echo Check the separate Vite terminal for errors. If it starts later,
  echo open http://localhost:5173 manually.
  goto :failure
)
start "" "http://localhost:5173"
if errorlevel 1 (
  echo Could not open browser automatically. Go to http://localhost:5173.
) else (
  echo Game page opened. Keep the Vite terminal running.
)
goto :done

:failure
echo.
pause
popd
exit /b 1

:done
echo.
echo Press Ctrl+C in the Vite server window to stop the game server.
popd
exit /b 0
