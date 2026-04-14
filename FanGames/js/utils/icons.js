/**
 * 게임 아이콘 관리 모듈
 * 아이템, 캐릭터, 적 등의 아이콘을 중앙에서 관리
 */

export const ItemIcons = {
    // 공격 아이템
    sword: { emoji: '⚔️', color: '#e74c3c', name: '검' },
    crossbow: { emoji: '🏹', color: '#d35400', name: '석궁' },
    axe: { emoji: '🪓', color: '#c0392b', name: '도끼' },
    
    // 방어 아이템
    shield: { emoji: '🛡️', color: '#3498db', name: '방패' },
    armor: { emoji: '🦾', color: '#2c3e50', name: '갑옷' },
    ring: { emoji: '💍', color: '#f39c12', name: '반지' },
    
    // 회복 아이템
    potion: { emoji: '🧪', color: '#e91e63', name: '포션' },
    mana: { emoji: '✨', color: '#9b59b6', name: '마나수정' },
    herb: { emoji: '🌿', color: '#27ae60', name: '약초' },
    
    key: { emoji: '🗝️', color: '#bdc3c7', name: '열쇠' },
    // 특수 아이템
    coin: { emoji: '🪙', color: '#f1c40f', name: '금화' },
    scroll: { emoji: '📜', color: '#95a5a6', name: '주문서' },
    gem: { emoji: '💎', color: '#1abc9c', name: '보석' },
    
    // 기본값 (정의되지 않은 아이템)
    default: { emoji: '📦', color: '#7f8c8d', name: '아이템' }
};

/**
 * 아이템 타입별 아이콘 반환
 * @param {string} itemType - 아이템 타입 (sword, shield, potion 등)
 * @returns {object} { emoji, color, name }
 */
export function getItemIcon(itemType) {
    return ItemIcons[itemType] || ItemIcons.default;
}

// 적 캐릭터 아이콘
export const EnemyIcons = {
    patrol: {
        name: '순찰병',
        emoji: '🪖',
        color: '#7f8c8d',
        description: '하급 순찰 병사'
    },
    guard: {
        name: '차원 경비병',
        emoji: '🤖',
        color: '#34495e',
        description: '기본 경비병'
    },
    elite: {
        name: '정예 병사',
        emoji: '🥷',
        color: '#e74c3c',
        description: '강화된 정예 병사'
    },
    void_entity: {
        name: '공허의 존재',
        emoji: '👾',
        color: '#9b59b6',
        description: '차원 균열에서 태어난 존재'
    },
    dimension_breaker: {
        name: '차원 파괴자',
        emoji: '💀',
        color: '#c0392b',
        description: '차원을 부수는 강력한 개체'
    },
    boss: {
        name: '차원의 지배자',
        emoji: '👹',
        color: '#8b0000',
        description: '최종 보스'
    },
    miniboss: {
        name: '미니보스',
        emoji: '👿',
        color: '#c0392b',
        description: '중간 보스'
    }
};

/**
 * 적 타입별 아이콘 반환
 * @param {string} enemyType - 적 타입 (guard, elite, boss 등)
 * @returns {object} { name, emoji, color, description }
 */
export function getEnemyIcon(enemyType) {
    return EnemyIcons[enemyType] || EnemyIcons.guard;
}

// 캐릭터 포트레이트 아이콘
export const CharacterPortraits = {
    chunyang: { emoji: '🦁', name: '천양', color: '#d4af37' },
    kyaang: { emoji: '🧛', name: '캬앙', color: '#e74c3c' },
    pani: { emoji: '👩‍🔬', name: '파니', color: '#3498db' },
    madaom: { emoji: '🦊', name: '마다옴', color: '#9b59b6' },
    munmomo: { emoji: '🐱', name: '문모모', color: '#1abc9c' },
    nanamun: { emoji: '🌙', name: '나나문', color: '#a29bfe' },
    hanaming: { emoji: '💎', name: '한아밍', color: '#ecf0f1' },
    imhaming: { emoji: '🔧', name: '임하밍', color: '#e67e22' },
    kimwello: { emoji: '💪', name: '김웰로', color: '#2ecc71' },
    dalta: { emoji: '👑', name: '달타', color: '#f1c40f' },
    mocab: { emoji: '🎤', name: '모카:b', color: '#ff7675' },
    kapu: { emoji: '🐺', name: '카푸', color: '#7f8c8d' }
};

/**
 * 캐릭터별 포트레이트 반환
 * @param {string} characterId - 캐릭터 ID
 * @returns {object} { emoji, name, color }
 */
export function getCharacterPortrait(characterId) {
    return CharacterPortraits[characterId] || { emoji: '❓', name: '미정', color: '#95a5a6' };
}

// SVG 기반 경비병 아이콘 생성기
export function generateGuardSVG(size = 32, color = '#34495e') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
        <!-- 몸 -->
        <rect x="8" y="14" width="16" height="14" fill="${color}" rx="2"/>
        <!-- 팔 -->
        <rect x="4" y="16" width="4" height="8" fill="${color}"/>
        <rect x="24" y="16" width="4" height="8" fill="${color}"/>
        <!-- 목 -->
        <rect x="12" y="12" width="8" height="4" fill="${color}"/>
        <!-- 머리 -->
        <circle cx="16" cy="8" r="5" fill="${color}"/>
        <!-- 눈 -->
        <circle cx="13" cy="7" r="1" fill="#ecf0f1"/>
        <circle cx="19" cy="7" r="1" fill="#ecf0f1"/>
    </svg>`;
}

// SVG 기반 보스 아이콘 생성기
export function generateBossSVG(size = 48, color = '#8b0000') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
        <!-- 몸 -->
        <rect x="12" y="20" width="24" height="20" fill="${color}" rx="3"/>
        <!-- 팔 (더 크게) -->
        <rect x="4" y="22" width="6" height="12" fill="${color}"/>
        <rect x="38" y="22" width="6" height="12" fill="${color}"/>
        <!-- 목 -->
        <rect x="16" y="16" width="16" height="6" fill="${color}"/>
        <!-- 머리 -->
        <circle cx="24" cy="10" r="7" fill="${color}"/>
        <!-- 눈 (악마 같은 분위기) -->
        <circle cx="18" cy="8" r="2" fill="#ff6b6b"/>
        <circle cx="30" cy="8" r="2" fill="#ff6b6b"/>
        <!-- 입 -->
        <path d="M 20 12 Q 24 14 28 12" stroke="#ff6b6b" stroke-width="1" fill="none"/>
    </svg>`;
}
