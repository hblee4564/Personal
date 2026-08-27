/**
 * 게임 상수 — 밸런싱 수치는 전부 여기에 모은다.
 * 코드 안에 매직넘버를 두지 않는다.
 */

export const CONFIG = {
    /** 고정 timestep: 기기 성능과 무관하게 동일한 시뮬레이션 */
    TICK_RATE: 60,
    /** 탭 전환 등으로 프레임이 길게 튀었을 때 시뮬레이션 폭주 방지 */
    MAX_FRAME_TIME: 0.25,

    WORLD: {
        WIDTH: 3200,
        HEIGHT: 3200,
        /** 충돌 검사용 그리드 셀 크기 (가장 큰 엔티티 지름보다 크게) */
        CELL_SIZE: 64
    },

    PLAYER: {
        RADIUS: 14,
        SPEED: 230,
        MAX_HP: 100,
        /** 피격 후 무적 시간(초) — 겹친 적에게 즉사하는 것을 막는다 */
        INVULN_TIME: 0.7
    },

    WEAPON: {
        /** 발사 간격(초) */
        COOLDOWN: 0.5,
        DAMAGE: 10,
        PROJECTILE_SPEED: 460,
        PROJECTILE_RADIUS: 5,
        PROJECTILE_LIFE: 1.5,
        /** 사거리 밖의 적은 조준하지 않는다 */
        RANGE: 520
    },

    ENEMY: {
        /** 적이 플레이어를 밀어내는 넉백 세기 */
        KNOCKBACK: 180,
        /** 피격 시 흰색 점멸 지속(초) */
        HIT_FLASH: 0.08,
        TYPES: {
            lag: {
                label: '렉 덩어리',
                radius: 13,
                speed: 74,
                hp: 12,
                damage: 8,
                color: '#c0554f'
            },
            buffer: {
                label: '버퍼링 링',
                radius: 18,
                speed: 46,
                hp: 34,
                damage: 12,
                color: '#7a5fb0'
            }
        }
    },

    SPAWN: {
        /** 초기 스폰 간격(초) */
        START_INTERVAL: 1.1,
        /** 도달 가능한 최소 간격(초) */
        MIN_INTERVAL: 0.18,
        /** 간격이 최소값까지 줄어드는 데 걸리는 시간(초) */
        RAMP_TIME: 480,
        /** 한 번에 스폰되는 최소/최대 마리 수 */
        BATCH_MIN: 1,
        BATCH_MAX: 5,
        /** 배치 크기가 최대에 도달하는 시간(초) */
        BATCH_RAMP_TIME: 540,
        /** 화면 바깥 이 거리에서 스폰 */
        MARGIN: 60,
        /** 동시 존재 가능한 최대 적 수 (저사양 보호) */
        MAX_ALIVE: 420,
        /** 강한 적이 등장하기 시작하는 시간(초) */
        BUFFER_UNLOCK_TIME: 45,
        /** 해금 이후 강한 적이 뽑힐 확률 */
        BUFFER_CHANCE: 0.25
    },

    /** 한 판 길이(초) */
    RUN_DURATION: 900,

    COLORS: {
        BG: '#0e1512',
        GRID: '#18241f',
        PLAYER: '#2ecc9b',
        PROJECTILE: '#a8f0d8',
        HIT: '#ffffff'
    }
};
