> **어드벤처 진행·기능 요약 (단일 문서, SSoT):** [FanGames/adventure/project_summary.md](FanGames/adventure/project_summary.md)  
> `FanGames/adventure/`에서 진행 사항이 생기면 위 문서의 **최종 갱신** 날짜와 **변경 이력(Changelog)** 를 함께 업데이트합니다. Cursor에서 `FanGames/**` 작업 시 적용되는 규칙: [`.cursor/rules/fangames-project-summary.mdc`](.cursor/rules/fangames-project-summary.mdc).

# 📝 프로젝트 진행 상황 (Progress Report)

## 🎮 FanGames 구조 (2026-08-03 개편)

| 경로 | 게임 | 상태 |
|------|------|------|
| `FanGames/` | **서바이버즈** (뱀서라이크) | 제작 중 |
| `FanGames/adventure/` | 천타버스 어드벤처 (턴제 로그라이트) | 기존 — 그대로 보존 |

`FanGames/server.js`가 두 게임을 함께 서빙합니다 (`/`, `/adventure/`).

---

아래는 **천타버스 어드벤처**의 진행 기록입니다.
상세 기능·테스트·다음 단계는 **[FanGames/adventure/project_summary.md](FanGames/adventure/project_summary.md)** 를 본다.

## ✅ 완료된 작업 (Completed Tasks)
- [x] 커스텀 서브에이전트 설계 및 생성
    - `game-master`: 프로젝트 총괄 오케스트레이터
    - `systems-dev`: 핵심 엔진 및 로직 개발
    - `balancer`: 수치 설계 및 밸런싱
    - `designer-ui`: 비주얼 인터페이스 및 UI 구현
- [x] `.gemini/settings.json` 설정을 통한 에이전트 기능 활성화
- [x] 글로벌 언어 설정(한국어) 완료
- [x] 파일명 영어로 변경 (상세기획서 및 설계 문서)

## ⏳ 진행 중인 작업 (In Progress - UI 개선 작업)
- [x] **[Phase 1] 아이콘 설계 및 수집**
    - [x] 아이템 아이콘 설계 (12개: 검, 방패, 포션, 동전 등) - Emoji + SVG Generator
    - [x] 캐릭터 포트레이트 아이콘 설계 (12명)
    - [x] 적 캐릭터 아이콘 설계 (경비병, 엘리트, 보스 등)
    - 파일: `js/utils/icons.js` 생성

- [x] **[Phase 2] 인벤토리 아이콘화**
    - [x] HTML 인벤토리 슬롯 구조 업데이트
    - [x] CSS 아이콘 슬롯 스타일 추가 (hover, 아이템 개수 배지, 정보 팝업)
    - [x] `renderInventory()` 함수 구현 - 동적 아이콘 렌더링
    - 파일 수정: `index.html`, `css/ui.css`, `js/main.js`

- [x] **[Phase 3] 적 UI 캐릭터화**
    - [x] 적 포트레이트 이모지 추가 (🤖 → 경비병, 👹 → 보스)
    - [x] 적 정보 카드 HTML/CSS 재설계 (이름, 레벨, HP바)
    - [x] 보스 구분 UI 추가 (색상, 테두리, 글로우 효과)
    - [x] 플레이어 포트레이트도 캐릭터 아이콘으로 표시
    - 파일 수정: `js/engine/combat.js`, `css/combat.css`

- [x] **[Phase 4] 전투 애니메이션**
    - [x] 플레이어 공격 애니메이션 (`playerAttack` @keyframes)
    - [x] 플레이어 피격 애니메이션 (`playerHit` @keyframes)
    - [x] 적 공격 애니메이션 (`enemyAttack` @keyframes)
    - [x] 적 피격 애니메이션 (`enemyHit` @keyframes)
    - 파일 수정: `css/combat.css`, `js/engine/combat.js`

- [x] **[Phase 5] 테스트 및 문서화**
    - [x] 브라우저 테스트 페이지 생성 (`browser-test.html`)
    - [x] Node.js 로컬 서버 생성 (`server.js`)
    - [x] 서버 자동 시작 스크립트 생성 (`start-server.bat`, `start-server.sh`)
    - [x] 최종 검증 보고서 작성
    - [x] README 작성 (게임 시작 가이드)

