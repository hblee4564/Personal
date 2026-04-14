import { GameSettings } from './settings.js';

/**
 * 전투 시각 효과 + 사운드 시스템 (FX)
 */
export const FX = {
    /**
     * 화면을 흔드는 효과를 줍니다.
     */
    shake(elementId = 'game-view', intensity = 'medium') {
        const el = document.getElementById(elementId);
        if (!el) return;

        el.classList.add(`shake-${intensity}`);
        setTimeout(() => el.classList.remove(`shake-${intensity}`), 500);
    },

    /**
     * 데미지 숫자가 솟구치는 텍스트 효과를 생성합니다.
     */
    showDamageText(targetId, amount, isCritical = false) {
        const target = document.getElementById(targetId);
        if (!target) return;

        const text = document.createElement('div');
        text.className = `damage-text ${isCritical ? 'critical' : ''}`;
        text.textContent = amount;

        // 대상 위치 근처에 랜덤하게 배치
        const rect = target.getBoundingClientRect();
        text.style.left = `${rect.left + rect.width / 2 + (Math.random() * 40 - 20)}px`;
        text.style.top = `${rect.top + (Math.random() * 20)}px`;

        document.body.appendChild(text);

        // 애니메이션 후 제거
        setTimeout(() => text.remove(), 1000);
    },

    /**
     * Web Audio API 기반 효과음 시스템
     * 외부 파일 없이 오실레이터로 합성음을 생성합니다.
     */
    audio: {
        _ctx: null,

        _getCtx() {
            if (!this._ctx) {
                try {
                    this._ctx = new (window.AudioContext || window.webkitAudioContext)();
                } catch (e) {
                    console.warn('Web Audio API를 사용할 수 없습니다:', e);
                    return null;
                }
            }
            // 브라우저 자동재생 정책: 사용자 제스처 후 resume
            if (this._ctx.state === 'suspended') {
                this._ctx.resume().catch(() => {});
            }
            return this._ctx;
        },

        _playTone(freq, type, duration, volume = 0.3, freqEnd = null) {
            const ctx = this._getCtx();
            if (!ctx) return;

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            if (freqEnd !== null) {
                osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + duration);
            }

            gain.gain.setValueAtTime(volume, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + duration);
        },

        _playNoise(duration, volume = 0.15) {
            const ctx = this._getCtx();
            if (!ctx) return;

            const bufferSize = Math.floor(ctx.sampleRate * duration);
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1);
            }

            const source = ctx.createBufferSource();
            source.buffer = buffer;

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(volume, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

            source.connect(gain);
            gain.connect(ctx.destination);
            source.start(ctx.currentTime);
        },

        /**
         * 효과음 재생
         * @param {'attack'|'hit'|'heal'|'levelup'|'boss_enter'|'victory'|'defeat'} type
         */
        play(type) {
            try {
                const settings = GameSettings.load();
                if (settings.muteSfx) return;

                switch (type) {
                    case 'attack':
                        // 짧은 사각파 하강 (공격)
                        this._playTone(200, 'square', 0.1, 0.25, 80);
                        break;

                    case 'hit':
                        // 노이즈 버스트 (피격)
                        this._playNoise(0.08, 0.2);
                        this._playTone(150, 'sawtooth', 0.08, 0.15, 60);
                        break;

                    case 'heal':
                        // 상승 사인파 (회복)
                        this._playTone(300, 'sine', 0.15, 0.2, 600);
                        setTimeout(() => this._playTone(500, 'sine', 0.12, 0.15, 800), 80);
                        break;

                    case 'levelup': {
                        // 화음 아르페지오 (레벨업) C4-E4-G4-C5
                        const notes = [261.6, 329.6, 392.0, 523.3];
                        notes.forEach((freq, i) => {
                            setTimeout(() => this._playTone(freq, 'sine', 0.18, 0.25), i * 90);
                        });
                        break;
                    }

                    case 'boss_enter':
                        // 낮은 사각파 충격음 (보스 등장)
                        this._playTone(80, 'square', 0.35, 0.4, 40);
                        setTimeout(() => this._playNoise(0.15, 0.25), 100);
                        setTimeout(() => this._playTone(60, 'sawtooth', 0.25, 0.3), 200);
                        break;

                    case 'victory': {
                        // 상승 멜로디 (승리)
                        const victoryNotes = [261.6, 329.6, 392.0, 523.3];
                        victoryNotes.forEach((freq, i) => {
                            setTimeout(() => this._playTone(freq, 'sine', 0.22, 0.28), i * 100);
                        });
                        setTimeout(() => this._playTone(659.3, 'sine', 0.35, 0.3), 450);
                        break;
                    }

                    case 'defeat':
                        // 하강 멜로디 (패배)
                        this._playTone(400, 'sawtooth', 0.3, 0.3, 200);
                        setTimeout(() => this._playTone(250, 'sawtooth', 0.35, 0.25, 100), 200);
                        setTimeout(() => this._playTone(150, 'square', 0.4, 0.2, 80), 450);
                        break;

                    default:
                        break;
                }
            } catch (e) {
                // 사운드 에러는 조용히 무시
            }
        }
    }
};
