/**
 * Chuntaverse Adventure - 메인 진입점
 */
import { GameState } from './state.js';
import { EventEngine } from './engine/event.js';
import { CombatEngine } from './engine/combat.js';
import { LegacyEngine } from './engine/legacy.js';
import { NodeEngine } from './engine/node.js';
import { getItemIcon, getCharacterPortrait } from './utils/icons.js';
import { RunSave } from './utils/runSave.js';
import { GameSettings } from './utils/settings.js';
import { FX } from './utils/fx.js';

const DIMENSIONS = [
    { id: 'chunyang_fortress', name: '균열 수도', desc: '차원 균열을 막아 올린 거대 방어 도시. 방어·협상형 이벤트가 많습니다.' },
    { id: 'pani_armory', name: '탄환 구역-7', desc: '탄약과 기계음이 뒤섞인 차단 구역. 사격 계열 스킬이 유리한 Blue 선택지가 있습니다.' }
];
let selectedDimensionId = 'chunyang_fortress';

// 캐릭터별 테마 색상 정의
const CHAR_THEMES = {
    chunyang: { name: '#d4af37', role: '#f1c40f' }, // 골드
    kyaang: { name: '#e74c3c', role: '#c0392b' },    // 레드
    pani: { name: '#3498db', role: '#2980b9' },     // 블루
    madaom: { name: '#9b59b6', role: '#8e44ad' },    // 퍼플
    munmomo: { name: '#1abc9c', role: '#16a085' },   // 민트
    nanamun: { name: '#a29bfe', role: '#6c5ce7' },   // 연보라
    hanaming: { name: '#ecf0f1', role: '#bdc3c7' },   // 실버/화이트
    imhaming: { name: '#e67e22', role: '#d35400' },   // 오렌지
    kimwello: { name: '#2ecc71', role: '#27ae60' },   // 그린
    dalta: { name: '#f1c40f', role: '#f39c12' },     // 옐로우
    mocab: { name: '#ff7675', role: '#d63031' },      // 핑크
    kapu: { name: '#7f8c8d', role: '#95a5a6' }       // 그레이
};

// DOM 요소 캐싱
const views = {
    start: document.getElementById('start-menu'),
    charSelect: document.getElementById('char-select'),
    event: document.getElementById('active-event'),
    shop: document.getElementById('shop-view'),
    sanctuary: document.getElementById('sanctuary-view'),
    combat: document.getElementById('combat-view'),
    statusBar: document.getElementById('status-bar'),
    inventory: document.getElementById('inventory-bar'),
    result: document.getElementById('result-view'),
    levelUp: document.getElementById('level-up-modal'),
    branch: document.getElementById('act3-branch-view'),
    legacy: document.getElementById('legacy-view'),
    settings: document.getElementById('settings-view'),
    pause: document.getElementById('pause-modal')
};

const buttons = {
    continueRun: document.getElementById('btn-continue-run'),
    start: document.getElementById('btn-start'),
    legacy: document.getElementById('btn-legacy'),
    legacyBack: document.getElementById('btn-legacy-back'),
    confirmSelect: document.getElementById('btn-select-confirm'),
    charBack: document.getElementById('btn-char-back'),
    returnMenu: document.getElementById('btn-return-menu'),
    shopExit: document.getElementById('btn-shop-exit'),
    healHp: document.getElementById('btn-heal-hp'),
    healMp: document.getElementById('btn-heal-mp'),
    settingsSave: document.getElementById('btn-settings-save'),
    settingsBack: document.getElementById('btn-settings-back'),
    pause: document.getElementById('btn-pause'),
    resume: document.getElementById('btn-resume'),
    saveQuit: document.getElementById('btn-save-quit'),
    justQuit: document.getElementById('btn-just-quit'),
    slotCancel: document.getElementById('btn-slot-cancel')
};

const slotModal = document.getElementById('slot-modal');

const charListContainer = document.getElementById('char-list-container');
let selectedCharData = null;
/** @type {Record<string, object> | null} */
let itemsCatalog = null;

