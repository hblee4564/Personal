/**
 * 플레이어 — M1에서는 멤버 구분 없이 단일 블롭이다.
 * 멤버별 스탯·무기는 M3에서 members.json으로 주입한다.
 */

import { CONFIG } from '../config.js';
import { clamp } from '../core/math.js';

export function createPlayer() {
    return {
        x: CONFIG.WORLD.WIDTH / 2,
        y: CONFIG.WORLD.HEIGHT / 2,
        radius: CONFIG.PLAYER.RADIUS,
        hp: CONFIG.PLAYER.MAX_HP,
        maxHp: CONFIG.PLAYER.MAX_HP,
        speed: CONFIG.PLAYER.SPEED,
        /** 남은 무적 시간(초). 0보다 크면 피해를 받지 않는다 */
        invulnTimer: 0,
        /** 다음 발사까지 남은 시간(초) */
        fireTimer: 0,
        /** 넉백 등 외력 속도 — 매 틱 감쇠한다 */
        pushX: 0,
        pushY: 0,
        alive: true
    };
}

export function resetPlayer(player) {
    player.x = CONFIG.WORLD.WIDTH / 2;
    player.y = CONFIG.WORLD.HEIGHT / 2;
    player.hp = player.maxHp;
    player.invulnTimer = 0;
    player.fireTimer = 0;
    player.pushX = 0;
    player.pushY = 0;
    player.alive = true;
}

export function updatePlayer(player, direction, dt) {
    player.x += (direction.x * player.speed + player.pushX) * dt;
    player.y += (direction.y * player.speed + player.pushY) * dt;

    // 넉백은 지수 감쇠 — 밀린 뒤 자연스럽게 멈춘다
    const decay = Math.pow(0.001, dt);
    player.pushX *= decay;
    player.pushY *= decay;

    player.x = clamp(player.x, player.radius, CONFIG.WORLD.WIDTH - player.radius);
    player.y = clamp(player.y, player.radius, CONFIG.WORLD.HEIGHT - player.radius);

    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (player.fireTimer > 0) player.fireTimer -= dt;
}

/**
 * 피해를 적용한다. 무적 중이면 무시된다.
 * @returns {boolean} 실제로 피해가 들어갔는지
 */
export function damagePlayer(player, amount, knockX, knockY) {
    if (player.invulnTimer > 0 || !player.alive) return false;

    player.hp -= amount;
    player.invulnTimer = CONFIG.PLAYER.INVULN_TIME;
    player.pushX += knockX;
    player.pushY += knockY;

    if (player.hp <= 0) {
        player.hp = 0;
        player.alive = false;
    }
    return true;
}
