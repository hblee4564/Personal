/**
 * 적 — 플레이어를 향해 직선으로 다가온다.
 * 종류별 수치는 CONFIG.ENEMY.TYPES에 있다.
 */

import { CONFIG } from '../config.js';
import { normalize } from '../core/math.js';

export function createEnemy() {
    return {
        slot: -1,
        active: false,
        type: 'lag',
        x: 0,
        y: 0,
        radius: 0,
        speed: 0,
        hp: 0,
        maxHp: 0,
        damage: 0,
        color: '#ffffff',
        /** 피격 점멸 남은 시간(초) */
        flashTimer: 0
    };
}

export function initEnemy(enemy, typeKey, x, y) {
    const spec = CONFIG.ENEMY.TYPES[typeKey];
    enemy.type = typeKey;
    enemy.x = x;
    enemy.y = y;
    enemy.radius = spec.radius;
    enemy.speed = spec.speed;
    enemy.hp = spec.hp;
    enemy.maxHp = spec.hp;
    enemy.damage = spec.damage;
    enemy.color = spec.color;
    enemy.flashTimer = 0;
}

export function updateEnemy(enemy, targetX, targetY, dt) {
    const dir = normalize(targetX - enemy.x, targetY - enemy.y);
    enemy.x += dir.x * enemy.speed * dt;
    enemy.y += dir.y * enemy.speed * dt;

    if (enemy.flashTimer > 0) enemy.flashTimer -= dt;
}

/**
 * 적에게 피해를 준다.
 * @returns {boolean} 이 피해로 죽었는지
 */
export function damageEnemy(enemy, amount) {
    enemy.hp -= amount;
    enemy.flashTimer = CONFIG.ENEMY.HIT_FLASH;
    return enemy.hp <= 0;
}
