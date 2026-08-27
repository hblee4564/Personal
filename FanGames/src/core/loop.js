/**
 * 고정 timestep 게임 루프.
 *
 * update()는 항상 동일한 dt로 호출되므로 60fps 기기든 30fps 기기든
 * 시뮬레이션 결과가 같다. render()는 프레임마다 한 번만 호출된다.
 */

import { CONFIG } from '../config.js';

export function createLoop({ update, render }) {
    const step = 1 / CONFIG.TICK_RATE;
    let accumulator = 0;
    let lastTime = 0;
    let rafId = null;
    let running = false;

    function frame(now) {
        if (!running) return;

        // 탭이 비활성화됐다 돌아오면 dt가 수 초로 튄다. 잘라내지 않으면
        // while 루프가 수백 번 돌면서 화면이 멈춘 것처럼 보인다.
        const delta = Math.min((now - lastTime) / 1000, CONFIG.MAX_FRAME_TIME);
        lastTime = now;
        accumulator += delta;

        while (accumulator >= step) {
            update(step);
            accumulator -= step;
        }

        render();
        rafId = requestAnimationFrame(frame);
    }

    return {
        start() {
            if (running) return;
            running = true;
            lastTime = performance.now();
            accumulator = 0;
            rafId = requestAnimationFrame(frame);
        },

        stop() {
            running = false;
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        },

        get isRunning() {
            return running;
        }
    };
}