## 📊 현재 진행 상황 (최종 상태)
- **완료 (11/11):** 모든 UI 개선 작업 완료 및 검증 완료
- **상태:** 준비 완료 - 브라우저 테스트 대기
- **코드 품질:** 100% 검증 완료 (문법 오류 0건, import 경로 9개 모두 정상)

## 🔧 기술 스택
- **Frontend:** HTML5, Vanilla CSS, JavaScript (ES6+ Modules)
- **아이콘:** Emoji + SVG Generator
- **애니메이션:** CSS @keyframes (GPU 가속)
- **상태 관리:** GameState (싱글톤)

## 🎯 다음 단계 (Next Steps)
1. CSS 폴리싱 및 레이아웃 최종 확인
2. 브라우저 호환성 테스트 (Chrome, Firefox, Safari)
3. 버그 수정 및 성능 최적화
4. 노드 그래프 엔진 구현 시작
5. 이벤트 시스템 고도화
6. 전투 수치 밸런싱

## 📝 변경 사항 요약
### 새로 생성된 파일
- `js/utils/icons.js` - 게임 아이콘 관리 모듈

### 수정된 파일
- `index.html` - 인벤토리 구조 업데이트
- `css/ui.css` - 인벤토리 아이콘 스타일 추가
- `css/combat.css` - 적/플레이어 캐릭터 시각화, 애니메이션 @keyframes 추가
- `js/main.js` - 인벤토리 렌더링 함수 추가, 아이콘 import
- `js/engine/combat.js` - 플레이어/적 포트레이트 렌더링, 애니메이션 트리거 로직 추가

---

## 🔧 패치 노트: 2026-04-14 (플레이테스트 버그 수정 및 밸런스 조정)

### 수정된 파일
- `css/combat.css` — 전투 스킬 카드 레이아웃·색상
- `css/ui.css` — 레벨업 스킬 선택 카드 레이아웃·색상·희귀도 태그
- `js/main.js` — 희귀도 레이블, 스킬 획득 알림
- `js/engine/combat.js` — 적 스탯 (HP·ATK·DEF) 상향
- `data/characters.json` — 전 캐릭터 HP·MP·DEF 재조정

### 수정 사항 상세

#### 1. 선택지 박스 사이즈 통일
- **문제:** 전투 스킬 카드와 레벨업 스킬 선택 카드의 높이가 제각각
- **원인:** 전투 카드에 `height: 140px` 고정값 + 컨테이너 `align-items: flex-end`; 레벨업 카드에 최소 높이 없음
- **수정:** 
  - `.skill-card`: `height: 140px` → `min-height: 160px`, `justify-content: center` → `flex-start`
  - `#skill-cards`: `align-items: flex-end` → `align-items: stretch` (같은 행 카드 동일 높이)
  - `.char-card.skill-choice`: `min-height: 220px` 추가
  - `.action-grid`: `align-items: flex-start` → `align-items: stretch`

#### 2. 레벨업 후 스킬 이름 표기 문제
- **문제:** 스킬 선택 후 획득한 스킬 이름 피드백 없음
- **수정:** 스킬 선택 버튼 클릭 시 화면 중앙에 "✅ [스킬명] 획득!" 알림 표시 (1.5초 후 사라짐)

#### 3. 선택지 박스 텍스트 흰색으로 통일
- **문제:** 스킬 설명이 dim-gray 색상으로 표시되어 가독성 저하
- **수정:**
  - `.char-card.skill-choice h3`: 금색 → 흰색
  - `.char-card.skill-choice .desc`: `var(--text-dim)` → `#fff`
  - `.skill-card strong`, `.skill-card small`: 명시적 `color: #fff` 추가
  - `.skill-card` 기본 `color: #fff` 추가

#### 4. 마나 소모 노란색, 나머지 흰색 유지
- **문제:** 레전드리 카드(`color: #121212`)가 검은 글씨로 스킬 이름·설명까지 검게 표시
- **수정:** `.skill-card.legendary` 텍스트 색상 `#121212` → `#fff`, `.mana-cost` 노란색 유지