function refreshContinueButton() {
    const btn = buttons.continueRun;
    const hint = document.getElementById('continue-hint');
    let show = false;
    try {
        if (typeof RunSave.hasAnySlot === 'function') {
            show = RunSave.hasAnySlot();
        } else if (typeof RunSave.hasActiveRun === 'function') {
            show = RunSave.hasActiveRun();
        }
    } catch (e) {
        console.warn('refreshContinueButton error:', e);
    }
    if (btn) {
        if (show) btn.classList.remove('hidden');
        else btn.classList.add('hidden');
    }
    if (hint) {
        if (show) hint.classList.remove('hidden');
        else hint.classList.add('hidden');
    }
}

function applySettingsToForm() {
    const s = GameSettings.load();
    const sfx = document.getElementById('set-mute-sfx');
    const bgm = document.getElementById('set-mute-bgm');
    const spd = document.getElementById('set-text-speed');
    if (sfx) sfx.checked = !!s.muteSfx;
    if (bgm) bgm.checked = !!s.muteBgm;
    if (spd) spd.value = s.textSpeed || 'normal';
}

function renderDimensionPicker() {
    const el = document.getElementById('dimension-picker');
    if (!el) return;
    el.innerHTML = '';
    DIMENSIONS.forEach(d => {
        const card = document.createElement('div');
        card.className = 'dim-card' + (selectedDimensionId === d.id ? ' selected' : '');
        card.innerHTML = `<h3>${d.name}</h3><p>${d.desc}</p>`;
        card.addEventListener('click', () => {
            selectedDimensionId = d.id;
            renderDimensionPicker();
        });
        el.appendChild(card);
    });
}

function renderLegacyScreen() {
    const totalEl = document.getElementById('legacy-points-total');
    const listEl = document.getElementById('legacy-upgrade-list');
    if (totalEl) totalEl.textContent = LegacyEngine.state.totalPoints;
    if (!listEl) return;
    listEl.innerHTML = '';
    const meta = LegacyEngine.state.meta || {};
    LegacyEngine.getUpgradeList().forEach(u => {
        const row = document.createElement('div');
        row.className = 'legacy-row';
        let lock = '';
        if (!u.canBuy) {
            if (LegacyEngine.state.totalPoints < u.cost) lock = '포인트 부족';
            else if ((meta.clears || 0) < (u.unlockClears || 0)) lock = `클리어 ${u.unlockClears}회 (현재 ${meta.clears || 0})`;
            else if (u.unlockBossKills && (meta.bossKills || 0) < u.unlockBossKills) lock = `보스 ${u.unlockBossKills}회 (현재 ${meta.bossKills || 0})`;
            else if (u.level >= u.max) lock = '최대';
            else lock = '잠금';
        }
        let effectDesc = '';
        if (u.perLevel) {
            const p = u.perLevel;
            const bits = [];
            if (p.hp) bits.push(`HP+${p.hp}/Lv`);
            if (p.atk) bits.push(`ATK+${p.atk}/Lv`);
            if (p.def) bits.push(`DEF+${p.def}/Lv`);
            if (p.spd) bits.push(`SPD+${p.spd}/Lv`);
            effectDesc = bits.join(' · ');
        } else if (u.discountPerLevel) {
            effectDesc = `상점 가격 −${Math.round(u.discountPerLevel * 100)}%/Lv`;
        } else if (u.restBonus) {
            effectDesc = '성소 체력 회복 50%→80%';
        }
        row.innerHTML = `
            <div>
                <strong>${u.label}</strong>
                <div class="meta">Lv ${u.level}/${u.max} · 비용 ${u.cost} · ${effectDesc}</div>
            </div>
            <button type="button" class="btn-primary btn-legacy-buy" data-upgrade="${u.id}" ${u.canBuy ? '' : 'disabled'}>${u.canBuy ? '구매' : lock}</button>
        `;
        listEl.appendChild(row);
    });
    listEl.querySelectorAll('.btn-legacy-buy').forEach(b => {
        b.addEventListener('click', () => {
            const id = b.getAttribute('data-upgrade');
            if (LegacyEngine.applyUpgrade(id)) {
                alert('강화를 구매했습니다.');
                renderLegacyScreen();
            }
        });
    });
}

