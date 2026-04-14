import { GameState } from '../state.js';
import { LegacyEngine } from './legacy.js';
import { FX } from '../utils/fx.js';
import { GameSettings } from '../utils/settings.js';
import { getEnemyIcon, getCharacterPortrait } from '../utils/icons.js';

const SUPPORTED_COMBAT_EFFECT_TYPES = new Set([
    'flee',
    'damage',
    'shield',
    'taunt',
    'heal',
    'heal_all',
    'lifesteal',
    'hp_drain',
    'damage_with_stack',
    'dot',
    'damage_per_stack',
    'gain_stack',
    // 상태이상 시스템 (신규)
    'burn',
    'freeze',
    'vulnerable',
    'strengthen'
]);

export const CombatEngine = {
    enemy: null,
    turn: 'player', // 'player' | 'enemy'
    allSkills: {},

    /**
     * 전투 초기화
     */
    async initCombat(difficulty) {
        console.log(`CombatEngine: 전투 초기화 시작 (난이도: ${difficulty})`);

        const logEl = document.getElementById('combat-log');
        if (logEl) logEl.innerHTML = '';

        // 플레이어 상태이상 초기화
        GameState.player.stats.statusEffects = [];

        // 스킬 데이터 로드 (매 전투마다 새로 불러와 캐시 문제 방지)
        try {
            const response = await fetch(`data/skills.json?v=${Date.now()}`);
            this.allSkills = await response.json();
            console.log("CombatEngine: 스킬 데이터 로드 완료", Object.keys(this.allSkills).length, "개 스킬");
        } catch (error) {
            console.error("CombatEngine: 스킬 데이터 로드 실패", error);
            return;
        }

        this.enemy = this.createEnemy(difficulty);
        const playerSpd = GameState.player.stats.spd || 30;
        const enemySpd = this.enemy.spd;
        this.turn = playerSpd >= enemySpd ? 'player' : 'enemy';

        this.appendCombatLog(`전투 시작! ${this.enemy.name}`, 'system');

        // 보스 등장 효과음
        if (GameState.run.isBoss) {
            FX.audio?.play('boss_enter');
            this.appendCombatLog(`⚠️ 강력한 존재의 기운이 느껴집니다...`, 'system');
        }

        this.renderCombat();
        if (this.turn === 'enemy') {
            setTimeout(() => this.enemyTurn(), 700);
        }
    },

    createEnemy(difficulty) {
        const stage = GameState.run.stage;
        const isBoss = GameState.run.isBoss;
        const weak = GameState.run.weakBoss && isBoss;

        if (isBoss) {
            let hp = Math.floor(200 * (1 + stage * 0.10) * difficulty);
            let atk = Math.floor(42 * (1 + stage * 0.08) * difficulty);
            let def = Math.floor(18 * (1 + stage * 0.05) * difficulty);
            if (weak) { hp = Math.floor(hp * 0.75); atk = Math.floor(atk * 0.75); def = Math.floor(def * 0.85); }
            const spd = Math.floor((22 + stage * 5) * difficulty * 1.1);
            return {
                name: weak ? '차원의 지배자 (약화)' : '차원의 지배자 (BOSS)',
                enemyType: 'boss',
                hp, maxHp: hp, atk, def, spd,
                shield: 0,
                isCharging: false,
                curseStacks: 0,
                statusEffects: [],
                turnCount: 0,
                lastPhase: 1
            };
        }

        const TYPE_TABLE = [
            { maxStage: 2,  type: 'patrol',           label: '순찰병',       hp: 0.70, atk: 0.70, def: 0.70, spd: 0.85 },
            { maxStage: 5,  type: 'guard',             label: '차원 경비병',  hp: 0.90, atk: 0.88, def: 0.90, spd: 0.95 },
            { maxStage: 8,  type: 'elite',             label: '정예 병사',    hp: 1.10, atk: 1.00, def: 1.00, spd: 1.05 },
            { maxStage: 11, type: 'void_entity',       label: '공허의 존재',  hp: 1.35, atk: 1.15, def: 0.85, spd: 1.10 },
            { maxStage: 14, type: 'dimension_breaker', label: '차원 파괴자',  hp: 1.55, atk: 1.30, def: 1.10, spd: 1.10 },
        ];
        const entry = TYPE_TABLE.find(t => stage <= t.maxStage) || TYPE_TABLE[TYPE_TABLE.length - 1];

        let hp  = Math.floor(55 * (1 + stage * 0.10) * difficulty * entry.hp);
        let atk = Math.floor(26 * (1 + stage * 0.08) * difficulty * entry.atk);
        let def = Math.floor(6  * (1 + stage * 0.05) * difficulty * entry.def);
        const spd = Math.floor((18 + stage * 5) * difficulty * entry.spd);

        return {
            name: `${entry.label} (Lv.${stage})`,
            enemyType: entry.type,
            hp, maxHp: hp, atk, def, spd,
            shield: 0,
            isCharging: false,
            curseStacks: 0,
            statusEffects: [],
            turnCount: 0,
            lastPhase: 1
        };
    },

    getBossPhase() {
        if (!GameState.run.isBoss || !this.enemy) return 1;
        const r = this.enemy.hp / this.enemy.maxHp;
        if (r > 0.66) return 1;
        if (r > 0.33) return 2;
        return 3;
    },

    /**
     * 전투 로그 추가 (텍스트 속도 설정 반영)
     */
    appendCombatLog(message, kind = 'system') {
        const logEl = document.getElementById('combat-log');
        if (!logEl || !message) return;
        const settings = GameSettings.load();
        const line = document.createElement('div');
        line.className = `combat-log-line ${kind} speed-${settings.textSpeed || 'normal'}`;
        line.textContent = message;
        logEl.appendChild(line);
        logEl.scrollTop = logEl.scrollHeight;
    },

    /**
     * 스킬 피해 계산 (강화 상태이상 반영)
     */
    computeSkillDamage(effect) {
        const mult = effect.multiplier ?? 1.0;
        let def = this.enemy.def;
        if (effect.ignore_def) {
            def = Math.floor(def * (1 - effect.ignore_def));
        }
        let baseDmg = Math.max(1, Math.floor(GameState.player.stats.atk * mult - def));

        // 강화 상태이상 적용
        const strengthenEffect = (GameState.player.stats.statusEffects || [])
            .find(e => e.type === 'strengthen');
        if (strengthenEffect) {
            baseDmg = Math.floor(baseDmg * strengthenEffect.multiplier);
        }

        return baseDmg;
    },

    /**
     * 적에게 피해 적용 (취약 상태이상 반영)
     */
    applyDamageToEnemy(rawDamage, skill) {
        let damage = rawDamage;

        // 취약 상태이상 적용
        const vulnerableEffect = (this.enemy.statusEffects || [])
            .find(e => e.type === 'vulnerable');
        if (vulnerableEffect) {
            damage = Math.floor(damage * vulnerableEffect.multiplier);
            if (damage > rawDamage) {
                this.appendCombatLog(`💛 취약 효과로 피해 ${Math.round(vulnerableEffect.multiplier * 100)}%!`, 'player');
            }
        }

        if (this.enemy.shield > 0) {
            if (this.enemy.shield >= damage) {
                this.enemy.shield -= damage;
                this.appendCombatLog(`적 쉴드가 ${rawDamage} 피해를 막았습니다.`, 'enemy');
                return 0;
            }
            damage -= this.enemy.shield;
            this.enemy.shield = 0;
        }

        this.enemy.hp -= damage;
        FX.shake('enemy-combat-pos', damage > 30 ? 'medium' : 'small');
        FX.showDamageText('enemy-combat-pos', damage, skill && skill.category === 'legendary');
        FX.audio?.play('attack');

        const enemyCharacter = document.querySelector('#enemy-combat-pos .enemy-character');
        if (enemyCharacter) {
            enemyCharacter.classList.add('hit');
            setTimeout(() => enemyCharacter.classList.remove('hit'), 300);
        }
        return damage;
    },

    isEffectSupportedInCombat(skill) {
        return SUPPORTED_COMBAT_EFFECT_TYPES.has(skill.effect.type);
    },

    /**
     * 상태이상 표시 HTML 생성 (적)
     */
    _getEnemyStatusHtml() {
        const effects = this.enemy.statusEffects || [];
        const parts = [];
        if (this.enemy.shield > 0) parts.push(`🛡️ 쉴드: ${this.enemy.shield}`);
        if (this.enemy.isCharging) parts.push(`⚡ 차징 중`);
        for (const e of effects) {
            if (e.type === 'burn')       parts.push(`🔥 화상 ${e.turns}턴 (${e.damage}/턴)`);
            if (e.type === 'freeze')     parts.push(`❄️ 빙결 ${e.turns}턴`);
            if (e.type === 'vulnerable') parts.push(`💛 취약 ${e.turns}턴`);
        }
        if (parts.length === 0) return '';
        return `<div class="enemy-status">${parts.map(p => `<span>${p}</span>`).join('')}</div>`;
    },

    /**
     * 상태이상 표시 HTML 생성 (플레이어)
     */
    _getPlayerStatusHtml() {
        const effects = GameState.player.stats.statusEffects || [];
        const parts = [];
        if (GameState.player.stats.shield > 0) parts.push(`🛡️ 쉴드: ${GameState.player.stats.shield}`);
        for (const e of effects) {
            if (e.type === 'burn')      parts.push(`🔥 화상 ${e.turns}턴 (${e.damage}/턴)`);
            if (e.type === 'strengthen') parts.push(`💪 강화 ${e.turns}턴 (${Math.round(e.multiplier * 100)}%)`);
        }
        if (parts.length === 0) return '';
        return `<div class="enemy-status" style="border-color:rgba(52,211,153,0.4)">${parts.map(p => `<span>${p}</span>`).join('')}</div>`;
    },

    renderCombat() {
        console.log("CombatEngine: 전투 UI 렌더링 중...");
        if (!GameState.run.active || !this.enemy) {
            return;
        }

        const playerPos = document.getElementById('player-combat-pos');
        const enemyPos = document.getElementById('enemy-combat-pos');
        const skillCards = document.getElementById('skill-cards');

        if (!playerPos || !enemyPos || !skillCards) {
            console.error("CombatEngine: UI 요소를 찾을 수 없습니다.");
            return;
        }

        const playerPortrait = getCharacterPortrait(GameState.player.id);
        const maxHp = GameState.player.stats.maxHp || 1;
        const playerHpPercent = (GameState.player.stats.hp / maxHp) * 100;

        playerPos.innerHTML = `
            <div class="player-character">
                <div class="player-portrait">${playerPortrait.emoji}</div>
                <div class="enemy-info" style="border-color: rgba(52, 211, 153, 0.3); background: rgba(52, 211, 153, 0.05); min-width: 220px;">
                    <div class="enemy-name" style="color: #20c997;">${playerPortrait.name}</div>
                    <div class="enemy-level">Lv. ${GameState.player.level}</div>
                    <div class="enemy-hp-container">
                        <div class="enemy-hp-label">
                            <span>HP</span>
                            <span>${GameState.player.stats.hp} / ${GameState.player.stats.maxHp}</span>
                        </div>
                        <div class="enemy-hp-bar">
                            <div class="enemy-hp-fill" style="width: ${playerHpPercent}%; background: linear-gradient(90deg, #20c997, #12b886);"></div>
                        </div>
                    </div>
                    ${this._getPlayerStatusHtml()}
                </div>
            </div>
        `;

        const isBoss = GameState.run.isBoss;
        const enemyIcon = getEnemyIcon(this.enemy.enemyType || (isBoss ? 'boss' : 'guard'));
        const emMax = this.enemy.maxHp || 1;
        const hpPercent = (this.enemy.hp / emMax) * 100;

        const enemyCssClass = isBoss ? 'boss' : (this.enemy.enemyType || 'guard');
        enemyPos.innerHTML = `
            <div class="enemy-character ${enemyCssClass}">
                <div class="enemy-portrait">${enemyIcon.emoji}</div>
                <div class="enemy-info ${isBoss ? 'boss' : ''}">
                    <div class="enemy-name">${enemyIcon.name}</div>
                    <div class="enemy-level">Lv. ${GameState.run.stage} ${isBoss ? '(BOSS)' : ''}</div>
                    <div class="enemy-hp-container">
                        <div class="enemy-hp-label">
                            <span>HP</span>
                            <span>${this.enemy.hp} / ${this.enemy.maxHp}</span>
                        </div>
                        <div class="enemy-hp-bar">
                            <div class="enemy-hp-fill" style="width: ${hpPercent}%"></div>
                        </div>
                    </div>
                    ${this._getEnemyStatusHtml()}
                    ${this.enemy.isCharging ? '<div class="charging-alert">⚠️ 강력한 공격 준비 중!</div>' : ''}
                    ${isBoss ? `<div class="boss-phase">페이즈 ${this.getBossPhase()} / 3</div>` : ''}
                </div>
            </div>
        `;

        skillCards.innerHTML = '';

        if (this.turn !== 'player') {
            skillCards.innerHTML = '<p class="turn-wait">적의 턴...</p>';
        } else if (Object.keys(this.allSkills).length === 0) {
            console.error("CombatEngine: 스킬 데이터가 로드되지 않았습니다!");
            skillCards.innerHTML = '<p style="color: red;">스킬 데이터 로드 실패</p>';
        } else {
            console.log("현재 플레이어 스킬 목록:", GameState.player.skills);

            const regularSkills = [];
            let fleeSkill = null;

            GameState.player.skills.forEach(skillId => {
                if (GameState.run.isBoss && skillId === 'flee') return;

                const skill = this.allSkills[skillId];
                if (!skill) {
                    console.warn(`CombatEngine: 스킬 ID '${skillId}'를 찾을 수 없습니다.`);
                    return;
                }

                if (skillId === 'flee') {
                    fleeSkill = skill;
                } else {
                    regularSkills.push(skill);
                }
            });

            const allSkillsToRender = [...regularSkills];
            if (fleeSkill) allSkillsToRender.push(fleeSkill);

            if (allSkillsToRender.length === 0) {
                console.error("CombatEngine: 렌더링할 스킬이 없습니다!");
                skillCards.innerHTML = '<p style="color: red;">사용 가능한 스킬이 없습니다</p>';
            } else {
                allSkillsToRender.forEach(skill => {
                    const card = document.createElement('button');
                    card.className = `skill-card ${skill.category}${skill.id === 'flee' ? ' flee-skill' : ''}`;

                    let extraHtml = '';
                    const effect = skill.effect || {};
                    if (effect.type === 'damage') {
                        let previewEffect = effect;
                        if (effect.passive === 'wild_instinct_stack') {
                            const stacks = GameState.player.stats.wildInstinctStacks || 0;
                            const mult = 1.2 + stacks * 0.05;
                            previewEffect = { ...effect, multiplier: mult };
                            const stackLabel = stacks < 3 ? `${stacks}/3중첩` : '최대';
                            extraHtml = `<div class="sc-extra">예상 피해: <strong>${this.computeSkillDamage(previewEffect)}</strong> (${Math.round(mult * 100)}% · ${stackLabel})</div>`;
                        } else {
                            const preview = this.computeSkillDamage(previewEffect);
                            const shieldPart = effect.grant_shield ? ` + 🛡️${effect.grant_shield}` : '';
                            const freezePart = effect.status === 'freeze' ? ` + ❄️빙결` : '';
                            extraHtml = `<div class="sc-extra">예상 피해: <strong>${preview}</strong>${shieldPart}${freezePart}</div>`;
                        }
                    } else if (effect.type === 'lifesteal') {
                        const preview = this.computeSkillDamage({ multiplier: 1.0 });
                        extraHtml = `<div class="sc-extra">예상 피해: <strong>${preview}</strong> (흡혈)</div>`;
                    } else if (effect.type === 'shield') {
                        extraHtml = `<div class="sc-extra">쉴드: <strong>+${effect.value}</strong></div>`;
                    } else if (effect.type === 'heal' || effect.type === 'heal_all') {
                        extraHtml = `<div class="sc-extra">회복: <strong>+${effect.value}</strong></div>`;
                    } else if (effect.type === 'damage_with_stack') {
                        const stackAtk = GameState.player.stats.stackingAtk || 0;
                        const preview = Math.max(1, Math.floor(stackAtk * (effect.multiplier ?? 1.5)));
                        extraHtml = `<div class="sc-extra">누적ATK ${stackAtk} → 피해: <strong>${preview}</strong></div>`;
                    } else if (effect.type === 'dot') {
                        const stacks = this.enemy ? (this.enemy.curseStacks || 0) : 0;
                        extraHtml = `<div class="sc-extra">저주 스택: <strong>${stacks}</strong> (+1)</div>`;
                    } else if (effect.type === 'damage_per_stack') {
                        const stacks = this.enemy ? (this.enemy.curseStacks || 0) : 0;
                        const preview = Math.floor(stacks / 2) * (effect.damage_per_pair ?? 20);
                        extraHtml = `<div class="sc-extra">저주 ${stacks}스택 → 피해: <strong>${preview}</strong></div>`;
                    } else if (effect.type === 'gain_stack') {
                        const gauge = GameState.player.stats.rollingGauge || 0;
                        extraHtml = `<div class="sc-extra">게이지: <strong>${gauge}/100</strong> (+${effect.amount})</div>`;
                    } else if (effect.type === 'burn') {
                        const existingBurn = (this.enemy?.statusEffects || []).find(e => e.type === 'burn');
                        extraHtml = `<div class="sc-extra">화상: <strong>${effect.damage}/턴 × ${effect.turns}턴</strong>${existingBurn ? ' (갱신)' : ''}</div>`;
                    } else if (effect.type === 'freeze') {
                        extraHtml = `<div class="sc-extra">빙결: <strong>${effect.turns || 1}턴</strong> 행동 봉쇄</div>`;
                    } else if (effect.type === 'vulnerable') {
                        extraHtml = `<div class="sc-extra">취약: 받는 피해 <strong>${Math.round((effect.multiplier || 1.3) * 100)}%</strong> × ${effect.turns}턴</div>`;
                    } else if (effect.type === 'strengthen') {
                        extraHtml = `<div class="sc-extra">강화: 공격 피해 <strong>${Math.round((effect.multiplier || 1.25) * 100)}%</strong> × ${effect.turns}턴</div>`;
                    }

                    card.innerHTML = `
                        <div class="skill-card-body">
                            <div class="sc-name">${skill.name}</div>
                            <div class="sc-desc">${skill.description || ''}</div>
                            ${extraHtml}
                            ${skill.mp > 0 ? `<div class="mana-cost">MP: ${skill.mp}</div>` : '<div class="sc-no-mp"></div>'}
                        </div>
                    `;
                    card.onclick = () => this.useSkill(skill);
                    skillCards.appendChild(card);
                });

                console.log(`CombatEngine: ${allSkillsToRender.length}개의 스킬 카드를 렌더링했습니다.`);
            }
        }

        window.dispatchEvent(new CustomEvent('stateUpdate'));
    },

    useSkill(skill) {
        if (this.turn !== 'player') return;

        if (skill.effect.type === 'flee') {
            if (confirm("정말 도망치시겠습니까?")) {
                this.endCombat(false, true);
                return;
            }
            return;
        }

        if (!this.isEffectSupportedInCombat(skill)) {
            alert(`「${skill.name}」은(는) 전투에서 아직 완전히 구현되지 않았습니다. 다른 스킬을 사용해 주세요.`);
            return;
        }

        if (GameState.player.stats.mp < skill.mp) {
            alert("마나가 부족합니다!");
            return;
        }

        const effect = skill.effect;
        if (effect.type === 'damage' && effect.consume_shield) {
            const need = effect.consume_shield;
            if (GameState.player.stats.shield < need) {
                alert(`이 스킬을 쓰려면 쉴드가 ${need} 이상 필요합니다.`);
                return;
            }
        }

        GameState.player.stats.mp -= skill.mp;
        LegacyEngine.recordSkillUse();

        const playerCharacter = document.querySelector('#player-combat-pos .player-character');
        if (playerCharacter) {
            playerCharacter.classList.add('attacking');
            setTimeout(() => playerCharacter.classList.remove('attacking'), 400);
        }

        if (effect.type === 'damage') {
            if (effect.consume_shield) {
                GameState.player.stats.shield -= effect.consume_shield;
            }

            if (effect.consume_stack === 'curse') {
                const need = effect.amount ?? 4;
                if ((this.enemy.curseStacks || 0) < need) {
                    alert(`이 스킬을 쓰려면 저주 스택이 ${need} 이상 필요합니다. (현재: ${this.enemy.curseStacks || 0})`);
                    GameState.player.stats.mp += skill.mp;
                    return;
                }
                this.enemy.curseStacks -= need;
                this.appendCombatLog(`저주 스택 ${need}개 소비!`, 'player');
            }

            if (effect.consume_stack === 'rolling') {
                const need = effect.amount ?? 100;
                if ((GameState.player.stats.rollingGauge || 0) < need) {
                    alert(`이 스킬을 쓰려면 구르기 게이지가 ${need} 이상 필요합니다. (현재: ${GameState.player.stats.rollingGauge || 0})`);
                    GameState.player.stats.mp += skill.mp;
                    return;
                }
                GameState.player.stats.rollingGauge -= need;
                this.appendCombatLog(`구르기 게이지 ${need} 소비!`, 'player');
            }

            let effectForDmg = effect;
            if (effect.passive === 'wild_instinct_stack') {
                const stacks = GameState.player.stats.wildInstinctStacks || 0;
                effectForDmg = { ...effect, multiplier: 1.2 + stacks * 0.05 };
            }

            let raw = this.computeSkillDamage(effectForDmg);
            const dealt = this.applyDamageToEnemy(raw, skill);
            this.appendCombatLog(`「${skill.name}」 → 적에게 ${dealt} 피해`, 'player');

            if (effect.grant_shield) {
                GameState.addShield(effect.grant_shield);
                this.appendCombatLog(`🛡️ 쉴드 +${effect.grant_shield} 생성`, 'player');
            }

            if (effect.status === 'freeze' && dealt > 0) {
                if (!this.enemy.statusEffects) this.enemy.statusEffects = [];
                const existingFreeze = this.enemy.statusEffects.find(e => e.type === 'freeze');
                const freezeTurns = effect.duration || 1;
                if (!existingFreeze) {
                    this.enemy.statusEffects.push({ type: 'freeze', turns: freezeTurns });
                } else {
                    existingFreeze.turns = Math.max(existingFreeze.turns, freezeTurns);
                }
                this.appendCombatLog(`❄️ 빙결! 적이 ${freezeTurns}턴간 행동 불가!`, 'player');
            }

            if (effect.lifesteal && dealt > 0) {
                const heal = Math.floor(dealt * effect.lifesteal);
                if (heal > 0) {
                    GameState.updateHp(heal);
                    FX.audio?.play('heal');
                    this.appendCombatLog(`흡혈로 HP ${heal} 회복`, 'player');
                }
            }

            if (effect.passive === 'wild_instinct_stack') {
                const stacks = GameState.player.stats.wildInstinctStacks || 0;
                if (stacks < 3) {
                    GameState.player.stats.wildInstinctStacks = stacks + 1;
                    const nextMult = Math.round((1.2 + (stacks + 1) * 0.05) * 100);
                    this.appendCombatLog(`야생 본능 강화! 다음 공격 ${nextMult}% (${stacks + 1}/3중첩)`, 'player');
                } else {
                    this.appendCombatLog(`야생 본능 최대 중첩! (135%)`, 'player');
                }
            }

        } else if (effect.type === 'lifesteal') {
            const raw = this.computeSkillDamage({ multiplier: 1.0 });
            const dealt = this.applyDamageToEnemy(raw, skill);
            const ratio = effect.ratio ?? 0.3;
            const heal = Math.floor(dealt * ratio);
            if (heal > 0) {
                GameState.updateHp(heal);
                FX.audio?.play('heal');
            }
            this.appendCombatLog(`「${skill.name}」 → ${dealt} 피해, HP ${heal} 흡수`, 'player');

        } else if (effect.type === 'shield') {
            GameState.addShield(effect.value);
            this.appendCombatLog(`「${skill.name}」 — 쉴드 +${effect.value}`, 'player');

        } else if (effect.type === 'taunt') {
            this.appendCombatLog(`「${skill.name}」 — 적의 주의를 끌었습니다. (${effect.duration ?? 3}턴)`, 'player');

        } else if (effect.type === 'heal' || effect.type === 'heal_all') {
            const v = effect.value ?? 0;
            GameState.updateHp(v);
            FX.audio?.play('heal');
            this.appendCombatLog(`「${skill.name}」 — HP ${v} 회복`, 'player');

        } else if (effect.type === 'hp_drain') {
            const ratio = effect.ratio ?? 0.3;
            const amt = Math.max(1, Math.floor(this.enemy.hp * ratio));
            this.enemy.hp -= amt;
            GameState.updateHp(amt);
            FX.shake('enemy-combat-pos', 'medium');
            FX.showDamageText('enemy-combat-pos', amt, true);
            FX.audio?.play('attack');
            this.appendCombatLog(`「${skill.name}」 — 적에게 ${amt} 고정 피해, 동량 흡수`, 'player');

        } else if (effect.type === 'damage_with_stack') {
            const stackAtk = GameState.player.stats.stackingAtk || 0;
            if (stackAtk === 0) {
                this.appendCombatLog(`「${skill.name}」 — 누적 공격력이 없어 효과가 미미합니다.`, 'system');
            }
            const raw = Math.max(1, Math.floor(stackAtk * (effect.multiplier ?? 1.5) - this.enemy.def));
            const dealt = this.applyDamageToEnemy(raw, skill);
            this.appendCombatLog(`「${skill.name}」 → 누적ATK ${stackAtk} 기준 ${dealt} 피해`, 'player');

        } else if (effect.type === 'dot') {
            this.enemy.curseStacks = (this.enemy.curseStacks || 0) + 1;
            this.appendCombatLog(`「${skill.name}」 — 적에게 저주 스택 +1 (현재: ${this.enemy.curseStacks})`, 'player');

        } else if (effect.type === 'damage_per_stack') {
            const stacks = this.enemy.curseStacks || 0;
            const pairs = Math.floor(stacks / 2);
            const dmgPerPair = effect.damage_per_pair ?? 20;
            const total = pairs * dmgPerPair;
            if (total > 0) {
                this.enemy.hp -= total;
                FX.shake('enemy-combat-pos', 'medium');
                FX.showDamageText('enemy-combat-pos', total, false);
                FX.audio?.play('attack');
                this.appendCombatLog(`「${skill.name}」 — 저주 ${stacks}스택(${pairs}쌍) → ${total} 고정 피해`, 'player');
            } else {
                this.appendCombatLog(`「${skill.name}」 — 저주 스택이 부족합니다. (현재: ${stacks})`, 'system');
            }

        } else if (effect.type === 'gain_stack') {
            const gain = effect.amount ?? 20;
            GameState.player.stats.rollingGauge = Math.min(100, (GameState.player.stats.rollingGauge || 0) + gain);
            this.appendCombatLog(`「${skill.name}」 — 구르기 게이지 +${gain} (현재: ${GameState.player.stats.rollingGauge}/100)`, 'player');

        // ─── 신규 상태이상 효과 ───
        } else if (effect.type === 'burn') {
            if (!this.enemy.statusEffects) this.enemy.statusEffects = [];
            const existing = this.enemy.statusEffects.find(e => e.type === 'burn');
            if (existing) {
                existing.turns = Math.max(existing.turns, effect.turns || 3);
                existing.damage = Math.max(existing.damage, effect.damage || 15);
                this.appendCombatLog(`「${skill.name}」 — 🔥 화상 갱신! (${existing.turns}턴, ${existing.damage}/턴)`, 'player');
            } else {
                this.enemy.statusEffects.push({ type: 'burn', damage: effect.damage || 15, turns: effect.turns || 3 });
                this.appendCombatLog(`「${skill.name}」 — 🔥 적에게 화상 부여! (${effect.turns || 3}턴, ${effect.damage || 15}/턴)`, 'player');
            }

        } else if (effect.type === 'freeze') {
            if (!this.enemy.statusEffects) this.enemy.statusEffects = [];
            const existing = this.enemy.statusEffects.find(e => e.type === 'freeze');
            if (!existing) {
                this.enemy.statusEffects.push({ type: 'freeze', turns: effect.turns || 1 });
            } else {
                existing.turns = Math.max(existing.turns, effect.turns || 1);
            }
            this.appendCombatLog(`「${skill.name}」 — ❄️ 적을 빙결! (${effect.turns || 1}턴 행동 봉쇄)`, 'player');

        } else if (effect.type === 'vulnerable') {
            if (!this.enemy.statusEffects) this.enemy.statusEffects = [];
            const existing = this.enemy.statusEffects.find(e => e.type === 'vulnerable');
            if (existing) {
                existing.turns = Math.max(existing.turns, effect.turns || 2);
            } else {
                this.enemy.statusEffects.push({ type: 'vulnerable', multiplier: effect.multiplier || 1.3, turns: effect.turns || 2 });
            }
            this.appendCombatLog(`「${skill.name}」 — 💛 적에게 취약 부여! 받는 피해 ${Math.round((effect.multiplier || 1.3) * 100)}% (${effect.turns || 2}턴)`, 'player');

        } else if (effect.type === 'strengthen') {
            if (!GameState.player.stats.statusEffects) GameState.player.stats.statusEffects = [];
            const existing = GameState.player.stats.statusEffects.find(e => e.type === 'strengthen');
            if (existing) {
                existing.turns = Math.max(existing.turns, effect.turns || 2);
            } else {
                GameState.player.stats.statusEffects.push({ type: 'strengthen', multiplier: effect.multiplier || 1.25, turns: effect.turns || 2 });
            }
            FX.audio?.play('heal');
            this.appendCombatLog(`「${skill.name}」 — 💪 강화! 공격 피해 ${Math.round((effect.multiplier || 1.25) * 100)}% (${effect.turns || 2}턴)`, 'player');
        }

        this.renderCombat();
        if (this.enemy.hp <= 0) {
            this.endCombat(true);
        } else {
            this.turn = 'enemy';
            setTimeout(() => this.enemyTurn(), 800);
        }
    },

    /**
     * 플레이어에게 피해를 입히는 헬퍼
     */
    _dealDamageToPlayer(damage) {
        if (damage <= 0) return;
        const shieldBefore = GameState.player.stats.shield;
        GameState.updateHp(-damage);
        const absorbed = Math.min(shieldBefore, damage);
        const toHp = damage - absorbed;
        let detail = '';
        if (absorbed > 0 && toHp > 0) detail = ` (쉴드 ${absorbed}, 체력 ${toHp})`;
        else if (absorbed > 0) detail = ` (쉴드 ${absorbed}만큼 흡수)`;
        else detail = ` (체력 ${damage})`;
        this.appendCombatLog(`→ 플레이어에게 ${damage} 피해${detail}`, 'enemy');
        FX.shake('player-combat-pos', 'medium');
        FX.showDamageText('player-combat-pos', damage);
        FX.audio?.play('hit');
        const playerCharacter = document.querySelector('#player-combat-pos .player-character');
        if (playerCharacter) {
            playerCharacter.classList.add('hit');
            setTimeout(() => playerCharacter.classList.remove('hit'), 300);
        }
    },

    /**
     * 보스 페이즈별 AI 행동
     */
    bossAction() {
        const phase = this.getBossPhase();
        const prevPhase = this.enemy.lastPhase || 1;

        // 페이즈 전환 감지
        if (phase > prevPhase) {
            this.enemy.lastPhase = phase;
            this.enemy.shield = 0;
            this.appendCombatLog(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━`, 'system');
            this.appendCombatLog(`⚡ 보스 페이즈 ${phase} 전환! 새로운 공격 패턴이 해제됩니다!`, 'system');
            this.appendCombatLog(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━`, 'system');
            FX.shake('game-container', 'medium');
            FX.audio?.play('boss_enter');
            // 페이즈 전환 시 이번 턴은 특별 행동
            const healAmount = Math.floor(this.enemy.maxHp * 0.05);
            this.enemy.hp = Math.min(this.enemy.maxHp, this.enemy.hp + healAmount);
            this.appendCombatLog(`${this.enemy.name}이(가) 차원 에너지로 HP ${healAmount} 회복!`, 'enemy');
            return;
        }

        this.enemy.turnCount = (this.enemy.turnCount || 0) + 1;
        const rand = Math.random();

        // 차징 해방
        if (this.enemy.isCharging) {
            const mult = phase >= 3 ? 2.6 : phase >= 2 ? 2.2 : 2.0;
            const dmg = Math.max(1, Math.floor(this.enemy.atk * mult - GameState.player.stats.def));
            this.appendCombatLog(`${this.enemy.name}의 폭발적 일격!!! (${Math.round(mult * 100)}%)`, 'enemy');
            this._dealDamageToPlayer(dmg);
            this.enemy.isCharging = false;
            return;
        }

        if (phase === 1) {
            // 페이즈 1: 기본 공격 + 가끔 특수기
            if (rand < 0.10) {
                // 화염 기운 — 플레이어에게 화상
                if (!GameState.player.stats.statusEffects) GameState.player.stats.statusEffects = [];
                const existing = GameState.player.stats.statusEffects.find(e => e.type === 'burn');
                if (!existing) {
                    GameState.player.stats.statusEffects.push({ type: 'burn', damage: 12, turns: 2 });
                }
                this.appendCombatLog(`${this.enemy.name}이(가) 불길을 뿜습니다! 🔥 화상 2턴 부여!`, 'enemy');
            } else if (rand < 0.35) {
                // 차징
                this.enemy.isCharging = true;
                this.appendCombatLog(`${this.enemy.name}이(가) 힘을 모읍니다! (다음 턴 강공격)`, 'enemy');
            } else if (rand < 0.50) {
                // 방어
                this.enemy.shield = 20 + GameState.run.stage * 8;
                this.appendCombatLog(`${this.enemy.name}이(가) 차원 보호막을 두릅니다!`, 'enemy');
            } else {
                // 일반 공격
                const dmg = Math.max(1, this.enemy.atk - GameState.player.stats.def);
                this.appendCombatLog(`${this.enemy.name}의 공격!`, 'enemy');
                this._dealDamageToPlayer(dmg);
            }

        } else if (phase === 2) {
            // 페이즈 2: 더 공격적
            if (rand < 0.18) {
                // 연속 강타 (2타)
                const dmg1 = Math.max(1, Math.floor(this.enemy.atk * 0.9 - GameState.player.stats.def));
                this.appendCombatLog(`${this.enemy.name}의 연속 강타!`, 'enemy');
                this._dealDamageToPlayer(dmg1);
                if (GameState.run.active) {
                    const dmg2 = Math.max(1, Math.floor(this.enemy.atk * 0.9 - GameState.player.stats.def));
                    setTimeout(() => {
                        if (GameState.run.active) {
                            this._dealDamageToPlayer(dmg2);
                            this.appendCombatLog(`→ 2타 추가 ${dmg2} 피해!`, 'enemy');
                            this.renderCombat();
                        }
                    }, 200);
                }
            } else if (rand < 0.38) {
                // 화염 강타 + 화상
                if (!GameState.player.stats.statusEffects) GameState.player.stats.statusEffects = [];
                const existing = GameState.player.stats.statusEffects.find(e => e.type === 'burn');
                if (existing) {
                    existing.turns = Math.max(existing.turns, 3);
                    existing.damage = Math.max(existing.damage, 18);
                } else {
                    GameState.player.stats.statusEffects.push({ type: 'burn', damage: 18, turns: 3 });
                }
                const dmg = Math.max(1, Math.floor(this.enemy.atk * 1.1 - GameState.player.stats.def));
                this.appendCombatLog(`${this.enemy.name}의 화염 강타! 🔥 화상 강화!`, 'enemy');
                this._dealDamageToPlayer(dmg);
            } else if (rand < 0.55) {
                // 차징
                this.enemy.isCharging = true;
                this.appendCombatLog(`${this.enemy.name}이(가) 차원 에너지를 모읍니다! ⚡`, 'enemy');
            } else if (rand < 0.70) {
                // 방어막
                this.enemy.shield = 35 + GameState.run.stage * 10;
                this.appendCombatLog(`${this.enemy.name}이(가) 강화 보호막을 펼칩니다!`, 'enemy');
            } else {
                // 강화 일반 공격 (115%)
                const dmg = Math.max(1, Math.floor(this.enemy.atk * 1.15 - GameState.player.stats.def));
                this.appendCombatLog(`${this.enemy.name}의 강화된 공격! (115%)`, 'enemy');
                this._dealDamageToPlayer(dmg);
            }

        } else {
            // 페이즈 3: 절망적 공격 패턴
            if (rand < 0.25) {
                // 절망의 일격 (180%)
                const dmg = Math.max(1, Math.floor(this.enemy.atk * 1.8 - GameState.player.stats.def));
                this.appendCombatLog(`${this.enemy.name}의 절망적 일격!!! (180%)`, 'enemy');
                this._dealDamageToPlayer(dmg);
            } else if (rand < 0.45) {
                // 화염 폭발 + 화상 최대화
                if (!GameState.player.stats.statusEffects) GameState.player.stats.statusEffects = [];
                const existing = GameState.player.stats.statusEffects.find(e => e.type === 'burn');
                if (existing) {
                    existing.damage = Math.max(existing.damage, 25);
                    existing.turns = 3;
                } else {
                    GameState.player.stats.statusEffects.push({ type: 'burn', damage: 25, turns: 3 });
                }
                const dmg = Math.max(1, Math.floor(this.enemy.atk * 1.2 - GameState.player.stats.def));
                this.appendCombatLog(`${this.enemy.name}의 절규! 🔥 맹렬한 화염이 쏟아집니다!`, 'enemy');
                this._dealDamageToPlayer(dmg);
            } else if (rand < 0.60) {
                // 최후의 차징
                this.enemy.isCharging = true;
                this.appendCombatLog(`${this.enemy.name}이(가) 최후의 힘을 모읍니다! ⚠️⚠️`, 'enemy');
            } else if (rand < 0.78) {
                // 분노 (ATK 영구 소폭 증가 + 공격)
                this.enemy.atk = Math.floor(this.enemy.atk * 1.04);
                const dmg = Math.max(1, this.enemy.atk - GameState.player.stats.def);
                this.appendCombatLog(`${this.enemy.name}이(가) 분노합니다! 공격력 상승!`, 'enemy');
                this._dealDamageToPlayer(dmg);
            } else {
                // 강화 일반 공격 (130%)
                const dmg = Math.max(1, Math.floor(this.enemy.atk * 1.3 - GameState.player.stats.def));
                this.appendCombatLog(`${this.enemy.name}의 분노의 일격! (130%)`, 'enemy');
                this._dealDamageToPlayer(dmg);
            }
        }
    },

    /**
     * 일반 적 AI 행동
     */
    _normalEnemyAction() {
        const rand = Math.random();

        if (this.enemy.isCharging) {
            const damage = Math.max(1, Math.floor(this.enemy.atk * 2.0 - GameState.player.stats.def));
            this.appendCombatLog(`${this.enemy.name}의 강력한 일격!`, 'enemy');
            this._dealDamageToPlayer(damage);
            this.enemy.isCharging = false;
        } else if (this.enemy.hp < this.enemy.maxHp * 0.4 && Math.random() < 0.5) {
            this.enemy.shield = 30 + (GameState.run.stage * 10);
            this.appendCombatLog(`${this.enemy.name}이(가) 방어 태세를 취합니다.`, 'enemy');
        } else if (rand < 0.2) {
            this.enemy.isCharging = true;
            this.appendCombatLog(`${this.enemy.name}이(가) 기를 모읍니다!`, 'enemy');
        } else {
            const damage = Math.max(1, this.enemy.atk - GameState.player.stats.def);
            this.appendCombatLog(`${this.enemy.name}의 공격!`, 'enemy');
            this._dealDamageToPlayer(damage);
        }
    },

    enemyTurn() {
        if (!GameState.run.active || !this.enemy) return;

        if (!this.enemy.statusEffects) this.enemy.statusEffects = [];

        // ── 적 상태이상 처리 (빙결, 화상) ──
        let frozen = false;
        const remainingEnemyEffects = [];
        for (const effect of this.enemy.statusEffects) {
            if (effect.type === 'burn') {
                const burnDmg = effect.damage;
                this.enemy.hp -= burnDmg;
                FX.showDamageText('enemy-combat-pos', burnDmg, false);
                this.appendCombatLog(`🔥 화상: 적에게 ${burnDmg} 피해 (${effect.turns}턴 남음)`, 'player');
                if (this.enemy.hp <= 0) {
                    this.endCombat(true);
                    return;
                }
                effect.turns--;
                if (effect.turns > 0) remainingEnemyEffects.push(effect);
                else this.appendCombatLog(`🔥 적의 화상이 사라졌습니다.`, 'system');
            } else if (effect.type === 'freeze') {
                this.appendCombatLog(`❄️ 빙결: 적의 행동이 봉쇄되었습니다!`, 'player');
                frozen = true;
                effect.turns--;
                if (effect.turns > 0) remainingEnemyEffects.push(effect);
                else this.appendCombatLog(`❄️ 적의 빙결이 풀렸습니다.`, 'system');
            } else if (effect.type === 'vulnerable') {
                effect.turns--;
                if (effect.turns > 0) remainingEnemyEffects.push(effect);
                else this.appendCombatLog(`💛 적의 취약 상태가 해제됩니다.`, 'system');
            } else {
                remainingEnemyEffects.push(effect);
            }
        }
        this.enemy.statusEffects = remainingEnemyEffects;

        // ── 저주 DoT ──
        if (this.enemy.curseStacks > 0) {
            const curseDmg = this.enemy.curseStacks * 15;
            this.enemy.hp -= curseDmg;
            FX.showDamageText('enemy-combat-pos', curseDmg, false);
            this.appendCombatLog(`저주 효과: 적에게 ${curseDmg} 피해 (${this.enemy.curseStacks}스택)`, 'player');
            if (this.enemy.hp <= 0) {
                this.endCombat(true);
                return;
            }
        }

        // 빙결이면 적 공격 스킵
        if (frozen) {
            const enemyCharacter = document.querySelector('#enemy-combat-pos .enemy-character');
            if (enemyCharacter) {
                enemyCharacter.classList.add('frozen');
                setTimeout(() => enemyCharacter.classList.remove('frozen'), 600);
            }
            this._processPlayerStatusEffects();
            this.turn = 'player';
            this.renderCombat();
            return;
        }

        // ── 보스 또는 일반 적 AI 실행 ──
        if (GameState.run.isBoss) {
            this.bossAction();
        } else {
            this._normalEnemyAction();
        }

        if (!GameState.run.active) return;

        // ── 플레이어 상태이상 처리 (턴 전환 시) ──
        this._processPlayerStatusEffects();

        const enemyCharacter = document.querySelector('#enemy-combat-pos .enemy-character');
        if (enemyCharacter) {
            enemyCharacter.classList.add('attacking');
            setTimeout(() => enemyCharacter.classList.remove('attacking'), 400);
        }

        this.turn = 'player';
        this.renderCombat();
    },

    /**
     * 플레이어 상태이상 처리 (화상 틱, 강화 카운트다운)
     */
    _processPlayerStatusEffects() {
        if (!GameState.player.stats.statusEffects) GameState.player.stats.statusEffects = [];
        const remaining = [];
        for (const effect of GameState.player.stats.statusEffects) {
            if (effect.type === 'burn') {
                const burnDmg = effect.damage;
                GameState.updateHp(-burnDmg);
                FX.showDamageText('player-combat-pos', burnDmg, false);
                FX.audio?.play('hit');
                this.appendCombatLog(`🔥 화상: ${burnDmg} 피해를 받았습니다 (${effect.turns}턴 남음)`, 'enemy');
                effect.turns--;
                if (effect.turns > 0) remaining.push(effect);
                else this.appendCombatLog(`🔥 화상이 치료됩니다.`, 'system');
                if (!GameState.run.active) return; // 화상으로 사망
            } else if (effect.type === 'strengthen') {
                effect.turns--;
                if (effect.turns > 0) remaining.push(effect);
                else this.appendCombatLog(`💪 강화 효과가 종료됩니다.`, 'system');
            } else {
                effect.turns--;
                if (effect.turns > 0) remaining.push(effect);
            }
        }
        GameState.player.stats.statusEffects = remaining;
    },

    endCombat(isVictory, isFlee = false) {
        if (isVictory && GameState.run.isBoss) {
            LegacyEngine.recordBossKill();
        }
        if (isVictory) {
            FX.audio?.play('victory');
            const expGained = 30 + (GameState.run.stage * 10);
            GameState.gainExp(expGained);

            const isBoss = GameState.run.isBoss;
            const baseGold = isBoss
                ? 40 + GameState.run.stage * 8
                : 10 + GameState.run.stage * 3;
            const bonus = Math.floor(Math.random() * (isBoss ? 21 : 16));
            const goldGained = baseGold + bonus;
            GameState.player.gold = (GameState.player.gold || 0) + goldGained;
            this.appendCombatLog(`💰 골드 +${goldGained} 획득!`, 'system');
        }
        window.dispatchEvent(new CustomEvent('stateUpdate'));
        window.dispatchEvent(new CustomEvent('combatEnd', { detail: { isVictory, isFlee } }));
    }
};
