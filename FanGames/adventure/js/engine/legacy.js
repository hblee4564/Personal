/**
 * 유산(Legacy) 시스템 — 메타 통계, 다중 업그레이드, 상점 할인 등
 */
import { StorageUtils } from '../utils/storage.js';

const UPGRADE_DEFS = {
    hp_boost: { label: '건강한 육체', max: 5, cost: 100, perLevel: { hp: 10 }, unlockClears: 0 },
    atk_boost: { label: '강력한 팔', max: 5, cost: 100, perLevel: { atk: 5 }, unlockClears: 3 },
    def_boost: { label: '철갑 피부', max: 5, cost: 100, perLevel: { def: 3 }, unlockClears: 5 },
    spd_boost: { label: '빠른 발', max: 3, cost: 100, perLevel: { spd: 5 }, unlockClears: 1 },
    shop_luck: { label: '행운의 동전', max: 3, cost: 100, discountPerLevel: 0.05, unlockClears: 1 },
    rest_mastery: { label: '생명의 연금술', max: 1, cost: 200, restBonus: 0.3, unlockBossKills: 5 }
};

function defaultUpgrades() {
    const u = {};
    Object.keys(UPGRADE_DEFS).forEach(k => { u[k] = 0; });
    return u;
}

function defaultMeta() {
    return { clears: 0, bossKills: 0, shopVisits: 0, skillUses: 0 };
}

export const LegacyEngine = {
    state: {
        totalPoints: 0,
        upgrades: defaultUpgrades(),
        meta: defaultMeta()
    },

    init() {
        const savedData = StorageUtils.load();
        if (savedData?.legacy) {
            this.state = {
                totalPoints: savedData.legacy.totalPoints ?? 0,
                upgrades: { ...defaultUpgrades(), ...savedData.legacy.upgrades },
                meta: { ...defaultMeta(), ...savedData.legacy.meta }
            };
        }
    },

    calculatePoints(isVictory, stage, bonus = 0) {
        let points = isVictory ? 150 : 50;
        points += (stage - 1) * 10;
        points += bonus;

        this.state.totalPoints += points;
        this.save();
        return points;
    },

    recordRunEnd(isVictory) {
        if (isVictory) {
            this.state.meta.clears = (this.state.meta.clears || 0) + 1;
        }
        this.save();
    },

    recordBossKill() {
        this.state.meta.bossKills = (this.state.meta.bossKills || 0) + 1;
        this.save();
    },

    recordShopVisit() {
        this.state.meta.shopVisits = (this.state.meta.shopVisits || 0) + 1;
        this.save();
    },

    recordSkillUse() {
        this.state.meta.skillUses = (this.state.meta.skillUses || 0) + 1;
        this.save();
    },

    canBuyUpgrade(type) {
        const def = UPGRADE_DEFS[type];
        if (!def) return false;
        const lv = this.state.upgrades[type] || 0;
        if (lv >= def.max) return false;
        if ((this.state.meta.clears || 0) < (def.unlockClears || 0)) return false;
        if (def.unlockBossKills && (this.state.meta.bossKills || 0) < def.unlockBossKills) return false;
        if (this.state.totalPoints < def.cost) return false;
        return true;
    },

    applyUpgrade(type) {
        if (!this.canBuyUpgrade(type)) return false;
        const def = UPGRADE_DEFS[type];
        this.state.totalPoints -= def.cost;
        this.state.upgrades[type] = (this.state.upgrades[type] || 0) + 1;
        this.save();
        return true;
    },

    getBonusStats() {
        const u = this.state.upgrades;
        let hp = (u.hp_boost || 0) * 10;
        let atk = (u.atk_boost || 0) * 5;
        let def = (u.def_boost || 0) * 3;
        let spd = (u.spd_boost || 0) * 5;
        return { hp, atk, def, spd };
    },

    /** 성소 HP 회복 배율 (기본 0.5 → 업그레이드 시 +30%p) */
    getSanctuaryHpHealRatio() {
        const lv = this.state.upgrades.rest_mastery || 0;
        return lv > 0 ? 0.8 : 0.5;
    },

    /** 1.0 = 할인 없음 */
    getShopPriceMultiplier() {
        const lv = this.state.upgrades.shop_luck || 0;
        const per = UPGRADE_DEFS.shop_luck.discountPerLevel || 0.05;
        return Math.max(0.7, 1 - lv * per);
    },

    getUpgradeList() {
        return Object.entries(UPGRADE_DEFS).map(([id, def]) => ({
            id,
            ...def,
            level: this.state.upgrades[id] || 0,
            canBuy: this.canBuyUpgrade(id)
        }));
    },

    save() {
        const currentSave = StorageUtils.load() || {};
        currentSave.legacy = this.state;
        StorageUtils.save(currentSave);
    }
};