// 초기화 함수
async function init() {
    console.log("Chuntaverse Adventure 초기화 시작...");
    
    // 메뉴 버튼 리스너를 가장 먼저 등록 (초기화 도중 에러가 나더라도 버튼은 작동하도록)
    if (buttons.pause) {
        console.log("메뉴 버튼 요소 발견, 리스너 등록 중...");
        buttons.pause.onclick = (e) => {
            console.log("메뉴 버튼 클릭됨!");
            e.preventDefault();
            if (views.pause) {
                const isHidden = views.pause.classList.contains('hidden');
                console.log("현재 메뉴 상태(hidden):", isHidden);
                views.pause.classList.toggle('hidden');
            } else {
                console.error("pause-modal 요소를 찾을 수 없습니다.");
            }
        };
    } else {
        console.error("btn-pause 요소를 찾을 수 없습니다. HTML ID를 확인하세요.");
    }

    if (buttons.resume) {
        buttons.resume.onclick = () => {
            if (views.pause) views.pause.classList.add('hidden');
        };
    }

    // ESC 키로 메뉴/슬롯 모달 닫기
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (views.pause && !views.pause.classList.contains('hidden')) {
                views.pause.classList.add('hidden');
            }
            const slotModalEl = document.getElementById('slot-modal');
            if (slotModalEl && !slotModalEl.classList.contains('hidden')) {
                slotModalEl.classList.add('hidden');
            }
        }
    });

    if (buttons.saveQuit) {
        buttons.saveQuit.onclick = () => {
            if (views.pause) views.pause.classList.add('hidden');
            openSlotModal('save');
        };
    }

    if (buttons.justQuit) {
        buttons.justQuit.onclick = () => {
            if (confirm('현재 진행 상황을 저장하지 않고 메인 메뉴로 돌아가시겠습니까?')) {
                RunSave.clearActiveRun();
                if (views.pause) views.pause.classList.add('hidden');
                refreshContinueButton();
                switchView('start');
            }
        };
    }

    if (buttons.slotCancel) {
        buttons.slotCancel.onclick = () => {
            const modal = document.getElementById('slot-modal');
            if (modal) modal.classList.add('hidden');
        };
    }

    // 시스템 초기화
    try {
        LegacyEngine.init();
        console.log("LegacyEngine 초기화 완료");
    } catch (e) {
        console.error("LegacyEngine 초기화 실패:", e);
    }
    
    // 나머지 버튼 이벤트 리스너 등록
    if (buttons.continueRun) {
        buttons.continueRun.onclick = () => openSlotModal('load');
    }
    if (buttons.charBack) {
        buttons.charBack.onclick = () => {
            selectedCharData = null;
            switchView('start');
        };
    }
    if (buttons.start) {
        buttons.start.onclick = () => {
            renderDimensionPicker();
            switchView('charSelect');
        };
    }
    if (buttons.confirmSelect) buttons.confirmSelect.onclick = startRun;
    if (buttons.returnMenu) {
        buttons.returnMenu.onclick = () => {
            refreshContinueButton();
            switchView('start');
        };
    }
    if (buttons.legacy) {
        buttons.legacy.onclick = () => {
            renderLegacyScreen();
            switchView('legacy');
        };
    }
    if (buttons.legacyBack) {
        buttons.legacyBack.onclick = () => {
            try { refreshContinueButton(); } catch (e) { console.warn(e); }
            switchView('start');
        };
    }
    if (buttons.settingsBack) {
        buttons.settingsBack.onclick = () => {
            try { refreshContinueButton(); } catch (e) { console.warn(e); }
            switchView('start');
        };
    }

    document.querySelectorAll('#act3-branch-view .branch-card').forEach(btn => {
        btn.addEventListener('click', () => {
            const branch = btn.getAttribute('data-branch');
            if (branch) NodeEngine.applyAct3Branch(branch);
        });
    });

    const btnSettingsMenu = document.getElementById('btn-settings');
    if (btnSettingsMenu) {
        btnSettingsMenu.onclick = () => {
            applySettingsToForm();
            switchView('settings');
        };
    }
    if (buttons.settingsSave) {
        buttons.settingsSave.onclick = () => {
            GameSettings.save({
                muteSfx: document.getElementById('set-mute-sfx')?.checked ?? false,
                muteBgm: document.getElementById('set-mute-bgm')?.checked ?? false,
                textSpeed: document.getElementById('set-text-speed')?.value || 'normal'
            });
            alert('설정을 저장했습니다.');
        };
    }
    // settingsBack already registered above

    if (buttons.shopExit) buttons.shopExit.onclick = () => NodeEngine.moveToNext();
    if (buttons.healHp) buttons.healHp.onclick = () => {
        const ratio = LegacyEngine.getSanctuaryHpHealRatio();
        GameState.updateHp(Math.floor(GameState.player.stats.maxHp * ratio));
        window.dispatchEvent(new CustomEvent('stateUpdate'));
        NodeEngine.moveToNext();
    };
    if (buttons.healMp) buttons.healMp.onclick = () => {
        GameState.player.stats.mp = GameState.player.stats.maxMp;
        window.dispatchEvent(new CustomEvent('stateUpdate'));
        NodeEngine.moveToNext();
    };
    
    // 전역 이벤트 리스너 등록
    window.addEventListener('stateUpdate', updateUIFromState);
    
    window.addEventListener('startCombat', async (e) => {
        console.log("전투 시작 이벤트 수신. 난이도:", e.detail.difficulty);
        switchView('combat');
        await CombatEngine.initCombat(e.detail.difficulty);
        RunSave.saveActiveRun(GameState.player, GameState.run);
    });

    window.addEventListener('act3BranchChoice', () => {
        switchView('branch');
    });

    window.addEventListener('combatEnd', (e) => {
        if (e.detail.isVictory || e.detail.isFlee) {
            if (views.levelUp.classList.contains('hidden')) {
                NodeEngine.moveToNext();
            }
        }
    });

    window.addEventListener('runEnd', (e) => {
        const { isVictory, earned } = e.detail;
        refreshContinueButton();
        FX.audio?.play(isVictory ? 'victory' : 'defeat');
        switchView('result');
        
        const titleEl = document.getElementById('result-title');
        const msgEl = document.getElementById('result-msg');
        const pointsEl = document.getElementById('earned-points');
        
        if (titleEl) titleEl.textContent = isVictory ? "탐험 성공!" : "탐험 실패";
        if (msgEl) msgEl.textContent = isVictory ? 
            "차원의 균열을 안정시키고 무사히 귀환했습니다." : 
            "깊은 상처를 입고 후퇴했습니다. 하지만 당신의 경험은 유산으로 남을 것입니다.";
        if (pointsEl) pointsEl.textContent = earned;
    });

    window.addEventListener('levelUp', (e) => {
        FX.audio?.play('levelup');
        showLevelUpModal();
    });

    window.addEventListener('enterShop', async () => {
        console.log("상점 진입");
        LegacyEngine.recordShopVisit();
        switchView('shop');
        await renderShop();
    });

    window.addEventListener('enterSanctuary', () => {
        console.log("성소 진입");
        switchView('sanctuary');
    });

    window.addEventListener('nodeEnter', () => {
        switchView('event');
    });

    // 캐릭터·아이템 정의 로드 (인벤토리에서 ID → 메타데이터 조회용)
    console.log("데이터 로드 중...");
    try {
        await Promise.all([loadCharacters(), loadItemsCatalog()]);
        console.log("데이터 로드 완료");
    } catch (e) {
        console.error("데이터 로드 중 치명적 오류:", e);
    }
    refreshContinueButton();
    console.log("Chuntaverse Adventure 초기화 완료.");
}

