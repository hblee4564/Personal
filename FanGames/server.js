/**
 * 간단한 HTTP 서버 - 천타버스 팬게임 정적 서버
 * FanGames/ 하위를 전부 서빙한다.
 *   /           → 서바이버즈 (신규)
 *   /adventure/ → 천타버스 어드벤처 (기존)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// Render 등 PaaS는 포트를 환경변수로 주입한다
const PORT = process.env.PORT || 8000;
const PUBLIC_DIR = __dirname;

const server = http.createServer((req, res) => {
    // URL 파싱
    const parsedUrl = url.parse(req.url, true);
    let pathname = parsedUrl.pathname;
    
    // 디렉토리 요청은 index.html로 (예: '/', '/adventure/')
    if (pathname.endsWith('/')) {
        pathname += 'index.html';
    }
    
    // 파일 경로 생성
    const filePath = path.join(PUBLIC_DIR, pathname);
    
    // 보안: 디렉토리 밖으로 나가지 않도록 체크
    if (!filePath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('접근 거부');
        return;
    }
    
    // 파일 읽기
    fs.readFile(filePath, (err, data) => {
        if (err) {
            // '/adventure' 처럼 슬래시 없는 디렉토리 요청 → 슬래시 붙여 리다이렉트
            if (err.code === 'EISDIR') {
                res.writeHead(301, { Location: parsedUrl.pathname + '/' });
                res.end();
            } else if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(`<h1>404 Not Found</h1><p>${pathname} 파일을 찾을 수 없습니다.</p>`);
            } else {
                res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('서버 오류');
            }
            return;
        }
        
        // Content-Type 설정
        let contentType = 'application/octet-stream';
        const ext = path.extname(filePath);
        
        const mimeTypes = {
            '.html': 'text/html; charset=utf-8',
            '.css': 'text/css; charset=utf-8',
            '.js': 'application/javascript; charset=utf-8',
            '.json': 'application/json; charset=utf-8',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.svg': 'image/svg+xml',
            '.ico': 'image/x-icon',
            '.woff': 'font/woff',
            '.woff2': 'font/woff2'
        };
        
        contentType = mimeTypes[ext] || contentType;
        
        // 개발 중 캐시 비활성화 — 파일 수정 즉시 반영
        res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        });
        res.end(data);
    });
});

server.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════╗
║  🎮 천타버스 팬게임 - 서버 시작            ║
╚════════════════════════════════════════════╝

✅ 서버 실행 중...
📍 주소: http://localhost:${PORT}
📁 디렉토리: ${PUBLIC_DIR}

📋 접근 가능한 페이지:
  • http://localhost:${PORT}/ (서바이버즈 - 신규)
  • http://localhost:${PORT}/adventure/ (천타버스 어드벤처)
  • http://localhost:${PORT}/adventure/browser-test.html (테스트 페이지)

🔴 종료하려면: Ctrl+C
    `);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`❌ 포트 ${PORT}가 이미 사용 중입니다.`);
    } else {
        console.error('❌ 서버 오류:', err.message);
    }
    process.exit(1);
});
