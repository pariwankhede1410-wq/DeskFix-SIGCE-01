@echo off
cd /d "%~dp0"
if not exist "runtime\node\node.exe" goto source
set "MONGOMS_RUNTIME_DOWNLOAD=false"
"runtime\node\node.exe" --test test\api.test.js test\fields.test.js
goto end
:source
call npm.cmd test
:end
pause