async function continueRun(slotId) {
    if (!RunSave.loadFromSlot(slotId, GameState.player, GameState.run)) {
        alert('저장된 런이 없습니다.');
        refreshContinueButton();
        return;
    }
    setDimensionBackground(GameState.run.dimension);
    updateUIFromState();
    await NodeEngine.processCurrentNode();
    RunSave.saveActiveRun(GameState.player, GameState.run);
}

// ===== 슬롯 모달 =====

const DIM_DISPLAY = {
    chunyang_fortress: '균열 수도',
    pani_armory: '탄환 구역-7'
};

function formatSavedAt(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    const date = d.toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' });
    const time = d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    return `${date} ${time}`;
}

function openSlotModal(mode) {
    const modal = document.getElementById('slot-modal');
    if (!modal) { console.error('slot-modal element not found'); return; }
    const titleEl = document.getElementById('slot-modal-title');
    const subtitleEl = document.getElementById('slot-modal-subtitle');
    const listEl = document.getElementById('slot-list');
    if (!listEl) { console.error('slot-list element not found'); return; }

    if (titleEl) titleEl.textContent = mode === 'save' ? '저장 슬롯 선택' : '이어하기 - 슬롯 선택';
    if (subtitleEl) subtitleEl.textContent = mode === 'save'
        ? '저장할 슬롯을 선택하세요. 기존 데이터는 덮어씁니다.'
        : '불러올 슬롯을 선택하세요.';

    listEl.innerHTML = '';
    ['A', 'B', 'C'].forEach(slotId => {
        const info = RunSave.getSlotInfo(slotId);
        const card = document.createElement('div');
        card.className = 'slot-card' + (info ? ' slot-card--filled' : ' slot-card--empty');

        let infoHtml = '';
        if (info) {
            const dimName = DIM_DISPLAY[info.dimension] || info.dimension || '-';
            const savedTime = formatSavedAt(info.savedAt);
            infoHtml = `
                <div class="slot-char-name">${info.charName}</div>
                <div class="slot-detail">LV ${info.level} · ${dimName}</div>
                <div class="slot-detail">스테이지 ${info.stage} / ${info.maxStage}</div>
                <div class="slot-time">${savedTime}</div>
            `;
        } else {
            infoHtml = `<div class="slot-empty-label">비어있음</div>`;
        }

        const actionLabel = mode === 'save' ? '이 슬롯에 저장' : '불러오기';
        const disabled = (mode === 'load' && !info) ? 'disabled' : '';

        card.innerHTML = `
            <div class="slot-header">슬롯 ${slotId}</div>
            <div class="slot-info-body">${infoHtml}</div>
            <button class="btn-primary slot-action-btn" ${disabled}>${actionLabel}</button>
        `;

        card.querySelector('.slot-action-btn').onclick = () => {
            if (mode === 'save') {
                RunSave.saveToSlot(slotId, GameState.player, GameState.run);
                RunSave.clearActiveRun();
                modal.classList.add('hidden');
                refreshContinueButton();
                switchView('start');
            } else {
                modal.classList.add('hidden');
                continueRun(slotId);
            }
        };

        listEl.appendChild(card);
    });

    modal.classList.remove('hidden');
}

