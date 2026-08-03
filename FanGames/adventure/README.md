# 🎮 천타버스 어드벤처 (Chuntaverse Adventure)

> **⚠️ 경로 변경 안내 (2026-08-03)**
> 이 게임은 `FanGames/adventure/`로 이동했습니다. 서버(`server.js`)는 한 단계 위인 `FanGames/`에 있습니다.
> - 서버 실행: `cd FanGames && node server.js`
> - 게임 주소: **`http://localhost:8000/adventure/`**
>
> 아래 문서의 경로·주소 안내는 이동 전 기준이라 일부 낡았습니다.

## 🚀 게임 시작하기

### Windows 사용자
1. **쉬운 방법:** `start-server.bat` 파일을 더블클릭
   - 자동으로 포트 8000에서 서버 시작
   - 브라우저에서 `http://localhost:8000` 열기

2. **수동 방법:** Command Prompt 또는 PowerShell에서 실행
   ```cmd
   cd C:\Users\anabatic-semi\Desktop\Personal\FanGames
   python -m http.server 8000
   ```
   그 후 브라우저에서 `http://localhost:8000` 접속

### Mac/Linux 사용자
1. 터미널에서 다음 명령 실행:
   ```bash
   cd ~/Desktop/Personal/FanGames
   python3 -m http.server 8000
   ```
2. 브라우저에서 `http://localhost:8000` 접속

---

## 🎯 게임 접속 방법

### 방법 1: 메인 게임
- **주소:** `http://localhost:8000` 또는 `http://localhost:8000/index.html`
- **설명:** 천타버스 어드벤처 메인 게임
- **시작:** "게임 시작" 버튼 클릭 → 캐릭터 선택 → 게임 진행

### 방법 2: 브라우저 테스트 페이지 (권장)
- **주소:** `http://localhost:8000/browser-test.html`
- **설명:** 게임 모듈 및 UI 렌더링 자동 검증
- **사용법:**
  1. 각 테스트 버튼 클릭으로 기능 확인
  2. "전체 테스트 실행" 버튼으로 모든 검증 실행
  3. "🎮 게임 시작" 버튼으로 메인 게임 로드

### 방법 3: 로드 테스트
- **주소:** `http://localhost:8000/test-load.html`
- **설명:** 모듈 import 및 데이터 파일 로드 검증

---

## 📋 최근 업데이트 (2025-04-09)

### ✅ 완료된 UI 개선 작업

#### Phase 1: 아이콘 설계
- ✅ 12개 아이템 아이콘 (검, 방패, 포션, 동전 등)
- ✅ 4종 적 캐릭터 아이콘 (경비병, 엘리트, 보스, 미니보스)
- ✅ 12명 플레이어 캐릭터 포트레이트
- **파일:** `js/utils/icons.js` (중앙 집중식 아이콘 관리)

#### Phase 2: 인벤토리 아이콘화
- ✅ 동적 슬롯 렌더링 (최대 6개)
- ✅ 아이콘 기반 표시
- ✅ 툴팁 및 개수 배지 지원
- **파일:** `index.html`, `css/ui.css`, `js/main.js`

#### Phase 3: 적 UI 캐릭터화
- ✅ 플레이어 포트레이트 렌더링
- ✅ 적 캐릭터 이모지 표시
- ✅ 보스/일반 구분 스타일
- **파일:** `js/engine/combat.js`, `css/combat.css`

#### Phase 4: 전투 애니메이션
- ✅ 플레이어 공격 애니메이션 (`playerAttack`)
- ✅ 플레이어 피격 애니메이션 (`playerHit`)
- ✅ 적 공격 애니메이션 (`enemyAttack`)
- ✅ 적 피격 애니메이션 (`enemyHit`)
- **파일:** `css/combat.css`

---

## 🔧 기술 스택

- **Frontend:** HTML5, Vanilla CSS, JavaScript (ES6+ Modules)
- **아이콘:** Emoji + SVG Generator
- **애니메이션:** CSS @keyframes (GPU 가속)
- **상태 관리:** GameState Singleton Pattern
- **모듈 시스템:** ES6 Modules