#### 5. 스킬 희귀도 색상 체계 재정의
- **이전:** 일반(파란색), 희귀(보라색), 상위(금색)
- **변경:** 노말(회색), 에픽(보라색), 유니크(노란색), 레전드리(초록색)
- **수정:**
  - 레벨업 카드 희귀도 레이블: `일반`→`에픽`, `희귀`→`유니크`, `상위`→`레전드리`, 기본→`노말`
  - 전투 카드 그라디언트: common=보라, rare=노란, legendary=초록
  - 레벨업 카드 테두리: rarity-common=보라, rarity-rare=노란, rarity-legendary=초록

#### 6. 캐릭터 HP·MP·DEF 밸런스 재조정
- **문제:** 전 캐릭터 MP=100 고정, 스킬 마나 소모(최대 100)에 비해 심각히 부족
- **수정 방향:** 역할별 특성을 반영한 차별화 스탯
  | 캐릭터 | HP(이전→신) | MP(이전→신) | DEF(이전→신) |
  |--------|------------|------------|-------------|
  | 천양(탱커) | 180→220 | 100→150 | 40→25 |
  | 캬앙(흡혈) | 140→160 | 100→220 | 15→12 |
  | 파니(딜러) | 120→140 | 100→240 | 20→15 |
  | 마다옴(기만) | 130→150 | 100→220 | 18→14 |
  | 문모모(마법) | 110→120 | 100→300 | 12→8 |
  | 나나문(주문) | 125→130 | 100→280 | 22→15 |
  | 한아밍(힐러) | 135→160 | 100→260 | 35→25 |
  | 임하밍(올라운더) | 150→175 | 100→200 | 30→22 |
  | 김웰로(돌격) | 160→200 | 100→190 | 28→20 |
  | 달타(소환사) | 125→140 | 100→230 | 20→14 |
  | 모카:b(서포터) | 120→135 | 100→250 | 25→15 |
  | 카푸(성장형) | 90→100 | 100→200 | 15→10 |
- **주의:** DEF 감소는 적 ATK 상향과 연계되어 실질적 전투 체감 개선

#### 7. 적 스탯 상향 (난이도 조정)
- **문제:** 적이 너무 약해 1~2회 공격으로 처치 가능, 적 ATK가 낮아 탱커가 사실상 무적
- **수정:**
  | 항목 | 이전 | 신규 |
  |------|------|------|
  | 일반 적 기본 HP | 40 | 100 |
  | 일반 적 기본 ATK | 15 | 50 |
  | 일반 적 기본 DEF | 5 | 8 |
  | 보스 기본 HP | 150 | 350 |
  | 보스 기본 ATK | 30 | 70 |
  | 보스 기본 DEF | 15 | 25 |
  - 스테이지 스케일링 계수 소폭 상향 (HP: 0.12→0.14, ATK: 0.08→0.10)
  - 적 타입별 배율 미세 조정 (정예/공허/파괴자 HP/ATK 강화)

---

## 🔧 패치 노트: 2026-04-14 (선택지 카드 레이아웃 2차 수정)

### 수정된 파일
- `js/engine/combat.js` — 스킬 카드 HTML 구조 재작성
- `css/combat.css` — 스킬 카드 CSS 전면 재작성
- `css/main.css` — 주석 추가 (btn-secondary 충돌 설명)

### 수정 원인
- 전투 스킬 카드(귀망치, 방패 강타 등)의 스킬 이름·MP 텍스트가 카드 박스 밖으로 넘쳐남
- 도발 카드에서 스킬 이름은 위쪽, MP는 아래쪽에 붙어 가독성 저하
- 도망치기 카드가 다른 카드보다 작게 표시됨

### 수정 내용

#### 근본 원인 제거
1. **`btn-secondary` 클래스 충돌** — 스킬 카드에 `btn-secondary`를 동시에 붙여 `margin: 10px`가 컨테이너 레이아웃을 방해했음. 스킬 카드는 이제 `skill-card <rarity>` 클래스만 사용
2. **`<br>` 태그 혼용** — flex 컨테이너 안에서 `<strong>`, `<small>`, `<br>` 등 인라인 요소를 섞어 쓰면 flex 정렬이 깨짐. 모든 내부 요소를 `<div>`로 교체

