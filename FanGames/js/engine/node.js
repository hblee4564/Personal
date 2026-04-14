/**
 * 노드 진행 시스템 엔진
 * 1~15 스테이지의 구성을 생성하고 관리합니다.
 */
import { GameState } from '../state.js';
import { RunSave } from '../utils/runSave.js';

export const NodeEngine = {
    // 노드 타입 정의
    TYPES: {
        COMBAT: 'combat',
        EVENT: 'event',
        SHOP: 'shop',
        REST: 'rest',
        TREASURE: 'treasure',
        BOSS: 'boss'
    },

    /**
     * 새로운 런 시작 시 15개의 노드를 생성합니다.
     */
    generateMap() {
        const nodes = [];
        
        // 1막 (1-5): 전투 위주, 휴식/상점 1개씩
        const act1 = [
            this.TYPES.COMBAT, this.TYPES.COMBAT, this.TYPES.COMBAT, 
            this.TYPES.REST, this.TYPES.SHOP
        ].sort(() => Math.random() - 0.5);
        
        // 2막 (6-12): 전투, 이벤트, 보물, 상점 혼합
        const act2 = [
            this.TYPES.COMBAT, this.TYPES.COMBAT, this.TYPES.COMBAT,
            this.TYPES.EVENT, this.TYPES.EVENT, this.TYPES.TREASURE, this.TYPES.SHOP
        ].sort(() => Math.random() - 0.5);
        
        // 3막 (13-15): 휴식, 이벤트, 보스
        const act3 = [this.TYPES.REST, this.TYPES.EVENT, this.TYPES.BOSS];
        
        nodes.push(...act1, ...act2, ...act3);
        GameState.run.nodes = nodes;
        GameState.run.act3Branch = null;
        GameState.run.weakBoss = false;
        console.log("NodeEngine: 노드 맵 생성 완료:", nodes);
    },

    /** 3막 분기 확정 후 13~15 노드 적용 및 스테이지 13에서 재개 */
    applyAct3Branch(choice) {
        const paths = {
            standard: ['rest', 'event', 'boss'],
            hidden: ['combat', 'event', 'boss'],
            risk: ['combat', 'combat', 'boss']
        };
        const seq = paths[choice] || paths.standard;
        GameState.run.act3Branch = choice;
        GameState.run.weakBoss = choice === 'hidden';
        GameState.run.nodes[12] = seq[0];
        GameState.run.nodes[13] = seq[1];
        GameState.run.nodes[14] = seq[2];
        GameState.run.stage = 13;
        RunSave.saveActiveRun(GameState.player, GameState.run);
        this.processCurrentNode();
    },

    /**
     * 현재 노드의 타입을 반환하고 관련 엔진을 트리거합니다.
     */
    async processCurrentNode() {
        const currentType = GameState.run.nodes[GameState.run.stage - 1];
        console.log(`NodeEngine: 현재 스테이지 (${GameState.run.stage}/15): ${currentType}`, GameState.run.nodes);
        
        // 보스 여부 업데이트
        GameState.run.isBoss = (currentType === this.TYPES.BOSS);

        switch (currentType) {
            case this.TYPES.COMBAT:
            case this.TYPES.BOSS:
                // 전투 엔진 트리거
                console.log("NodeEngine: 전투 노드 처리 중...");
                window.dispatchEvent(new CustomEvent('startCombat', {
                    detail: { difficulty: 1 + (GameState.run.stage * 0.03) }
                }));
                break;
            case this.TYPES.EVENT:
            case this.TYPES.TREASURE:
                // 이벤트 엔진 트리거 (상세 뷰 전환은 EventEngine 내부에서 처리하도록 위임 가능하나, 일단 일관성을 위해)
                const { EventEngine } = await import('./event.js');
                // main.js의 switchView('event')를 여기서 호출하거나 EventEngine 내부에서 호출하도록 함
                console.log("NodeEngine: 이벤트 노드 처리 중...");
                window.dispatchEvent(new CustomEvent('nodeEnter', { detail: { type: 'event' } }));
                EventEngine.loadEvent(currentType === this.TYPES.TREASURE ? 'treasure' : 'random');
                break;
            case this.TYPES.SHOP:
                console.log("NodeEngine: 상점 노드 처리 중...");
                window.dispatchEvent(new CustomEvent('enterShop'));
                break;
            case this.TYPES.REST:
                console.log("NodeEngine: 성소 노드 처리 중...");
                window.dispatchEvent(new CustomEvent('enterSanctuary'));
                break;
            default:
                console.error(`NodeEngine: 알 수 없는 노드 타입: ${currentType}`);
        }
    },

    moveToNext() {
        // 스테이지 이동 시 야생 본능 중첩 초기화
        if (GameState.player && GameState.player.stats) {
            GameState.player.stats.wildInstinctStacks = 0;
        }

        if (GameState.run.stage === 12 && !GameState.run.act3Branch) {
            window.dispatchEvent(new CustomEvent('act3BranchChoice'));
            return;
        }
        if (GameState.run.stage < GameState.run.maxStage) {
            GameState.run.stage++;
            console.log(`NodeEngine: 다음 스테이지로 이동 (${GameState.run.stage}/15)`);
            window.dispatchEvent(new CustomEvent('stateUpdate'));
            RunSave.saveActiveRun(GameState.player, GameState.run);
            this.processCurrentNode();
        } else {
            GameState.endRun(true);
        }
    }
};
