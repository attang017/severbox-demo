@echo off
chcp 65001 >nul
cd /d "C:\Users\PC\.gemini\antigravity\scratch\foodbox-vk-miniapp"
echo === Загрузка СеверБокс в VK Mini Apps ===
echo.
call npm run deploy
echo.
pause
