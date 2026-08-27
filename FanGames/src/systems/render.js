/**
 * 렌더링 — 카메라는 플레이어를 화면 중앙에 두되 월드 밖을 비추지 않는다.
 *
 * M1은 전부 도형이다. 도트 스프라이트는 M4에서 교체한다.
 */

import { CONFIG } from '../config.js';
import { clamp } from '../core/math.js';

export function createRenderer(canvas) {
    const ctx = canvas.getContext('2d');
    const camera = { x: 0, y: 0 };
    let viewWidth = 0;
    let viewHeight = 0;

    /** 캔버스 해상도를 CSS 크기 × 픽셀비율로 맞춰 흐릿함을 없앤다 */
    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        viewWidth = canvas.clientWidth;
        viewHeight = canvas.clientHeight;
        canvas.width = Math.round(viewWidth * ratio);
        canvas.height = Math.round(viewHeight * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function updateCamera(player) {
        // 월드가 화면보다 작으면 clamp 범위가 뒤집히므로 0으로 고정
        const maxX = Math.max(0, CONFIG.WORLD.WIDTH - viewWidth);
        const maxY = Math.max(0, CONFIG.WORLD.HEIGHT - viewHeight);
        camera.x = clamp(player.x - viewWidth / 2, 0, maxX);
        camera.y = clamp(player.y - viewHeight / 2, 0, maxY);
    }

    function drawBackground() {
        ctx.fillStyle = CONFIG.COLORS.BG;
        ctx.fillRect(0, 0, viewWidth, viewHeight);

        // 격자는 이동감을 준다 — 배경이 단색이면 움직이는지 알 수 없다
        const size = CONFIG.WORLD.CELL_SIZE * 2;
        const offsetX = -(camera.x % size);
        const offsetY = -(camera.y % size);

        ctx.strokeStyle = CONFIG.COLORS.GRID;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = offsetX; x <= viewWidth; x += size) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, viewHeight);
        }
        for (let y = offsetY; y <= viewHeight; y += size) {
            ctx.moveTo(0, y);
            ctx.lineTo(viewWidth, y);
        }
        ctx.stroke();
    }

    function drawWorldBounds() {
        ctx.strokeStyle = '#2a3d35';
        ctx.lineWidth = 3;
        ctx.strokeRect(
            -camera.x, -camera.y,
            CONFIG.WORLD.WIDTH, CONFIG.WORLD.HEIGHT
        );
    }

    function drawCircle(x, y, radius, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x - camera.x, y - camera.y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawEnemies(enemies) {
        for (const enemy of enemies) {
            if (!enemy.active) continue;
            // 화면 밖은 그리지 않는다 (적 수백 마리에서 체감 차이가 크다)
            const sx = enemy.x - camera.x;
            const sy = enemy.y - camera.y;
            if (sx < -enemy.radius || sx > viewWidth + enemy.radius) continue;
            if (sy < -enemy.radius || sy > viewHeight + enemy.radius) continue;

            const color = enemy.flashTimer > 0 ? CONFIG.COLORS.HIT : enemy.color;
            drawCircle(enemy.x, enemy.y, enemy.radius, color);
        }
    }

    function drawProjectiles(projectiles) {
        ctx.fillStyle = CONFIG.COLORS.PROJECTILE;
        for (const projectile of projectiles) {
            if (!projectile.active) continue;
            ctx.beginPath();
            ctx.arc(
                projectile.x - camera.x, projectile.y - camera.y,
                projectile.radius, 0, Math.PI * 2
            );
            ctx.fill();
        }
    }

    function drawPlayer(player) {
        // 무적 중에는 깜빡여 피격을 알린다
        const blinking = player.invulnTimer > 0
            && Math.floor(player.invulnTimer * 12) % 2 === 0;
        if (blinking) return;

        drawCircle(player.x, player.y, player.radius + 4, '#0e2a20');
        drawCircle(player.x, player.y, player.radius, CONFIG.COLORS.PLAYER);
    }

    return {
        camera,
        resize,
        get viewWidth() { return viewWidth; },
        get viewHeight() { return viewHeight; },

        draw(state) {
            updateCamera(state.player);
            drawBackground();
            drawWorldBounds();
            drawEnemies(state.enemies.items);
            drawProjectiles(state.projectiles.items);
            drawPlayer(state.player);
        }
    };
}
