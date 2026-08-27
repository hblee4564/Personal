/**
 * 순수 로직 단위 테스트 — 브라우저 없이 node로 돌린다.
 *   node tests/logic.test.mjs
 *
 * 렌더링·입력은 여기서 다루지 않는다(수동 플레이로 검증).
 */

import assert from 'node:assert/strict';

import {
    circlesOverlap, clamp, length, lerp, normalize, progress
} from '../src/core/math.js';
import { createPool } from '../src/core/pool.js';
import { createGrid } from '../src/core/spatial.js';
import { CONFIG } from '../src/config.js';
import {
    pickEnemyType, pickSpawnPoint, spawnBatchSize, spawnInterval
} from '../src/systems/spawner.js';

let passed = 0;
const failures = [];

function test(name, fn) {
    try {
        fn();
        passed++;
        console.log(`  PASS: ${name}`);
    } catch (error) {
        failures.push({ name, error });
        console.log(`  FAIL: ${name}\n        ${error.message}`);
    }
}

function section(title) {
    console.log(`\n[${title}]`);
}

// ── math ────────────────────────────────────────
section('math');

test('clamp은 범위를 벗어난 값을 잘라낸다', () => {
    assert.equal(clamp(-5, 0, 10), 0);
    assert.equal(clamp(15, 0, 10), 10);
    assert.equal(clamp(5, 0, 10), 5);
});

test('normalize는 길이가 1인 벡터를 만든다', () => {
    const v = normalize(3, 4);
    assert.ok(Math.abs(length(v.x, v.y) - 1) < 1e-9);
});

test('normalize는 영벡터에서 0으로 나누지 않는다', () => {
    const v = normalize(0, 0);
    assert.deepEqual(v, { x: 0, y: 0 });
});

test('normalize는 대각 입력에서도 속도가 빨라지지 않는다', () => {
    // 정규화가 없으면 대각 이동이 √2배 빨라지는 고전적 버그가 생긴다
    const v = normalize(1, 1);
    assert.ok(Math.abs(length(v.x, v.y) - 1) < 1e-9);
});

test('circlesOverlap은 접촉 경계를 포함한다', () => {
    assert.equal(circlesOverlap(0, 0, 5, 10, 0, 5), true);   // 정확히 접함
    assert.equal(circlesOverlap(0, 0, 5, 10.1, 0, 5), false); // 살짝 떨어짐
    assert.equal(circlesOverlap(0, 0, 5, 3, 0, 5), true);     // 겹침
});

test('progress는 0~1로 고정된다', () => {
    assert.equal(progress(-10, 100), 0);
    assert.equal(progress(50, 100), 0.5);
    assert.equal(progress(500, 100), 1);
    assert.equal(progress(5, 0), 1); // 0으로 나누지 않는다
});

test('lerp은 양 끝점을 정확히 맞춘다', () => {
    assert.equal(lerp(10, 20, 0), 10);
    assert.equal(lerp(10, 20, 1), 20);
    assert.equal(lerp(10, 20, 0.5), 15);
});

// ── pool ────────────────────────────────────────
section('pool');

test('반납한 슬롯을 재사용한다 (새로 할당하지 않는다)', () => {
    const pool = createPool(() => ({ slot: -1, active: false, tag: 0 }));
    const a = pool.spawn(o => { o.tag = 1; });
    pool.release(a);
    const b = pool.spawn(o => { o.tag = 2; });

    assert.equal(b, a, '같은 객체가 재사용되어야 한다');
    assert.equal(pool.items.length, 1, '객체가 추가로 할당되면 안 된다');
});

test('activeCount가 살아있는 것만 센다', () => {
    const pool = createPool(() => ({ slot: -1, active: false }));
    const a = pool.spawn(() => {});
    pool.spawn(() => {});
    assert.equal(pool.activeCount, 2);
    pool.release(a);
    assert.equal(pool.activeCount, 1);
});

test('이중 반납해도 슬롯이 중복되지 않는다', () => {
    const pool = createPool(() => ({ slot: -1, active: false }));
    const a = pool.spawn(() => {});
    pool.release(a);
    pool.release(a); // 무시되어야 한다

    pool.spawn(() => {});
    pool.spawn(() => {});
    // 슬롯이 중복 등록됐다면 같은 객체를 두 번 내주며 activeCount가 1이 된다
    assert.equal(pool.activeCount, 2);
});

