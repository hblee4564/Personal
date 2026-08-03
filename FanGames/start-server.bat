@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo.
echo ╔════════════════════════════════════════════╗
echo ║  🎮 천타버스 팬게임 - 서버 시작           ║
echo ╚════════════════════════════════════════════╝
echo.

cd /d "%~dp0"
echo 📁 디렉토리: %cd%
echo.

node --version >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Node.js 찾음 (no-cache 헤더 지원)
    echo 🚀 포트 8000에서 서버 시작 중...
    echo.
    echo 📍 브라우저에서 열기:
    echo    http://localhost:8000            ^(서바이버즈^)
    echo    http://localhost:8000/adventure/ ^(천타버스 어드벤처^)
    echo.
    echo 🔴 종료하려면: Ctrl+C
    echo.
    node server.js
) else (
    echo ❌ Node.js를 찾을 수 없습니다.
    echo    Node.js 설치: https://nodejs.org
    echo    설치 후 다시 시도하세요.
    pause
    exit /b 1
)
