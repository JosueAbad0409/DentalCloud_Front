@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Instala Node.js 22.22 o 24 LTS y vuelve a intentarlo. & pause & exit /b 1)
if exist dist\dentalcloud\browser\index.html (
 node servir.mjs
 pause
 exit /b
)
if not exist node_modules\.bin\ng.cmd call npm ci
if errorlevel 1 (pause & exit /b 1)
call npm start -- --open
pause
