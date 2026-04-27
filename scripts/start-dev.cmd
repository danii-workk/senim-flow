@echo off
setlocal
cd /d "%~dp0.."
set "LOG_FILE=%CD%\tmp-dev.log"
echo [start-dev] %DATE% %TIME% > "%LOG_FILE%"
echo [start-dev] launching network mode on 0.0.0.0:3000 >> "%LOG_FILE%"
call "C:\Program Files\nodejs\npm.cmd" run dev:lan >> "%LOG_FILE%" 2>&1
