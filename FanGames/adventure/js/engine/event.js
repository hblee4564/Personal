/**
 * 이벤트 처리 엔진 (차원별 풀, Blue Option, 연쇄 이벤트)
 */
import { GameState } from '../state.js';
import { NodeEngine } from './node.js';
import { RunSave } from '../utils/runSave.js';

export const EventEngine = {
    currentEvent: null,
    /** @type {object | null} */
    eventsData: null,

    async ensureData() {
        if (this.eventsData) return;
        const response = await fetch('data/events.json');
        this.eventsData = await response.json();
    },

    /**
     * @param {'random'|'treasure'|'start'} mode
     */
    async loadEvent(mode) {
        try {
            await this.ensureData();
            const dim = GameState.run.dimension;
            let eventDef = null;

            if (mode === 'treasure') {
                const pool = this.eventsData.treasure_pools?.[dim] || [];
                const id = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
                eventDef = id ? this.eventsData.events[id] : null;
            } else if (mode === 'random') {
                const pool = this.eventsData.random_pools?.[dim] || [];
                const id = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
                eventDef = id ? this.eventsData.events[id] : null;
            }

            if (!eventDef) {
                eventDef = this.eventsData.start_nodes[dim];
            }
            if (!eventDef) {
                console.error(`EventEngine: 차원 ${dim}에 대한 이벤트가 없습니다.`);
                return;
            }

            this.currentEvent = eventDef;
            this.renderEvent();
        } catch (error) {
            console.error('이벤트를 로드하는 중 오류 발생:', error);
        }
    },

    setEventById(id) {
        if (!this.eventsData) return;
        const next = this.eventsData.events[id];
        this.currentEvent = next || this.eventsData.start_nodes[GameState.run.dimension];
        this.renderEvent();
    },

    meetsRequires(req) {
        if (!req) return true;
        if (req.skillsAny?.length) {
            const ok = req.skillsAny.some(s => GameState.player.skills.includes(s));
            if (!ok) return false;
        }
        if (req.itemsAny?.length) {
            const ids = (GameState.player.items || []).map(e => (typeof e === 'string' ? e : e.id)).filter(Boolean);
            const ok = req.itemsAny.some(i => ids.includes(i));
            if (!ok) return false;
        }
        return true;
    },

    renderEvent() {
        if (!this.currentEvent) return;

        const descriptionEl = document.getElementById('event-description');
        const actionGridEl = document.getElementById('action-cards');
        if (!descriptionEl || !actionGridEl) return;

        descriptionEl.innerHTML = `
            <h2>${this.currentEvent.title}</h2>
            <p>${this.currentEvent.description}</p>
        `;

        actionGridEl.innerHTML = '';
        const options = this.currentEvent.options || [];
        const visible = options.filter(opt => !opt.blue || this.meetsRequires(opt.requires));

        visible.forEach(option => {
            const button = document.createElement('button');
            button.className = 'btn-secondary action-card' + (option.blue ? ' action-blue' : '');
            button.innerHTML = option.blue
                ? `<span class="blue-tag">Blue</span> ${option.text}`
                : option.text;
            button.onclick = () => this.handleChoice(option);
            actionGridEl.appendChild(button);
        });
    },

    handleChoice(option) {
        console.log(`선택됨: ${option.text}`);

        const eff = option.effect;
        let resultMsg = option.result || '';

        if (eff?.type === 'stat') {
            if (eff.hp !== undefined) {
                GameState.updateHp(eff.hp);
            }
            if (eff.mp !== undefined) {
                const m = GameState.player.stats;
                m.mp = Math.min(m.maxMp, Math.max(0, m.mp + eff.mp));
            }
            if (eff.gold !== undefined) {
                GameState.player.gold = (GameState.player.gold || 0) + eff.gold;
                if (eff.gold > 0) resultMsg += resultMsg ? `\n💰 골드 +${eff.gold}` : `💰 골드 +${eff.gold}`;
            }
            if (eff.atk !== undefined) {
                GameState.player.stats.atk += eff.atk;
                resultMsg += resultMsg ? `\n⚔️ ATK +${eff.atk}` : `⚔️ ATK +${eff.atk}`;
            }
            if (eff.def !== undefined) {
                GameState.player.stats.def += eff.def;
                resultMsg += resultMsg ? `\n🛡️ DEF +${eff.def}` : `🛡️ DEF +${eff.def}`;
            }
            if (eff.exp !== undefined) {
                GameState.gainExp(eff.exp);
                resultMsg += resultMsg ? `\n✨ EXP +${eff.exp}` : `✨ EXP +${eff.exp}`;
            }
            if (eff.weakBoss === true) {
                GameState.run.weakBoss = true;
                resultMsg += resultMsg ? `\n⚡ 다음 보스 약화!` : `⚡ 다음 보스 약화!`;
            }
            if (eff.item) {
                GameState.player.items.push(eff.item);
            }
            window.dispatchEvent(new CustomEvent('stateUpdate'));
        }

        // 보물 노드에서는 추가 랜덤 골드 보상
        const nodeType = GameState.run.nodes?.[GameState.run.stage - 1];
        if (nodeType === 'treasure' && eff?.type !== 'combat' && eff?.type !== 'event') {
            const bonusGold = 10 + Math.floor(Math.random() * 30);
            GameState.player.gold = (GameState.player.gold || 0) + bonusGold;
            resultMsg += `\n💰 추가 골드 +${bonusGold} 획득!`;
            window.dispatchEvent(new CustomEvent('stateUpdate'));
        }

        alert(resultMsg);

        if (eff?.type === 'event' && eff.next) {
            this.setEventById(eff.next);
            RunSave.saveActiveRun(GameState.player, GameState.run);
            return;
        }

        if (eff?.type === 'combat') {
            window.dispatchEvent(new CustomEvent('startCombat', { detail: eff }));
            RunSave.saveActiveRun(GameState.player, GameState.run);
            return;
        }

        RunSave.saveActiveRun(GameState.player, GameState.run);
        NodeEngine.moveToNext();
    }
};
