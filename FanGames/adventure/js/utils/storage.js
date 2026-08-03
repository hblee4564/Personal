/**
 * 로컬 스토리지 관리 유틸리티
 */

const SAVE_KEY = "CHUNTAVERSE_ADVENTURE_SAVE";

export const StorageUtils = {
    save(data) {
        try {
            const jsonData = JSON.stringify(data);
            localStorage.setItem(SAVE_KEY, jsonData);
            return true;
        } catch (error) {
            console.error("데이터 저장 중 오류 발생:", error);
            return false;
        }
    },

    load() {
        try {
            const data = localStorage.getItem(SAVE_KEY);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error("데이터 로드 중 오류 발생:", error);
            return null;
        }
    },

    clear() {
        localStorage.removeItem(SAVE_KEY);
    }
};
