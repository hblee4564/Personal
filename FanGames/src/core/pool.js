/**
 * 오브젝트 풀.
 *
 * 매 프레임 수백 개의 적·투사체를 new로 만들면 GC가 주기적으로 튀면서
 * 프레임이 끊긴다. 한 번 만든 객체를 active 플래그로 재사용한다.
 */

export function createPool(factory) {
    /** 살아있는 것과 죽은 것이 섞여 있다. 순회할 때 active를 확인해야 한다. */
    const items = [];
    /** 재사용 가능한 슬롯 인덱스 — 매번 탐색하지 않기 위한 스택 */
    const freeSlots = [];

    return {
        items,

        /** 슬롯을 하나 확보해 init()으로 초기화한 뒤 돌려준다. */
        spawn(init) {
            let obj;
            if (freeSlots.length > 0) {
                obj = items[freeSlots.pop()];
            } else {
                obj = factory();
                obj.slot = items.length;
                items.push(obj);
            }
            obj.active = true;
            init(obj);
            return obj;
        },

        /** 슬롯을 반납한다. 이미 반납된 객체는 무시한다(이중 반납 방지). */
        release(obj) {
            if (!obj.active) return;
            obj.active = false;
            freeSlots.push(obj.slot);
        },

        /** 전부 반납한다. 할당된 객체 자체는 재사용을 위해 남긴다. */
        clear() {
            freeSlots.length = 0;
            for (const obj of items) {
                obj.active = false;
                freeSlots.push(obj.slot);
            }
        },

        get activeCount() {
            let count = 0;
            for (const obj of items) {
                if (obj.active) count++;
            }
            return count;
        }
    };
}