// 화면 전환 함수
/**
 * 현재 차원에 맞는 배경 클래스를 game-container에 적용합니다.
 */
function setDimensionBackground(dimensionId) {
    const container = document.getElementById('game-container');
    if (!container) return;
    container.classList.remove('dim-chunyang_fortress', 'dim-pani_armory');
    if (dimensionId) {
        container.classList.add(`dim-${dimensionId}`);
    }
}

function switchView(viewName) {
    if (!views[viewName]) {
        console.error(`화면을 찾을 수 없습니다: ${viewName}`);
        return;
    }
    console.log(`화면 전환: ${viewName}`);
    Object.values(views).forEach(v => v ? v.classList.add('hidden') : null);
    views[viewName].classList.remove('hidden');
    views[viewName].classList.add('active');
    
    if (viewName === 'event' || viewName === 'combat' || viewName === 'levelUp' || viewName === 'shop' || viewName === 'sanctuary' || viewName === 'branch') {
        if (views.statusBar) views.statusBar.classList.remove('hidden');
        if (views.inventory) views.inventory.classList.remove('hidden');
    } else {
        if (views.statusBar) views.statusBar.classList.add('hidden');
        if (views.inventory) views.inventory.classList.add('hidden');
    }
}

// 캐릭터 데이터 로드
async function loadCharacters() {
    try {
        const response = await fetch(`data/characters.json?v=${Date.now()}`);
        const characters = await response.json();
        renderCharList(characters);
    } catch (error) {
        console.error("캐릭터 데이터를 불러오는 중 오류 발생:", error);
    }
}

async function loadItemsCatalog() {
    try {
        const response = await fetch('data/items.json');
        itemsCatalog = await response.json();
    } catch (error) {
        console.error("아이템 카탈로그를 불러오는 중 오류 발생:", error);
        itemsCatalog = null;
    }
}

function resolveInventoryEntry(entry) {
    if (entry && typeof entry === 'object') return entry;
    const id = typeof entry === 'string' ? entry : String(entry);
    if (itemsCatalog && itemsCatalog[id]) return itemsCatalog[id];
    return { name: id, type: 'default', description: '정보 없음' };
}

