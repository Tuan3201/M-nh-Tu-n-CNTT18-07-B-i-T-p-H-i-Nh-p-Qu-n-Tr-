@echo off
setlocal
title REVORA MOTO V26 - 5526
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Vui long cai Node.js 22 hoac 24, sau do mo lai CHAY-V26.cmd
 pause
 exit /b 1
)
if not exist "revora\server.cjs" (
 echo Hay giai nen toan bo tep ZIP vao thu muc moi truoc khi chay.
 pause
 exit /b 1
)
echo REVORA MOTO V26 - http://127.0.0.1:5526/
node run-v26.cjs --open
if errorlevel 1 pause
