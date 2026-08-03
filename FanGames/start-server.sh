#!/bin/bash
# 천타버스 팬게임 - 서버 시작 스크립트

echo ""
echo "╔════════════════════════════════════════════╗"
echo "║  🎮 천타버스 팬게임 - 서버 시작           ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Python 3 확인
if command -v python3 &> /dev/null; then
    echo "✅ Python 3 찾음"
    cd "$(dirname "$0")"
    echo "📁 디렉토리: $(pwd)"
    echo "🚀 포트 8000에서 서버 시작 중..."
    echo ""
    echo "📍 브라우저에서 열기:"
    echo "   http://localhost:8000            (서바이버즈)"
    echo "   http://localhost:8000/adventure/ (천타버스 어드벤처)"
    echo ""
    echo "🔴 종료하려면: Ctrl+C"
    echo ""
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    echo "✅ Python 찾음"
    cd "$(dirname "$0")"
    echo "📁 디렉토리: $(pwd)"
    echo "🚀 포트 8000에서 서버 시작 중..."
    echo ""
    echo "📍 브라우저에서 열기:"
    echo "   http://localhost:8000            (서바이버즈)"
    echo "   http://localhost:8000/adventure/ (천타버스 어드벤처)"
    echo ""
    echo "🔴 종료하려면: Ctrl+C"
    echo ""
    python -m http.server 8000
else
    echo "❌ Python을 찾을 수 없습니다."
    echo "설치 후 다시 시도하세요."
    exit 1
fi