// 캐릭터 선택 목록 렌더링
function renderCharList(characters) {
    if (!charListContainer) return;
    charListContainer.innerHTML = '';
    
    Object.values(characters).forEach(char => {
        const theme = CHAR_THEMES[char.id] || { name: '#fff', role: '#ccc' };
        const card = document.createElement('div');
        card.className = 'char-card';
        card.innerHTML = `
            <h3 style="color: ${theme.name}">${char.name}</h3>
            <p class="role" style="color: ${theme.role}; font-weight: bold;">[${char.role}]</p>
            <p class="desc">${char.description}</p>
            <div class="stats-preview">
                HP: ${char.baseStats.hp} | ATK: ${char.baseStats.atk}
            </div>
        `;
        
        card.addEventListener('click', () => {
            document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedCharData = char;
            const confirmBtn = document.getElementById('btn-select-confirm');
            if (confirmBtn) {
                confirmBtn.classList.remove('hidden');
                confirmBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });
        
        charListContainer.appendChild(card);
    });
}

// 런 시작 처리
async function startRun() {
    if (!selectedCharData) return;

    RunSave.clearActiveRun();
    console.log("런 시작 프로세스 진입. 캐릭터:", selectedCharData.name, "차원:", selectedDimensionId);
    GameState.initPlayer(selectedCharData, { dimension: selectedDimensionId });
    NodeEngine.generateMap();
    setDimensionBackground(selectedDimensionId);

    updateUIFromState();
    await NodeEngine.processCurrentNode();
    RunSave.saveActiveRun(GameState.player, GameState.run);
}

// 전역 상태를 UI에 반영
function updateUIFromState() {
    const player = GameState.player;
    const nameEl = document.getElementById('char-name');
    const levelEl = document.getElementById('player-level');
    const hpBar = document.getElementById('hp-bar');
    const hpText = document.getElementById('hp-text');
    const mpBar = document.getElementById('mp-bar');
    const mpText = document.getElementById('mp-text');
    const expBar = document.getElementById('exp-bar');
    const expText = document.getElementById('exp-text');
    const stageText = document.getElementById('stage-text');
    const atkEl = document.getElementById('stat-atk');
    const defEl = document.getElementById('stat-def');

    if (nameEl) {
        nameEl.textContent = player.name;
        const theme = CHAR_THEMES[player.id];
        if (theme) nameEl.style.color = theme.name;
    }
    if (levelEl) levelEl.textContent = `LV ${player.level}`;
    
    if (hpBar) {
        const hpPercent = (player.stats.hp / player.stats.maxHp) * 100;
        hpBar.style.width = `${hpPercent}%`;
    }
    if (hpText) hpText.textContent = `${player.stats.hp} / ${player.stats.maxHp}${player.stats.shield > 0 ? ` (+${player.stats.shield})` : ''}`;
    
    if (mpBar) {
        const mpPercent = (player.stats.mp / player.stats.maxMp) * 100;
        mpBar.style.width = `${mpPercent}%`;
    }
    if (mpText) mpText.textContent = `${player.stats.mp} / ${player.stats.maxMp}`;

    if (expBar) {
        const expPercent = (player.exp / player.nextLevelExp) * 100;
        expBar.style.width = `${expPercent}%`;
    }
    if (expText) expText.textContent = `EXP ${player.exp} / ${player.nextLevelExp}`;
    
    if (stageText) stageText.textContent = `STAGE ${GameState.run.stage} / ${GameState.run.maxStage}`;
    
    // 스탯 표시 (ATK, DEF)
    if (atkEl) atkEl.textContent = `⚔️ ATK: ${player.stats.atk}`;
    if (defEl) defEl.textContent = `🛡️ DEF: ${player.stats.def}`;
    const goldEl = document.getElementById('stat-gold');
    if (goldEl) goldEl.textContent = `💰 ${player.gold ?? 0}`;
    
    // 노드 맵 업데이트
    updateNodeMap();
    
    // 인벤토리 업데이트
    renderInventory();
}

// 노드 맵 시각화
function updateNodeMap() {
    const nodeMapContainer = document.querySelector('.node-map');
    if (!nodeMapContainer) return;
    
    nodeMapContainer.innerHTML = '';
    const nodes = GameState.run.nodes;
    const currentStage = GameState.run.stage;
    
    nodes.forEach((nodeType, index) => {
        const icon = document.createElement('div');
        icon.className = 'node-icon';
        icon.title = `스테이지 ${index + 1}`;
        
        // 노드 타입별 클래스 추가
        icon.classList.add(nodeType);
        
        // 현재 스테이지 표시
        if (index + 1 === currentStage) {
            icon.classList.add('active');
        }
        
        // 완료된 스테이지 표시
        if (index + 1 < currentStage) {
            icon.classList.add('completed');
        }
        
        // 노드 타입별 아이콘
        const typeMap = { 
            'combat': '⚔', 
            'boss': '👑', 
            'event': '✦',
            'treasure': '💎',
            'shop': '🏪', 
            'rest': '🏛' 
        };
        icon.textContent = typeMap[nodeType] || '?';
        
        nodeMapContainer.appendChild(icon);
    });
}

async function showLevelUpModal() {
    switchView('levelUp');
    const optionsContainer = document.getElementById('level-up-options');
    if (!optionsContainer) return;
    optionsContainer.innerHTML = '로딩 중...';

    try {
        const responseSkills = await fetch(`data/skills.json?v=${Date.now()}`);
        const allSkills = await responseSkills.json();

        const responseChars = await fetch(`data/characters.json?v=${Date.now()}`);
        const allChars = await responseChars.json();
        
        const currentChar = allChars[GameState.player.id];
        if (!currentChar) {
            optionsContainer.innerHTML = '<p>캐릭터 데이터를 찾을 수 없습니다.</p>';
            return;
        }
        
        // 캐릭터가 배울 수 있는 스킬 풀 (기본 스킬 + 특정 스킬)
        const characterSkillPool = currentChar.skills;
        
        // 아직 배우지 않은 스킬만 필터링
        const availableSkills = characterSkillPool
            .map(skillId => allSkills[skillId])
            .filter(skill => skill && !GameState.player.skills.includes(skill.id));
        
        if (availableSkills.length === 0) {
            optionsContainer.innerHTML = '<p>더 이상 배울 수 있는 스킬이 없습니다.</p>';
            GameState.run.pendingSkillPicks = 0;
            setTimeout(() => { NodeEngine.moveToNext(); }, 2000);
            return;
        }
        
        // 희귀도 한글 레이블 매핑 (노말→에픽→유니크→레전드리)
        const RARITY_LABEL = {
            basic:     '노말',
            common:    '에픽',
            rare:      '유니크',
            legendary: '레전드리'
        };

        // 3개 선택 (4개 이상이면 랜덤, 3개 이하면 모두 표시)
        const shuffled = availableSkills.sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 3);

        optionsContainer.innerHTML = '';
        selected.forEach(skill => {
            const card = document.createElement('div');
            card.className = `char-card skill-choice rarity-${skill.category || 'basic'}`;
            card.style.cursor = 'pointer';
            const rarityLabel = RARITY_LABEL[skill.category] || '노말';
            card.innerHTML = `
                <h3>${skill.name} <span class="rarity-tag">${rarityLabel}</span></h3>
                <p class="desc">${skill.description}</p>
            `;
            card.onclick = () => {
                if (!GameState.player.skills.includes(skill.id)) {
                    GameState.player.skills.push(skill.id);
                }
                // 획득한 스킬 이름 알림
                const notifEl = document.createElement('div');
                notifEl.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.85);color:#fff;padding:16px 28px;border-radius:8px;font-size:1.1rem;font-weight:bold;z-index:3000;border:2px solid #2ecc71;pointer-events:none;';
                notifEl.innerHTML = `✅ <span style="color:#88f7b0">${skill.name}</span> 획득!`;
                document.body.appendChild(notifEl);
                setTimeout(() => notifEl.remove(), 1500);

                window.dispatchEvent(new CustomEvent('stateUpdate'));
                RunSave.saveActiveRun(GameState.player, GameState.run);
                GameState.run.pendingSkillPicks = Math.max(0, (GameState.run.pendingSkillPicks || 1) - 1);
                setTimeout(() => {
                    if (GameState.run.pendingSkillPicks > 0) {
                        showLevelUpModal();
                    } else {
                        NodeEngine.moveToNext();
                    }
                }, 800);
            };
            optionsContainer.appendChild(card);
        });

    } catch (e) {
        console.error("스킬 로드 실패:", e);
        optionsContainer.innerHTML = '<p style="color: red;">스킬 로드 중 오류 발생</p>';
    }
}

