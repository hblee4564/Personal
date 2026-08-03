# 천타버스 어드벤처 — 통합 요약·진행 문서

게임 **기능·진행·검증 상태**의 단일 요약본(SSoT)입니다.  
과거에 흩어져 있던 테스트/완료 보고서들은 정리되어 본 문서로 흡수되었으며, **구버전 요약 MD 파일은 삭제**되었습니다.

**관련:** 워크플로 체크리스트는 저장소 루트 [PROGRESS.md](../PROGRESS.md) — 상단에 본 문서 링크가 있습니다.  
**기획 상세:** [chuntaverse-adventure-detailed-plan.md](./chuntaverse-adventure-detailed-plan.md)

**최종 갱신:** 2026-04-10

**유지보수(에이전트·개발자):** `FanGames/`에서 진행 사항이 생기면 **이 파일을 같은 커밋/세션에서 갱신**한다. [`.cursor/rules/fangames-project-summary.mdc`](../.cursor/rules/fangames-project-summary.mdc) 참고.

---

## 변경 이력 (Changelog)

| 날짜 | 요약 |
|------|------|
| 2026-04-10 | 캐릭터 선택 화면 `main` 스크롤·`scrollIntoView`로 탐험 시작 버튼 노출 수정. 차원 표기명 변경(균열 수도·탄환 구역-7), favicon 추가. |
| 2026-04-09 | `gainExp` 다중 레벨업 + `run.pendingSkillPicks`로 스킬 선택 연속 처리. `test-validate.js`에 JSON 교차 검증. 이어하기 안내 문구·설정 화면(`GameSettings`, 효과음/BGM/텍스트 속도 저장). |
| 2026-04-09 | 구버전 요약 MD 삭제, 본 문서를 `project_summary.md`로 확정, Cursor 규칙으로 갱신 의무 명시. |
| 2026-04-09 | 이벤트 풀·Blue Option·차원 선택·3막 분기·전투 SPD/페이즈·유산 확장·이어하기·`ear_mallet` 스킬 등 반영. |
| 2026-04-09 이전 | UI/아이콘/전투 애니메이션, 노드·이벤트·유산 기본, 서버·test-validate 등 (기존 보고서 병합). |

---

## 1. 한눈에 보는 현재 상태

| 구분 | 상태 |
|------|------|
| 실행 | `node server.js` 또는 `start-server.bat` → `http://localhost:8000` (ES 모듈·`fetch` 사용으로 **HTTP 서버 권장**) |
| 캐릭터 | 12명, `data/characters.json` |
| 차원 | UI 표기 **균열 수도** / **탄환 구역-7** (데이터 ID: `chunyang_fortress`, `pani_armory`) |
| 런 구조 | 15 스테이지, `NodeEngine` 맵 생성, **12스테이지 종료 후 3막 분기**(정통·숨김·위험) |
| 전투 | 턴제, SPD 기반 선공, 보스 **페이즈(1~3)**, 숨김 경로 **약화 보스** |
| 이벤트 | 차원별 `random`/`treasure` 풀, **Blue Option**(스킬·아이템 조건), 연쇄 이벤트(`next`) |
| 유산 | 포인트·`localStorage`, **다중 업그레이드**(HP/ATK/DEF/SPD/상점 할인/성소 회복), 메타 통계(클리어·보스 등) |
| 진행 저장 | **`activeRun`** 이어하기(노드 단위; 전투 중 상세 상태는 비저장) |
| 자동 검증 | `node test-validate.js`, `node validate-rendering.js` |

---

## 2. 시간순 작업 요약 (병합)

### 2.1 UI·아이콘·전투 표현 (초기 ~ 2026-04-08 전후)

- `js/utils/icons.js`: 아이템·적·캐릭터 포트레이트 중앙 관리
- 인벤토리: 슬롯·툴팁·배지, `renderInventory()`
- 전투 UI: 플레이어/적 포트레이트, 보스 구분, CSS `@keyframes` 공격/피격 애니메이션
- 보조 도구: `browser-test.html`, `test-load.html`, `server.js`, `start-server.bat` / `.sh`, `test-validate.js`, `validate-rendering.js`

