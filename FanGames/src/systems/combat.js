/**
 * 전투 — 조준·발사와 충돌 판정.
 *
 * 충돌은 공간 격자로 후보를 추린 뒤 원-원 검사를 한다.
 */

import { CONFIG } from '../config.js';
import { circlesOverlap, normalize } from '../core/math.js';
import { damageEnemy } from '../entities/enemy.js';
import { damagePlayer } from '../entities/player.js';
import { initProjectile, updateProjectile } from '../entities/projectile.js';

/** 재사용하는 질의 결과 버퍼 — 매 프레임 배열을 새로 만들지 않는다 */
const candidates = [];

/** 사거리 안에서 가장 가까운 적. 없으면 null */
export function findNearestEnemy(enemies, x, y, range) {
    let nearest = null;
    let nearestDistSq = range * range;

    for (const enemy of enemies) {
        if (!enemy.active) continue;
        const dx = enemy.x - x;
        const dy = enemy.y - y;
        const distSq = dx * dx + dy * dy;
        if (distSq < nearestDistSq) {
            nearestDistSq = distSq;
            nearest = enemy;
        }
    }
    return nearest;
}

/** 쿨다운이 끝났고 사거리 안에 적이 있으면 한 발 발사한다 */
export function fireIfReady(player, enemyPool, projectilePool) {
    if (player.fireTimer > 0 || !player.alive) return;

    const target = findNearestEnemy(
        enemyPool.items, player.x, player.y, CONFIG.WEAPON.RANGE
    );
    if (!target) return;

    const dir = normalize(target.x - player.x, target.y - player.y);
    projectilePool.spawn(p => initProjectile(p, player.x, player.y, dir.x, dir.y));
    player.fireTimer = CONFIG.WEAPON.COOLDOWN;
}

/**
 * 투사체를 이동시키고 적과의 충돌을 처리한다.
 * @param onKill 적이 죽을 때 호출 (enemy) => void
 */
export function updateProjectiles(projectilePool, enemyPool, grid, dt, onKill) {
    for (const projectile of projectilePool.items) {
        if (!projectile.active) continue;

        if (!updateProjectile(projectile, dt)) {
            projectilePool.release(projectile);
            continue;
        }

        grid.queryCircle(projectile.x, projectile.y, projectile.radius, candidates);
        for (const enemy of candidates) {
            if (!enemy.active) continue;
            if (!circlesOverlap(
                projectile.x, projectile.y, projectile.radius,
                enemy.x, enemy.y, enemy.radius
            )) continue;

            if (damageEnemy(enemy, projectile.damage)) {
                enemyPool.release(enemy);
                onKill(enemy);
            }
            // M1의 투사체는 관통이 없다 — 첫 명중에서 소멸
            projectilePool.release(projectile);
            break;
        }
    }
}

/** 플레이어에 닿은 적이 피해를 준다 */
export function resolveContactDamage(player, grid) {
    if (!player.alive) return;

    grid.queryCircle(player.x, player.y, player.radius, candidates);
    for (const enemy of candidates) {
        if (!enemy.active) continue;
        if (!circlesOverlap(
            player.x, player.y, player.radius,
            enemy.x, enemy.y, enemy.radius
        )) continue;

        const away = normalize(player.x - enemy.x, player.y - enemy.y);
        const applied = damagePlayer(
            player, enemy.damage,
            away.x * CONFIG.ENEMY.KNOCKBACK,
            away.y * CONFIG.ENEMY.KNOCKBACK
        );
        // 무적이 걸렸으므로 같은 프레임에 여러 번 맞을 필요가 없다
        if (applied) break;
    }
}