// 상점 렌더링
async function renderShop() {
    const itemsContainer = document.getElementById('shop-items');
    const goldDisplay = document.getElementById('shop-gold');

    if (!itemsContainer) return;

    try {
        const response = await fetch('data/items.json');
        const allItems = await response.json();

        if (goldDisplay) goldDisplay.textContent = GameState.player.gold ?? 0;

        itemsContainer.innerHTML = '';
        const priceMul = LegacyEngine.getShopPriceMultiplier();
        Object.values(allItems).filter(item => typeof item.price === 'number' && item.price > 0).forEach(item => {
            const price = Math.max(1, Math.ceil(item.price * priceMul));
            const canAfford = (GameState.player.gold ?? 0) >= price;
            const card = document.createElement('div');
            card.className = 'shop-item' + (canAfford ? '' : ' shop-item--unaffordable');
            card.style.cursor = canAfford ? 'pointer' : 'not-allowed';
            card.innerHTML = `
                <h4>${item.name}</h4>
                <p class="item-desc">${item.description}</p>
                <div class="item-price">💰 ${price}${price < item.price ? ` <small style="opacity:0.6">(${item.price})</small>` : ''}</div>
            `;
            card.onclick = () => {
                if ((GameState.player.gold ?? 0) >= price) {
                    GameState.player.gold -= price;
                    GameState.player.items.push(item.id);

                    if (item.effect.type === 'heal_hp') {
                        GameState.updateHp(item.effect.amount);
                    } else if (item.effect.type === 'heal_mp') {
                        GameState.player.stats.mp = Math.min(GameState.player.stats.maxMp, GameState.player.stats.mp + item.effect.amount);
                    } else if (item.effect.type === 'stat_boost') {
                        GameState.player.stats[item.effect.stat] += item.effect.amount;
                    }

                    window.dispatchEvent(new CustomEvent('stateUpdate'));
                    alert(`${item.name}을(를) 구매했습니다!`);
                    renderShop();
                } else {
                    alert('골드가 부족합니다!');
                }
            };
            itemsContainer.appendChild(card);
        });

    } catch (e) {
        console.error("아이템 로드 실패:", e);
        itemsContainer.innerHTML = '<p style="color: red;">아이템 로드 중 오류 발생</p>';
    }
}