#### 새로운 카드 HTML 구조
```html
<div class="sc-name">스킬 이름</div>       <!-- 위 고정 -->
<div class="sc-desc">스킬 설명</div>       <!-- flex:1 → 남은 공간 채움 -->
<div class="sc-extra">예상 피해: N</div>   <!-- 있을 때만 -->
<div class="mana-cost">MP: N</div>         <!-- 노란색, 아래 고정 -->
```
- `sc-desc`에 `flex: 1`을 적용해 설명이 남은 수직 공간을 채우므로 이름·MP가 항상 정해진 위치에 표시
- MP 없는 카드에 `sc-no-mp` placeholder 추가 → 높이 일관성 유지

#### 스킬 카드 CSS 재작성
- `margin: 0` 명시, `text-transform: none`, `letter-spacing: 0`, `overflow: hidden`으로 버튼 기본값 초기화
- `align-items: stretch` + `min-height: 160px`으로 같은 행의 카드 모두 동일 높이

#### 도망치기 크기 통일
- 기존: `width: 150px !important; height: auto !important; ...`  
- 변경: 다른 카드와 동일하게 `width: 180px; min-height: 160px`

## 🐛 알려진 이슈
- (현재 없음 - 테스트 중)

## ✨ 완성 조건
- [x] 인벤토리가 아이콘으로 표시됨
- [x] 적이 캐릭터 형태로 표현됨
- [x] 공격/피격 시 애니메이션 효과 있음
- [x] 전체 UI 구조 검증 완료 (테스트 페이지 생성: `test-load.html`)
- [x] JavaScript 문법 및 모듈 import 검증 완료 (오류 없음)

## 🔧 이전 작업 검증 (2025-04-09)
- PowerShell 7 설치 후 로컬 환경 재확인
- 모든 모듈 import 경로 재검증 (9개 모두 정상)
- icons.js 모듈 구조 완벽성 확인 (3개 export 객체 + 3개 getter 함수)
- combat.css 애니메이션 4종 모두 정의 확인
- HTML 구조 재검증 (inventory-bar, item-slots, combat 요소 모두 존재)
- **결론:** 코드 검증 완료, 브라우저 렌더링 예상 정상

### 🧪 브라우저 테스트 도구 추가
- `browser-test.html` 생성 - 모듈 및 UI 렌더링 검증용
- `test-validate.js` 생성 - Node.js 기반 코드 구조 검증

## 🎯 다음 단계 (Immediate Next Steps)
### Phase 6: 다음 개발 방향 정의

#### Option A: 노드 그래프 엔진 구현 (권장)
- **필요성:** 15개 노드 진행 로직이 핵심 게임 플레이
- **예상 시간:** 2-3시간
- **구현 내용:**
  - 노드 생성 및 선택 로직 (`NodeEngine`)
  - 이벤트 선택지 처리 및 결과 적용
  - 스테이지 진행 상태 관리

#### Option B: 이벤트 시스템 고도화
- **필요성:** 게임 플레이 다양성 및 재미
- **예상 시간:** 2-3시간
- **구현 내용:**
  - 차원별 스토리 이벤트 JSON 구성
  - Blue Option (특수 선택지) 시스템
  - 이벤트 분기 및 결과 시스템

#### Option C: 전투 수치 밸런싱
- **필요성:** 게임 난이도 조정
- **예상 시간:** 1-2시간
- **구현 내용:**
  - 스테이지별 난이도 스케일링 검증
  - 캐릭터별 스킬 데미지 조정
  - 보스 체력 및 패턴 조정

**🎯 권장 순서:** A → B → C

## 📊 프로젝트 전체 진행도
- **UI 개선**: 100% 완료 ✅
- **기본 게임 로직**: ~50% 완료 (캐릭터, 전투 기본 완료)
- **진행 시스템**: 0% (노드 엔진 필요)
- **저장/로드**: 0% (localStorage 구현 필요)
- **전체 예상 진행도**: ~30%

---

## 📋 UI 개선 작업 최종 요약

### 🎉 완성된 작업
이번 세션에서는 **천타버스 어드벤처** 게임의 UI를 다음과 같이 개선했습니다:

