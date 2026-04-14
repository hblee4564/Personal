/**
 * 게임 코드 검증 스크립트
 * 모듈 임포트, 문법, 주요 함수 검증
 */

const fs = require('fs');
const path = require('path');

const results = {
    passed: [],
    failed: [],
    warnings: []
};

// 테스트 함수들
function testImports() {
    console.log('\n✓ 모듈 import 경로 검증');
    const files = [
        'js/main.js',
        'js/engine/combat.js',
        'js/utils/icons.js'
    ];
    
    files.forEach(file => {
        const content = fs.readFileSync(path.join(__dirname, file), 'utf8');
        const importRegex = /import\s+.*from\s+['"]([^'"]+)['"]/g;
        let match;
        while ((match = importRegex.exec(content)) !== null) {
            const importPath = match[1];
            let resolvedPath = path.resolve(path.dirname(path.join(__dirname, file)), importPath);
            if (!resolvedPath.endsWith('.js')) resolvedPath += '.js';
            
            if (fs.existsSync(resolvedPath)) {
                results.passed.push(`  ✓ ${file} imports "${importPath}"`);
            } else {
                results.failed.push(`  ✗ ${file} imports non-existent "${importPath}" → ${resolvedPath}`);
            }
        }
    });
}

function testIconsModule() {
    console.log('\n✓ icons.js 모듈 구조 검증');
    const content = fs.readFileSync(path.join(__dirname, 'js/utils/icons.js'), 'utf8');
    
    const checks = [
        { pattern: /export const ItemIcons/, name: 'ItemIcons export' },
        { pattern: /export const EnemyIcons/, name: 'EnemyIcons export' },
        { pattern: /export const CharacterPortraits/, name: 'CharacterPortraits export' },
        { pattern: /export function getItemIcon/, name: 'getItemIcon function' },
        { pattern: /export function getEnemyIcon/, name: 'getEnemyIcon function' },
        { pattern: /export function getCharacterPortrait/, name: 'getCharacterPortrait function' }
    ];
    
    checks.forEach(check => {
        if (check.pattern.test(content)) {
            results.passed.push(`  ✓ ${check.name} defined`);
        } else {
            results.failed.push(`  ✗ ${check.name} missing`);
        }
    });
}

function testCombatCss() {
    console.log('\n✓ combat.css 애니메이션 검증');
    const content = fs.readFileSync(path.join(__dirname, 'css/combat.css'), 'utf8');
    
    const animations = ['playerAttack', 'playerHit', 'enemyAttack', 'enemyHit'];
    animations.forEach(anim => {
        if (content.includes(`@keyframes ${anim}`)) {
            results.passed.push(`  ✓ @keyframes ${anim} defined`);
        } else {
            results.failed.push(`  ✗ @keyframes ${anim} missing`);
        }
    });
    
    const classes = ['.player-character', '.enemy-character', '.player-portrait', '.enemy-portrait'];
    classes.forEach(cls => {
        if (content.includes(cls)) {
            results.passed.push(`  ✓ CSS class ${cls} defined`);
        } else {
            results.failed.push(`  ✗ CSS class ${cls} missing`);
        }
    });
}

function testMainJs() {
    console.log('\n✓ main.js 함수 검증');
    const content = fs.readFileSync(path.join(__dirname, 'js/main.js'), 'utf8');
    
    const functions = ['renderInventory'];
    functions.forEach(func => {
        if (content.includes(`function ${func}`) || content.includes(`const ${func} =`)) {
            results.passed.push(`  ✓ ${func} function defined`);
        } else {
            results.failed.push(`  ✗ ${func} function missing`);
        }
    });
}

function testCombatJs() {
    console.log('\n✓ combat.js 함수 검증');
    const content = fs.readFileSync(path.join(__dirname, 'js/engine/combat.js'), 'utf8');
    
    // renderCombat 함수가 포트레이트 렌더링을 하는지 확인
    if (content.includes('getCharacterPortrait') && content.includes('playerPortrait')) {
        results.passed.push(`  ✓ Player portrait rendering implemented`);
    } else {
        results.failed.push(`  ✗ Player portrait rendering missing`);
    }
    
    if (content.includes('getEnemyIcon') && content.includes('enemyIcon')) {
        results.passed.push(`  ✓ Enemy icon rendering implemented`);
    } else {
        results.failed.push(`  ✗ Enemy icon rendering missing`);
    }
}