/**
 * 인벤토리 렌더링 함수
 * 플레이어의 아이템 목록을 아이콘 기반 슬롯으로 표시
 */
function renderInventory() {
    const slotsContainer = document.getElementById('item-slots');
    if (!slotsContainer) return;
    
    const rawItems = GameState.player.items || [];
    const maxSlots = 6;
    
    slotsContainer.innerHTML = '';
    
    // 아이템이 있는 슬롯 (저장값은 주로 ID 문자열 → 카탈로그로 해석)
    rawItems.forEach((entry, index) => {
        if (index >= maxSlots) return;

        const item = resolveInventoryEntry(entry);
        
        const slot = document.createElement('div');
        slot.className = 'slot filled';
        slot.title = `${item.name || '아이템'}`;
        
        const itemIcon = getItemIcon(item.type || 'default');
        const effectLine = item.description
            || (item.effect && typeof item.effect === 'object'
                ? (item.effect.type || '효과 없음')
                : (item.effect || '효과 없음'));
        
        slot.innerHTML = `
            <div class="slot-icon">${itemIcon.emoji}</div>
            <div class="item-tooltip">
                <span class="item-name">${item.name || '아이템'}</span>
                <span class="item-effect">${effectLine}</span>
            </div>
        `;
        
        if (item.count && item.count > 1) {
            const badge = document.createElement('div');
            badge.className = 'item-count-badge';
            badge.textContent = item.count;
            slot.appendChild(badge);
        }
        
        slotsContainer.appendChild(slot);
    });
    
    // 빈 슬롯
    for (let i = rawItems.length; i < maxSlots; i++) {
        const emptySlot = document.createElement('div');
        emptySlot.className = 'slot empty';
        emptySlot.title = '빈 슬롯';
        slotsContainer.appendChild(emptySlot);
    }
}

// 페이지 로드 시 실행
window.addEventListener('DOMContentLoaded', init);
