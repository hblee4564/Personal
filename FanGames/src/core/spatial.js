/**
 * 균일 격자 공간 분할.
 *
 * 투사체 하나가 적 400마리와 전부 거리 비교를 하면 프레임당 수만 번의
 * 연산이 된다. 격자로 나눠 주변 셀만 확인하면 수십 번으로 줄어든다.
 */

export function createGrid(cellSize) {
    /** key = "셀X,셀Y" → 해당 셀에 들어있는 객체 배열 */
    const cells = new Map();

    function keyOf(cellX, cellY) {
        return `${cellX},${cellY}`;
    }

    return {
        clear() {
            // Map 자체를 새로 만들지 않고 배열만 비워 재할당을 줄인다.
            for (const bucket of cells.values()) {
                bucket.length = 0;
            }
        },

        insert(obj) {
            const key = keyOf(
                Math.floor(obj.x / cellSize),
                Math.floor(obj.y / cellSize)
            );
            let bucket = cells.get(key);
            if (!bucket) {
                bucket = [];
                cells.set(key, bucket);
            }
            bucket.push(obj);
        },

        /**
         * (x, y) 반경 radius에 닿을 수 있는 후보를 out 배열에 담는다.
         * 정확한 충돌 판정이 아니라 "후보 추리기"다 — 호출한 쪽에서 거리 검사를 해야 한다.
         */
        queryCircle(x, y, radius, out) {
            out.length = 0;
            const minX = Math.floor((x - radius) / cellSize);
            const maxX = Math.floor((x + radius) / cellSize);
            const minY = Math.floor((y - radius) / cellSize);
            const maxY = Math.floor((y + radius) / cellSize);

            for (let cy = minY; cy <= maxY; cy++) {
                for (let cx = minX; cx <= maxX; cx++) {
                    const bucket = cells.get(keyOf(cx, cy));
                    if (!bucket) continue;
                    for (const obj of bucket) {
                        out.push(obj);
                    }
                }
            }
            return out;
        }
    };
}
