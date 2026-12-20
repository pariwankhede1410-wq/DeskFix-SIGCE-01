@echo off
setlocal
cd /d "%~dp0"
title DeskFix - SIGCE
if not exist "runtime\node\node.exe" goto source
if not exist "runtime\mongo\mongod.exe" goto incomplete
if not exist "dist\index.html" goto incomplete
if not exist "node_modules\express\package.json" goto incomplete
set "DESKFIX_DATA=%LOCALAPPDATA%\DeskFixSIGCE\data"
set "MONGOMS_RUNTIME_DOWNLOAD=false"
set "MONGODB_URI="
"runtime\node\node.exe" server\start.js --open
if errorlevel 1 goto failed
exit /b 0
:source
where npm.cmd >nul 2>&1
if errorlevel 1 goto incomplete
call npm.cmd ci --no-audit --no-fund
if errorlevel 1 goto failed
call npm.cmd run build
if errorlevel 1 goto failed
node server\start.js --open
if errorlevel 1 goto failed
exit /b 0
:incomplete
echo Extract the entire Windows package first. The source-only edition needs Node.js 24.
:failed
echo See README.md for help.
pause
exit /b 1
