/**
 * 런 저장 시스템
 * - activeRun: 인게임 자동저장 (체크포인트)
 * - saveSlots (A/B/C): 명시적 저장 슬롯
 */
import { StorageUtils } from './storage.js';

const SLOT_IDS = ['A', 'B', 'C'];

export const RunSave = {

    // ===== 인게임 자동저장 =====

    saveActiveRun(player, run) {
        if (!run?.active) return;
        const data = StorageUtils.load() || {};
        data.activeRun = {
            player: JSON.parse(JSON.stringify(player)),
            run: JSON.parse(JSON.stringify(run)),
            version: 1
        };
        StorageUtils.save(data);
    },

    clearActiveRun() {
        const data = StorageUtils.load() || {};
        delete data.activeRun;
        StorageUtils.save(data);
    },

    // ===== 슬롯 저장 시스템 (A / B / C) =====

    saveToSlot(slotId, player, run) {
        if (!SLOT_IDS.includes(slotId)) return false;
        const data = StorageUtils.load() || {};
        if (!data.saveSlots) data.saveSlots = {};
        data.saveSlots[slotId] = {
            player: JSON.parse(JSON.stringify(player)),
            run: JSON.parse(JSON.stringify(run)),
            savedAt: new Date().toISOString(),
            info: {
                charName: player.name,
                charId: player.id,
                level: player.level,
                stage: run.stage,
                maxStage: run.maxStage,
                dimension: run.dimension
            }
        };
        StorageUtils.save(data);
        return true;
    },

    loadFromSlot(slotId, playerRef, runRef) {
        const data = StorageUtils.load();
        const slot = data?.saveSlots?.[slotId];
        if (!slot?.player || !slot?.run) return false;
        Object.assign(playerRef, slot.player);
        Object.assign(runRef, slot.run);
        return true;
    },

    getSlotInfo(slotId) {
        const data = StorageUtils.load();
        const slot = data?.saveSlots?.[slotId];
        if (!slot?.info) return null;
        return { ...slot.info, savedAt: slot.savedAt };
    },

    hasAnySlot() {
        const data = StorageUtils.load();
        if (!data?.saveSlots) return false;
        return SLOT_IDS.some(s => !!data.saveSlots[s]?.info);
    }
};
