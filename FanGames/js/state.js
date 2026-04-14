/**
 * 게임 상태 관리 모듈 (Single Source of Truth)
 */
import { LegacyEngine } from './engine/legacy.js';
import { RunSave } from './utils/runSave.js';

export const GameState = {
    // 플레이어 데이터
    player: {
        id: null,
        name: "",
        level: 1,
        exp: 0,
        nextLevelExp: 100,
        stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, atk: 0, def: 0, spd: 0, shield: 0 },
        items: [],
        skills: [],
        gold: 0
    },

    // 런 진행 데이터
    run: {
        active: false,
        stage: 1,
        maxStage: 15,
        dimension: "chunyang_fortress",
        nodes: [],
        act3Branch: null,
        weakBoss: false,
        /** 레벨업당 스킬 선택 1회 — 한 번에 여러 레벨이 오르면 카운트만큼 연속 모달 */
        pendingSkillPicks: 0
    },

    // 상태 업데이트 메서드
    /**
     * @param {object} characterData
     * @param {{ dimension?: string }} [opts]
     */
    initPlayer(characterData, opts = {}) {
        const bonus = LegacyEngine.getBonusStats();

        if (opts.dimension) {
            this.run.dimension = opts.dimension;
        }
        this.run.act3Branch = null;
        this.run.weakBoss = false;
        this.run.pendingSkillPicks = 0;

        this.player.id = characterData.id;
        this.player.name = characterData.name;
        this.player.level = 1;
        this.player.exp = 0;
        this.player.nextLevelExp = 100;
        this.player.stats = {
            hp: characterData.baseStats.hp + bonus.hp,
            maxHp: characterData.baseStats.hp + bonus.hp,
            mp: characterData.baseStats.mp,
            maxMp: characterData.baseStats.mp,
            atk: characterData.baseStats.atk + bonus.atk,
            def: characterData.baseStats.def + bonus.def,
            spd: characterData.baseStats.spd + (bonus.spd || 0),
            shield: 0,
            stackingAtk: 0,
            rollingGauge: 0,
            wildInstinctStacks: 0
        };
        // 모든 캐릭터는 '고유 기본 공격', '첫 번째 스킬(일반)', '도망치기'를 기본으로 보유
        this.player.skills = [characterData.basicSkill, characterData.skills[0], "flee"];
        this.player.items = [];
        this.player.gold = 0;
        this.run.active = true;
        this.run.stage = 1;
        this.run.isBoss = false;
    },

    updateHp(amount) {
        // 쉴드가 있다면 쉴드 먼저 소모
        if (amount < 0 && this.player.stats.shield > 0) {
            const damage = Math.abs(amount);
            if (this.player.stats.shield >= damage) {
                this.player.stats.shield -= damage;
                return; // 체력 감소 없음
            } else {
                const remainingDamage = damage - this.player.stats.shield;
                this.player.stats.shield = 0;
                amount = -remainingDamage;
            }
        }

        this.player.stats.hp = Math.min(this.player.stats.maxHp, Math.max(0, this.player.stats.hp + amount));
        if (this.player.stats.hp <= 0) {
            this.endRun(false);
        }
    },

    addShield(amount) {
        this.player.stats.shield += amount;
    },

    gainExp(amount) {
        this.player.exp += amount;
        let gained = 0;
        while (this.player.exp >= this.player.nextLevelExp) {
            this.applyLevelUpStats();
            gained++;
        }
        if (gained > 0) {
            this.run.pendingSkillPicks = (this.run.pendingSkillPicks || 0) + gained;
            window.dispatchEvent(new CustomEvent('levelUp', { detail: { level: this.player.level } }));
        }
    },

    /** 스탯·경험치 임계만 처리 (스킬 선택은 pendingSkillPicks로 별도) */
    applyLevelUpStats() {
        this.player.level++;
        this.player.exp -= this.player.nextLevelExp;
        this.player.nextLevelExp = Math.floor(this.player.nextLevelExp * 1.5);
        this.player.stats.maxHp += 35;
        this.player.stats.hp = Math.min(this.player.stats.hp + 35, this.player.stats.maxHp);
        this.player.stats.maxMp = (this.player.stats.maxMp || 100) + 15;
        this.player.stats.mp = Math.min(this.player.stats.mp + 15, this.player.stats.maxMp);
        this.player.stats.atk += 7;
        this.player.stats.def += 3;
        console.log(`레벨업! 현재 레벨: ${this.player.level}`);
    },

    endRun(isVictory) {
        this.run.active = false;
        RunSave.clearActiveRun();
        LegacyEngine.recordRunEnd(isVictory);
        const earned = LegacyEngine.calculatePoints(isVictory, this.run.stage);
        window.dispatchEvent(new CustomEvent('runEnd', { detail: { isVictory, earned } }));
    }
};
