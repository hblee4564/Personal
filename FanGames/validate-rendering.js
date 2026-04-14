/**
 * 게임 렌더링 검증 스크립트
 * Node.js 환경에서 HTML/CSS/JS 구조 검증
 */

const fs = require('fs');
const path = require('path');

console.log('\n' + '='.repeat(60));
console.log('🎮 천타버스 어드벤처 - 렌더링 검증 시작');
console.log('='.repeat(60) + '\n');

const gamePath = __dirname;

// 1. 파일 존재 확인
console.log('📋 필수 파일 확인:');
const essentialFiles = [
    'index.html',
    'browser-test.html',
    'js/main.js',
    'js/state.js',
    'js/utils/icons.js',
    'js/engine/combat.js',
    'css/main.css',
    'css/ui.css',
    'css/combat.css',
    'data/characters.json',
    'data/skills.json'
];

essentialFiles.forEach(file => {
    const filePath = path.join(gamePath, file);
    if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        console.log(`  ✅ ${file.padEnd(30)} (${stats.size} bytes)`);
    } else {
        console.log(`  ❌ ${file.padEnd(30)} (없음)`);
    }
});

// 2. HTML 구조 검증
console.log('\n📄 HTML 요소 검증:');
const htmlContent = fs.readFileSync(path.join(gamePath, 'index.html'), 'utf-8');
const htmlElements = {
    'id="inventory-bar"': 'inventory-bar',
    'id="item-slots"': 'item-slots',
    'id="player-combat-pos"': 'player-combat-pos',
    'id="enemy-combat-pos"': 'enemy-combat-pos',
    'id="skill-cards"': 'skill-cards',
    'id="status-bar"': 'status-bar',
    'id="combat-view"': 'combat-view',
    'id="game-container"': 'game-container'
};

Object.entries(htmlElements).forEach(([search, name]) => {
    if (htmlContent.includes(search)) {
        console.log(`  ✅ #${name}`);
    } else {
        console.log(`  ❌ #${name} (없음)`);
    }
});

// 3. CSS 클래스 검증
console.log('\n🎨 CSS 클래스 검증:');
const uiCssContent = fs.readFileSync(path.join(gamePath, 'css/ui.css'), 'utf-8');
const combatCssContent = fs.readFileSync(path.join(gamePath, 'css/combat.css'), 'utf-8');
const allCssContent = uiCssContent + combatCssContent;

const cssClasses = [
    '.slot',
    '.filled',
    '.empty',
    '.item-slots',
    '.item-tooltip',
    '.item-count-badge',
    '.player-character',
    '.enemy-character',
    '.player-portrait',
    '.enemy-portrait'
];

cssClasses.forEach(cls => {
    if (allCssContent.includes(cls)) {
        console.log(`  ✅ ${cls}`);
    } else {
        console.log(`  ❌ ${cls} (정의 없음)`);
    }
});

// 4. CSS 애니메이션 검증
console.log('\n✨ CSS 애니메이션 검증:');
const animations = [
    '@keyframes playerAttack',
    '@keyframes playerHit',
    '@keyframes enemyAttack',
    '@keyframes enemyHit'
];

animations.forEach(anim => {
    if (allCssContent.includes(anim)) {
        console.log(`  ✅ ${anim}`);
    } else {
        console.log(`  ❌ ${anim} (정의 없음)`);
    }
});

// 5. JavaScript 함수 검증
console.log('\n⚙️  JavaScript 함수 검증:');
const mainJsContent = fs.readFileSync(path.join(gamePath, 'js/main.js'), 'utf-8');
const jsFunctions = [
    { pattern: /function renderInventory/, name: 'renderInventory' },
    { pattern: /function updateUIFromState/, name: 'updateUIFromState' },
    { pattern: /function init/, name: 'init' },
    { pattern: /function switchView/, name: 'switchView' },
    { pattern: /window\.addEventListener\('stateUpdate'/, name: 'stateUpdate 리스너' }
];

jsFunctions.forEach(func => {
    if (func.pattern.test(mainJsContent)) {
        console.log(`  ✅ ${func.name}`);
    } else {
        console.log(`  ❌ ${func.name} (정의 없음)`);
    }
});

// 6. 모듈 import 검증
console.log('\n📦 모듈 Import 검증:');
const combatJsContent = fs.readFileSync(path.join(gamePath, 'js/engine/combat.js'), 'utf-8');

const imports = [
    { pattern: /import.*getCharacterPortrait/, name: 'getCharacterPortrait in combat.js' },
    { pattern: /import.*getEnemyIcon/, name: 'getEnemyIcon in combat.js' },
    { pattern: /import.*getItemIcon/, file: mainJsContent, name: 'getItemIcon in main.js' },
    { pattern: /import.*getCharacterPortrait/, file: mainJsContent, name: 'getCharacterPortrait in main.js' }
];

imports.forEach(imp => {
    const content = imp.file || combatJsContent;
    if (imp.pattern.test(content)) {
        console.log(`  ✅ ${imp.name}`);
    } else {
        console.log(`  ❌ ${imp.name}`);
    }
});

// 7. 데이터 파일 검증
console.log('\n📊 데이터 파일 검증:');
try {
    const charsJson = JSON.parse(fs.readFileSync(path.join(gamePath, 'data/characters.json'), 'utf-8'));
    console.log(`  ✅ characters.json (${Object.keys(charsJson).length}명 캐릭터)`);
} catch (e) {
    console.log(`  ❌ characters.json (JSON 파싱 오류)`);
}

try {
    const skillsJson = JSON.parse(fs.readFileSync(path.join(gamePath, 'data/skills.json'), 'utf-8'));
    console.log(`  ✅ skills.json (${Object.keys(skillsJson).length}개 스킬)`);
} catch (e) {
    console.log(`  ❌ skills.json (JSON 파싱 오류)`);
}

// 최종 요약
console.log('\n' + '='.repeat(60));
console.log('✅ 렌더링 검증 완료!\n');
console.log('📝 다음 단계:');
console.log('  1. 브라우저에서 index.html 또는 browser-test.html 열기');
console.log('  2. 개발자 도구(F12) → Console에서 로그 확인');
console.log('  3. 게임 시작 버튼 클릭하여 UI 렌더링 확인\n');
console.log('='.repeat(60) + '\n');