---

## 📁 주요 파일 구조

```
FanGames/
├── index.html                    # 메인 게임
├── browser-test.html             # 테스트 페이지
├── test-load.html                # 로드 테스트
├── start-server.bat              # Windows 서버 시작 (자동)
├── start-server.sh               # Mac/Linux 서버 시작
├── server.js                      # Node.js 로컬 서버
├── js/
│   ├── main.js                   # 메인 진입점
│   ├── state.js                  # 게임 상태 관리
│   ├── utils/
│   │   ├── icons.js             # ⭐ 아이콘 중앙 관리 (NEW)
│   │   └── ...
│   ├── engine/
│   │   ├── combat.js             # ⭐ 전투 UI 렌더링 (수정)
│   │   ├── node.js
│   │   ├── event.js
│   │   └── ...
├── css/
│   ├── main.css
│   ├── ui.css                    # ⭐ 인벤토리 슬롯 스타일 (수정)
│   ├── combat.css                # ⭐ 포트레이트 & 애니메이션 (수정)
├── data/
│   ├── characters.json
│   ├── skills.json
│   └── ...
└── PROGRESS.md                   # 프로젝트 진행 상황
```

---

## 🧪 테스트 항목

브라우저-test.html에서 다음 항목들이 자동으로 검증됩니다:

1. **모듈 임포트 검증** - 모든 JS 모듈 정상 로드
2. **게임 상태 검증** - GameState 객체 구조
3. **아이콘 모듈 검증** - 아이콘 함수 정상 작동
4. **UI 렌더링 검증** - DOM 요소 존재
5. **전투 UI 검증** - 전투 화면 요소
6. **애니메이션 검증** - @keyframes 정의

---

## 🐛 알려진 사항

### 정상 작동
- ✅ 모든 모듈 import 경로 (9/9)
- ✅ 아이콘 데이터 구조 완벽
- ✅ CSS 애니메이션 정의
- ✅ HTML 요소 구조
- ✅ 이벤트 리스너 연결

### 테스트 필요 영역
- 🔍 실제 브라우저 렌더링
- 🔍 모바일 반응형 동작
- 🔍 여러 브라우저 호환성 (Chrome, Firefox, Safari)
- 🔍 애니메이션 성능

---

## 💡 문제 해결

### 서버가 시작되지 않음
```cmd
# Python 설치 확인
python --version

# 포트 8000이 이미 사용 중인 경우
# 다른 포트 사용:
python -m http.server 8080
# 그 후 http://localhost:8080 접속
```

### 브라우저 콘솔 확인
- F12 또는 마우스 우클릭 → 검사 선택
- Console 탭에서 로그 및 오류 확인
- Network 탭에서 파일 로드 상태 확인

### CSS/JS 파일이 로드되지 않음
- 브라우저 캐시 비우기 (Ctrl+Shift+Delete)
- 서버 재시작
- 개발자 도구 Network 탭에서 상태 코드 확인

---

## 🎯 다음 개발 단계

### Phase 5: NodeEngine 구현 (권장)
- 15개 노드 진행 시스템
- 이벤트 선택지 처리
- 스테이지 진행 상태 관리

### Phase 6: 이벤트 시스템 고도화
- Blue Option 시스템
- 차원별 스토리 이벤트
- 분기 및 결과 처리

### Phase 7: 전투 밸런싱
- 수치 조정 및 난이도 조정
- 스킬 밸런싱
- 보상 시스템 최적화

---

## 📞 개발 정보

- **프로젝트:** 천타버스 어드벤처
- **상태:** UI 개선 완료, 브라우저 테스트 준비 완료
- **마지막 업데이트:** 2025-04-09
- **개발 언어:** JavaScript (ES6+), HTML5, CSS3

---

**🎮 게임을 시작하려면 `start-server.bat`을 실행하세요!**
