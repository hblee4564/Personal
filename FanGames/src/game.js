/**
 * 게임 오케스트레이션 — 시스템들을 순서대로 엮는다.
 *
 * 갱신 순서가 중요하다. 적을 움직인 뒤에 격자를 다시 채워야
 * 충돌 판정이 현재 위치를 본다.
 */

import { CONFIG } from './config.js';
import { createLoop } from './core/loop.js';
import { createInput } from './core/input.js';
import { createPool } from './core/pool.js';
import { createGrid } from './core/spatial.js';
import { createEnemy, initEnemy, updateEnemy } from './entities/enemy.js';
import { createPlayer, resetPlayer, updatePlayer } from './entities/player.js';
import { createProjectile } from './entities/projectile.js';
import { createSpawner } from './systems/spawner.js';
import { createRenderer } from './systems/render.js';
import {
    fireIfReady,
    resolveContactDamage,
    updateProjectiles
} from './systems/combat.js';

export function createGame(canvas, { onHud, onGameOver }) {
    const renderer = createRenderer(canvas);
    const input = createInput(canvas);
    const grid = createGrid(CONFIG.WORLD.CELL_SIZE);
    const spawner = createSpawner();

    const player = createPlayer();
    const enemies = createPool(createEnemy);
    const projectiles = createPool(createProjectile);
    const state = { player, enemies, projectiles };

    let elapsed = 0;
    let kills = 0;
    let finished = false;

    function spawnEnemy(typeKey, x, y) {
        enemies.spawn(enemy => initEnemy(enemy, typeKey, x, y));
    }

    function rebuildGrid() {
        grid.clear();
        for (const enemy of enemies.items) {
            if (enemy.active) grid.insert(enemy);
        }
    }

    function finish(cleared) {
        if (finished) return;
        finished = true;
        loop.stop();
        onGameOver({ cleared, time: elapsed, kills });
    }

    function update(dt) {
        elapsed += dt;

        updatePlayer(player, input.getDirection(), dt);

        for (const enemy of enemies.items) {
            if (enemy.active) updateEnemy(enemy, player.x, player.y, dt);
        }
        rebuildGrid();

        fireIfReady(player, enemies, projectiles);
        updateProjectiles(projectiles, enemies, grid, dt, () => { kills++; });
        resolveContactDamage(player, grid);

        spawner.update(
            dt, elapsed, renderer.camera,
            renderer.viewWidth, renderer.viewHeight,
            enemies.activeCount, spawnEnemy
        );

        onHud({
            hp: player.hp,
            maxHp: player.maxHp,
            time: elapsed,
            kills,
            alive: enemies.activeCount
        });

        if (!player.alive) finish(false);
        else if (elapsed >= CONFIG.RUN_DURATION) finish(true);
    }

    const loop = createLoop({ update, render: () => renderer.draw(state) });

    return {
        resize: () => renderer.resize(),

        start() {
            elapsed = 0;
            kills = 0;
            finished = false;
            resetPlayer(player);
            enemies.clear();
            projectiles.clear();
            spawner.reset();
            input.reset();
            renderer.resize();
            loop.start();
        },

        stop() {
            loop.stop();
        },

        destroy() {
            loop.stop();
            input.destroy();
        }
    };
}