function testHtmlStructure() {
    console.log('\n✓ index.html 구조 검증');
    const content = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    
    const elements = [
        { id: 'inventory-bar', name: 'Inventory bar' },
        { id: 'player-combat-pos', name: 'Player combat position' },
        { id: 'enemy-combat-pos', name: 'Enemy combat position' },
        { id: 'skill-cards', name: 'Skill cards container' },
        { id: 'settings-view', name: 'Settings view' }
    ];
    
    elements.forEach(el => {
        if (content.includes(`id="${el.id}"`) || content.includes(`id='${el.id}'`)) {
            results.passed.push(`  ✓ HTML element #${el.id} exists`);
        } else {
            results.failed.push(`  ✗ HTML element #${el.id} missing`);
        }
    });
}

function testGameDataCrossRef() {
    console.log('\n✓ data/*.json 교차 참조 검증');
    const readJson = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, 'data', name), 'utf8'));
    const failedBefore = results.failed.length;

    let chars;
    let skills;
    let items;
    let events;
    try {
        chars = readJson('characters.json');
        skills = readJson('skills.json');
        items = readJson('items.json');
        events = readJson('events.json');
    } catch (e) {
        results.failed.push(`  ✗ JSON 로드 실패: ${e.message}`);
        return;
    }

    for (const [cid, c] of Object.entries(chars)) {
        const need = [c.basicSkill, ...(c.skills || []), 'flee'];
        for (const sid of need) {
            if (sid && !skills[sid]) {
                results.failed.push(`  ✗ 캐릭터 ${cid}: skills.json에 없는 스킬 "${sid}"`);
            }
        }
    }

    function checkEventOptions(options, ctx) {
        if (!options) return;
        for (const opt of options) {
            const eff = opt.effect;
            if (eff?.item && !items[eff.item]) {
                results.failed.push(`  ✗ ${ctx}: items.json에 없는 item "${eff.item}"`);
            }
            if (eff?.type === 'event' && eff.next && !events.events?.[eff.next]) {
                results.failed.push(`  ✗ ${ctx}: events.events에 없는 next "${eff.next}"`);
            }
        }
    }

    for (const sn of Object.values(events.start_nodes || {})) {
        checkEventOptions(sn.options, `start_nodes/${sn.id || '?'}`);
    }
    for (const [eid, ev] of Object.entries(events.events || {})) {
        checkEventOptions(ev.options, `events/${eid}`);
    }

    if (results.failed.length === failedBefore) {
        results.passed.push('  ✓ characters ↔ skills, events ↔ items/next 참조 일치');
    }
}

// 모든 테스트 실행
try {
    console.log('🧪 천타버스 어드벤처 - 게임 코드 검증\n' + '='.repeat(50));
    
    testImports();
    testIconsModule();
    testCombatCss();
    testMainJs();
    testCombatJs();
    testHtmlStructure();
    testGameDataCrossRef();
    
    // 결과 출력
    console.log('\n' + '='.repeat(50));
    console.log(`\n✅ 통과: ${results.passed.length}`);
    console.log(`❌ 실패: ${results.failed.length}`);
    console.log(`⚠️  경고: ${results.warnings.length}`);
    
    if (results.failed.length > 0) {
        console.log('\n⚠️  실패한 검증:');
        results.failed.forEach(fail => console.log(fail));
    }
    
    if (results.warnings.length > 0) {
        console.log('\n⚠️  경고:');
        results.warnings.forEach(warn => console.log(warn));
    }
    
    console.log('\n✨ 검증 완료!');
    process.exit(results.failed.length > 0 ? 1 : 0);
    
} catch (error) {
    console.error('❌ 검증 오류:', error.message);
    process.exit(1);
}