test('clear는 전부 반납하되 할당된 객체는 남긴다', () => {
    const pool = createPool(() => ({ slot: -1, active: false }));
    pool.spawn(() => {});
    pool.spawn(() => {});
    pool.clear();

    assert.equal(pool.activeCount, 0);
    assert.equal(pool.items.length, 2);

    pool.spawn(() => {});
    assert.equal(pool.items.length, 2, 'clear 후에도 재사용되어야 한다');
});

// ── spatial ─────────────────────────────────────
section('spatial');

test('가까운 객체를 찾고 먼 객체는 후보에서 뺀다', () => {
    const grid = createGrid(64);
    const near = { x: 100, y: 100 };
    const far = { x: 2000, y: 2000 };
    grid.insert(near);
    grid.insert(far);

    const out = [];
    grid.queryCircle(100, 100, 10, out);
    assert.ok(out.includes(near));
    assert.ok(!out.includes(far));
});

test('셀 경계에 걸친 객체도 찾는다', () => {
    const grid = createGrid(64);
    const obj = { x: 63, y: 63 }; // 셀 (0,0)의 끝
    grid.insert(obj);

    const out = [];
    grid.queryCircle(66, 66, 8, out); // 셀 (1,1)에서 질의
    assert.ok(out.includes(obj), '인접 셀까지 훑어야 한다');
});

test('clear 후에는 이전 객체가 남지 않는다', () => {
    const grid = createGrid(64);
    grid.insert({ x: 10, y: 10 });
    grid.clear();

    const out = [];
    grid.queryCircle(10, 10, 20, out);
    assert.equal(out.length, 0);
});

// ── spawner 난이도 곡선 ─────────────────────────
section('spawner');

test('스폰 간격이 시간에 따라 단조 감소한다', () => {
    let previous = Infinity;
    for (let t = 0; t <= CONFIG.SPAWN.RAMP_TIME * 1.5; t += 15) {
        const interval = spawnInterval(t);
        assert.ok(interval <= previous + 1e-9, `t=${t}에서 간격이 늘었다`);
        previous = interval;
    }
});

test('스폰 간격이 설정 범위를 벗어나지 않는다', () => {
    assert.equal(spawnInterval(0), CONFIG.SPAWN.START_INTERVAL);
    assert.equal(spawnInterval(CONFIG.SPAWN.RAMP_TIME), CONFIG.SPAWN.MIN_INTERVAL);
    // 램프 시간을 넘겨도 최소값 아래로 내려가지 않아야 한다
    assert.equal(spawnInterval(CONFIG.SPAWN.RAMP_TIME * 10), CONFIG.SPAWN.MIN_INTERVAL);
});

test('배치 크기가 설정 범위 안에 머문다', () => {
    for (let t = 0; t <= CONFIG.SPAWN.BATCH_RAMP_TIME * 2; t += 30) {
        const size = spawnBatchSize(t);
        assert.ok(size >= CONFIG.SPAWN.BATCH_MIN && size <= CONFIG.SPAWN.BATCH_MAX,
            `t=${t}에서 batch=${size}`);
    }
});

test('강한 적은 해금 시간 전에는 나오지 않는다', () => {
    const before = CONFIG.SPAWN.BUFFER_UNLOCK_TIME - 1;
    assert.equal(pickEnemyType(before, 0), 'lag');
    assert.equal(pickEnemyType(before, 0.99), 'lag');
});

test('해금 후에는 확률에 따라 강한 적이 섞인다', () => {
    const after = CONFIG.SPAWN.BUFFER_UNLOCK_TIME + 1;
    assert.equal(pickEnemyType(after, 0), 'buffer');
    assert.equal(pickEnemyType(after, 0.99), 'lag');
});

test('스폰 지점은 항상 화면 밖이다', () => {
    const camera = { x: 500, y: 500 };
    const view = { w: 800, h: 600 };
    const margin = CONFIG.SPAWN.MARGIN;

    for (let i = 0; i < 400; i++) {
        const point = pickSpawnPoint(camera, view.w, view.h, Math.random(), Math.random());
        const outside =
            point.x <= camera.x - margin + 1e-6 ||
            point.x >= camera.x + view.w + margin - 1e-6 ||
            point.y <= camera.y - margin + 1e-6 ||
            point.y >= camera.y + view.h + margin - 1e-6;
        assert.ok(outside, `화면 안에서 스폰됨: ${JSON.stringify(point)}`);
    }
});

// ── 결과 ────────────────────────────────────────
console.log('\n' + '='.repeat(46));
console.log(`통과: ${passed}   실패: ${failures.length}`);
if (failures.length > 0) {
    console.log('\n실패 목록:');
    for (const f of failures) console.log(`  - ${f.name}`);
    process.exit(1);
}
console.log('전부 통과');
