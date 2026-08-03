/**
 * 클라이언트 설정 (localStorage)
 */
const KEY = 'CHUNTAVERSE_GAME_SETTINGS';

const defaults = {
    muteSfx: false,
    muteBgm: false,
    textSpeed: 'normal'
};

export const GameSettings = {
    load() {
        try {
            const raw = localStorage.getItem(KEY);
            return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults };
        } catch {
            return { ...defaults };
        }
    },

    save(partial) {
        const next = { ...this.load(), ...partial };
        localStorage.setItem(KEY, JSON.stringify(next));
        return next;
    }
};
