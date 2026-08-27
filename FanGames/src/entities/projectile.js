/**
 * 투사체 — 발사 시점의 방향으로 직진하다 수명이 다하면 사라진다.
 */

import { CONFIG } from '../config.js';

export function createProjectile() {
    return {
        slot: -1,
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        radius: CONFIG.WEAPON.PROJECTILE_RADIUS,
        damage: 0,
        life: 0
    };
}

export function initProjectile(projectile, x, y, dirX, dirY) {
    projectile.x = x;
    projectile.y = y;
    projectile.vx = dirX * CONFIG.WEAPON.PROJECTILE_SPEED;
    projectile.vy = dirY * CONFIG.WEAPON.PROJECTILE_SPEED;
    projectile.damage = CONFIG.WEAPON.DAMAGE;
    projectile.life = CONFIG.WEAPON.PROJECTILE_LIFE;
}

/**
 * 위치를 갱신한다.
 * @returns {boolean} 아직 살아있는지 (false면 회수 대상)
 */
export function updateProjectile(projectile, dt) {
    projectile.x += projectile.vx * dt;
    projectile.y += projectile.vy * dt;
    projectile.life -= dt;

    if (projectile.life <= 0) return false;

    // 월드 밖으로 나간 투사체는 즉시 회수한다
    return (
        projectile.x >= 0 &&
        projectile.x <= CONFIG.WORLD.WIDTH &&
        projectile.y >= 0 &&
        projectile.y <= CONFIG.WORLD.HEIGHT
    );
}