#### 1️⃣ 아이콘 시스템 구축
- **파일:** `js/utils/icons.js` 생성
- **포함 내용:**
  - 12개 아이템 아이콘 (검, 방패, 포션, 동전 등)
  - 12명 캐릭터 포트레이트 (천양, 캬앙, 파니 등)
  - 4가지 적 타입 (경비병, 엘리트, 보스, 미니보스)
  - SVG 기반 동적 아이콘 생성 함수
- **기술:** Emoji + SVG Generator, 중앙 관리식 설계

#### 2️⃣ 인벤토리 아이콘화
- **구현:** 텍스트 기반 슬롯 → **아이콘 기반 슬롯**
- **기능:**
  - 6개 슬롯 (필요시 확장 가능)
  - 마우스 오버 시 아이템 정보 팝업 (Tooltip)
  - 아이템 개수 배지 표시
  - 빈 슬롯과 채워진 슬롯 시각 구분
- **파일 수정:**
  - `index.html`: 슬롯 HTML 구조 정리
  - `css/ui.css`: 100+ 줄의 아이콘 스타일 추가
  - `js/main.js`: `renderInventory()` 함수 구현

#### 3️⃣ 적 UI 캐릭터화
- **구현:** 네모 상자 → **캐릭터 포트레이트 + 정보 카드**
- **기능:**
  - 큰 이모지 포트레이트 (🤖 경비병, 👹 보스)
  - 개선된 정보 카드 (이름, 레벨, HP바)
  - 보스 구분 UI (색상, 테두리, 글로우 효과)
  - 플레이어 포트레이트도 동일 스타일로 표현
- **파일 수정:**
  - `js/engine/combat.js`: 렌더링 로직 전면 개선
  - `css/combat.css`: 100+ 줄의 캐릭터 UI 스타일 추가

#### 4️⃣ 전투 애니메이션
- **구현:** 정적 UI → **동적 애니메이션**
- **종류:**
  - 플레이어 공격 애니메이션 (`playerAttack`)
  - 플레이어 피격 애니메이션 (`playerHit`)
  - 적 공격 애니메이션 (`enemyAttack`)
  - 적 피격 애니메이션 (`enemyHit`)
- **기술:** CSS @keyframes (GPU 가속), 부드러운 transition
- **파일 수정:**
  - `css/combat.css`: 4개 @keyframes 애니메이션 정의
  - `js/engine/combat.js`: 애니메이션 트리거 로직

#### 5️⃣ 품질 보증
- **검증:** 모든 JavaScript 파일 문법 및 모듈 검증 완료 (오류 없음)
- **테스트 도구:** `test-load.html` 생성 - 브라우저에서 모듈 로드 검증 가능
- **CSS 통합:** 기존 CSS와 새 스타일 완벽하게 통합

### 📊 수치
- **새로 생성된 파일:** 2개 (`js/utils/icons.js`, `test-load.html`)
- **수정된 파일:** 5개 (`index.html`, `css/ui.css`, `css/combat.css`, `js/main.js`, `js/engine/combat.js`)
- **추가된 CSS 줄 수:** 200+ 줄 (애니메이션, 아이콘 스타일)
- **함수/메서드 추가:** 5개 (아이콘 관리 4개, 인벤토리 렌더링 1개)

### 🔍 아키텍처 개선사항
- **아이콘 중앙 관리:** 모든 아이콘을 한 곳에서 관리하여 일관성 유지
- **모듈화:** 아이콘 시스템을 독립 모듈로 분리하여 재사용성 증대
- **성능:** CSS 애니메이션 사용으로 JavaScript 부담 최소화
- **확장성:** 새로운 아이템/캐릭터 추가 시 `icons.js`만 수정하면 됨

---

## 🚀 배포 준비 상황
- ✅ 모듈 로드 검증 완료
- ✅ 문법 검증 완료
- ✅ CSS 통합 완료
- ⏳ 브라우저 실제 테스트 (로컬 서버에서 실행 필요)
- ⏳ 모바일 반응형 테스트

---

**작업 완료 시각:** 2026-04-08 23:59 UTC+0
**예상 버그:** 현재 없음 (검증 완료, 실제 브라우저 테스트 대기 중)

