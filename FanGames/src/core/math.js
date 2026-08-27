/**
 * 순수 수학 유틸 — 부작용이 없어 node에서 그대로 단위 테스트할 수 있다.
 */

export function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
}

/** 벡터 길이 */
export function length(x, y) {
    return Math.hypot(x, y);
}

/**
 * 벡터를 단위 길이로 정규화한다.
 * 길이가 0이면 (0, 0)을 그대로 돌려준다 — 0으로 나누지 않는다.
 */
export function normalize(x, y) {
    const len = Math.hypot(x, y);
    if (len === 0) return { x: 0, y: 0 };
    return { x: x / len, y: y / len };
}

/** 두 원이 겹치는지 (제곱 비교로 sqrt 회피) */
export function circlesOverlap(ax, ay, ar, bx, by, br) {
    const dx = ax - bx;
    const dy = ay - by;
    const r = ar + br;
    return dx * dx + dy * dy <= r * r;
}

/** 0→1 구간으로 정규화한 진행도 */
export function progress(elapsed, duration) {
    if (duration <= 0) return 1;
    return clamp(elapsed / duration, 0, 1);
}

/**
 * a에서 b로 t(0~1)만큼 보간.
 *
 * `a + (b - a) * t` 대신 이 형태를 쓴다. 전자는 부동소수점 오차 때문에
 * t=1에서 b와 미세하게 어긋나, CONFIG에 적어둔 최소/최대값을 넘길 수 있다.
 * 이 형태는 양 끝점을 정확히 재현한다.
 */
export function lerp(a, b, t) {
    return (1 - t) * a + t * b;
}
