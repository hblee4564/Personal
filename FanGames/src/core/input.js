/**
 * 입력 — 키보드(WASD/방향키)와 포인터(마우스 드래그·터치)를 함께 받는다.
 *
 * 카메라가 플레이어를 항상 화면 중앙에 두므로, 포인터 이동 방향은
 * "화면 중앙 → 포인터" 벡터가 된다.
 */

import { normalize } from './math.js';

const KEY_MAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right'
};

/** 포인터가 중앙에 너무 가까우면 방향이 튀므로 무시한다 */
const POINTER_DEADZONE = 18;

export function createInput(canvas) {
    const held = new Set();
    let pointerActive = false;
    let pointerX = 0;
    let pointerY = 0;

    function onKeyDown(event) {
        const action = KEY_MAP[event.code];
        if (!action) return;
        held.add(action);
        event.preventDefault();
    }

    function onKeyUp(event) {
        const action = KEY_MAP[event.code];
        if (!action) return;
        held.delete(action);
    }

    /** 창 포커스를 잃으면 keyup을 못 받아 키가 눌린 채로 남는다 */
    function onBlur() {
        held.clear();
        pointerActive = false;
    }

    function updatePointer(event) {
        const rect = canvas.getBoundingClientRect();
        pointerX = event.clientX - rect.left;
        pointerY = event.clientY - rect.top;
    }

    function onPointerDown(event) {
        pointerActive = true;
        updatePointer(event);
        canvas.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event) {
        if (!pointerActive) return;
        updatePointer(event);
    }

    function onPointerUp() {
        pointerActive = false;
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    return {
        /** 정규화된 이동 방향 {x, y}. 입력이 없으면 (0, 0) */
        getDirection() {
            let x = 0;
            let y = 0;
            if (held.has('left')) x -= 1;
            if (held.has('right')) x += 1;
            if (held.has('up')) y -= 1;
            if (held.has('down')) y += 1;

            // 키보드 입력이 있으면 그쪽을 우선한다
            if (x !== 0 || y !== 0) return normalize(x, y);

            if (pointerActive) {
                const dx = pointerX - canvas.clientWidth / 2;
                const dy = pointerY - canvas.clientHeight / 2;
                if (Math.hypot(dx, dy) > POINTER_DEADZONE) {
                    return normalize(dx, dy);
                }
            }
            return { x: 0, y: 0 };
        },

        reset() {
            held.clear();
            pointerActive = false;
        },

        destroy() {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('blur', onBlur);
            canvas.removeEventListener('pointerdown', onPointerDown);
            canvas.removeEventListener('pointermove', onPointerMove);
            canvas.removeEventListener('pointerup', onPointerUp);
            canvas.removeEventListener('pointercancel', onPointerUp);
        }
    };
}