### 2.2 서버·정적 검증 (2026-04-09 전후)

- PowerShell·Node로 서버 기동, 주요 경로 HTTP 200, 자산 로드 확인
- `test-validate.js` 기준 구조 검증 통과(**현재 32항목**)

### 2.3 안정화 패치 (코드 리뷰 반영)

- 이벤트 진입 시 **이벤트 화면 전환**(`nodeEnter` → `switchView('event')`)
- 이벤트 선택 후 **비전투 시 다음 노드 진행**(`NodeEngine.moveToNext`)
- 상점 등에서 저장되는 **아이템 ID**를 인벤토리에서 **카탈로그로 해석**해 표시
- 새 런 시 **`player.items` 초기화**

### 2.4 명칭 정리

- 로마자 표기: **Chuntaverse** / `chuntaverse-adventure-detailed-plan.md` 등
- 캐릭터 ID: **chunyang** (구 cheonyang) 및 차원 키 **`chunyang_fortress`**

### 2.5 기획서 대비 대규모 기능 보강

- **이벤트**: `data/events.json` 확장, `events` / `random_pools` / `treasure_pools`, Blue Option, 협상 등 연쇄, `stat`에 `item`·`mp` 반영
- **차원 선택**: 캐릭터 선택 화면에서 차원 카드 선택 후 런 시작
- **3막 분기**: 스테이지 12 이후 정통·숨김·위험 경로에 따른 노드 덮어쓰기
- **전투**: 적 SPD, 선공 판정, 보스 페이즈 UI·AI 가중치, `weakBoss` 시 보스 약화
- **유산**: `meta`(clears, bossKills, shopVisits, skillUses), 업그레이드 종류·해금 조건, 유산 화면 UI, 상점 가격 배율·성소 회복 배율 연동
- **이어하기**: `js/utils/runSave.js`, 메인 메뉴 **이어하기**, 런 종료 시 `activeRun` 삭제

### 2.6 데이터·검증 보완

- **스킬 정의 누락 수정**: `chunyang` 기본기 `ear_mallet`을 `data/skills.json`에 추가 (캐릭터·스킬 교차 검증 통과)

---

## 3. 기술 스택·디렉터리 요약

- **클라이언트:** HTML5, CSS3, JavaScript ES Modules
- **상태:** `js/state.js` (`GameState`)
- **엔진:** `combat.js`, `event.js`, `node.js`, `legacy.js`
- **유틸:** `icons.js`, `fx.js`, `storage.js`, **`runSave.js`**
- **데이터:** `data/characters.json`, `skills.json`, `items.json`, `events.json`

---

## 4. 테스트·검증 (지금 실행 가능한 것)

```bash
cd FanGames
node test-validate.js      # import·HTML·CSS·주요 함수·data JSON 교차 참조
node validate-rendering.js   # 필수 파일·요소·CSS 클래스
```

**브라우저 E2E**는 저장소에 자동화 스크립트 없음 → 로컬에서 `index.html` 수동 확인.

---

## 5. 알려진 한계·개선 여지

- **이어하기**: 전투 턴·적 HP 등 **전투 중 스냅샷 없음** (시작 메뉴에 노드 단위 저장 안내 표시)
- **설정**: 체크·저장만 동작, 실제 사운드/대사 타이밍 미연동
- **이벤트/밸런스**: 보물 Blue 보상 등 수치 조정 가능

---

## 6. 다음에 하기 좋은 일 (우선순위 참고)

1. 전투 중 저장 또는 전투 스냅샷
2. 설정값을 실제 효과음·BGM·텍스트 연출에 연결
3. 기획서의 남은 유산 항목·다른 차원 이벤트 확장  

---

## 7. 문서 역할 정리

- **진행·기능 요약 SSoT:** 이 파일 — `FanGames/project_summary.md`
- **체크리스트·워크플로:** 저장소 루트 `PROGRESS.md`
- **기획 원안:** `chuntaverse-adventure-detailed-plan.md`
