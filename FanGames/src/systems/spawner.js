/**
 * 스포너 — 시간이 지날수록 스폰 간격은 짧아지고 배치 크기는 커진다.
 *
 * 난이도 곡선을 순수 함수로 분리해 두었다. node에서 값만 뽑아 검증할 수 있다.
 */

import { CONFIG } from '../config.js';
import { lerp, progress } from '../core/math.js';

/** 경과 시간에 따른 스폰 간격(초) */
export function spawnInterval(elapsed) {
    const t = progress(elapsed, CONFIG.SPAWN.RAMP_TIME);
    return lerp(CONFIG.SPAWN.START_INTERVAL, CONFIG.SPAWN.MIN_INTERVAL, t);
}

/** 경과 시간에 따른 한 번의 스폰 마리 수 */
export function spawnBatchSize(elapsed) {
    const t = progress(elapsed, CONFIG.SPAWN.BATCH_RAMP_TIME);
    return Math.round(lerp(CONFIG.SPAWN.BATCH_MIN, CONFIG.SPAWN.BATCH_MAX, t));
}

/** 경과 시간과 난수로 적 종류를 고른다 */
export function pickEnemyType(elapsed, roll) {
    if (elapsed < CONFIG.SPAWN.BUFFER_UNLOCK_TIME) return 'lag';
    return roll < CONFIG.SPAWN.BUFFER_CHANCE ? 'buffer' : 'lag';
}

/**
 * 화면 바깥 테두리의 한 점을 고른다.
 * 플레이어 시야 밖에서 등장해야 "몰려온다"는 느낌이 난다.
 */
export function pickSpawnPoint(camera, viewWidth, viewHeight, roll, alongRoll) {
    const margin = CONFIG.SPAWN.MARGIN;
    const left = camera.x - margin;
    const top = camera.y - margin;
    const right = camera.x + viewWidth + margin;
    const bottom = camera.y + viewHeight + margin;

    const side = Math.floor(roll * 4);
    switch (side) {
        case 0: return { x: lerp(left, right, alongRoll), y: top };
        case 1: return { x: right, y: lerp(top, bottom, alongRoll) };
        case 2: return { x: lerp(left, right, alongRoll), y: bottom };
        default: return { x: left, y: lerp(top, bottom, alongRoll) };
    }
}

export function createSpawner() {
    let timer = 0;

    return {
        reset() {
            timer = 0;
        },

        /**
         * @param onSpawn (typeKey, x, y) => void
         */
        update(dt, elapsed, camera, viewWidth, viewHeight, aliveCount, onSpawn) {
            timer -= dt;
            if (timer > 0) return;

            timer = spawnInterval(elapsed);
            if (aliveCount >= CONFIG.SPAWN.MAX_ALIVE) return;

            const batch = Math.min(
                spawnBatchSize(elapsed),
                CONFIG.SPAWN.MAX_ALIVE - aliveCount
            );

            for (let i = 0; i < batch; i++) {
                const point = pickSpawnPoint(
                    camera, viewWidth, viewHeight,
                    Math.random(), Math.random()
                );
                onSpawn(pickEnemyType(elapsed, Math.random()), point.x, point.y);
            }
        }
    };
}
