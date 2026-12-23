@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Vui long cai Node.js 22 hoac 24, sau do mo lai CHAY-GARA.cmd.
 pause
 exit /b 1
)
if not exist "vendor\three.min.js" (
 echo Hay giai nen toan bo thu muc revora truoc khi chay.
 pause
 exit /b 1
)
node server.cjs --open
if errorlevel 1 pause
