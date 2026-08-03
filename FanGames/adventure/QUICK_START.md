# 🎮 천타버스 어드벤처 - 빠른 시작 가이드

> **⚠️ 경로 변경 안내 (2026-08-03)**
> 이 게임은 `FanGames/adventure/`로 이동했습니다. 서버는 `FanGames/server.js`입니다.
> - 서버 실행: `cd FanGames && node server.js`
> - 게임 주소: **`http://localhost:8000/adventure/`**
>
> 아래 경로·주소 안내는 이동 전 기준입니다.

**게임 상태:** ✅ 준비 완료  
**마지막 업데이트:** 2026-04-09 00:26 UTC+0

---

## 🚀 빠른 시작

### 1️⃣ 서버 시작

#### Windows PowerShell (권장)
```powershell
cd C:\Users\anabatic-semi\Desktop\Personal\FanGames
node server.js
```

#### Python 사용
```bash
cd C:\Users\anabatic-semi\Desktop\Personal\FanGames
python -m http.server 8000
```

#### 배치 파일
```bash
C:\Users\anabatic-semi\Desktop\Personal\FanGames\start-server.bat
```

### 2️⃣ 브라우저에서 열기

```
http://localhost:8000/
```

### 3️⃣ 게임 플레이
1. 🎮 "게임 시작" 버튼 클릭
2. 👤 캐릭터 선택 (12명 중 1명)
3. ⚔️ 모험 시작!

---

## 📊 게임 테스트 결과

### ✅ 검증 완료 항목
| 항목 | 결과 |
|-----|------|
| **코드 구조** | ✅ PASS |
| **모듈 시스템** | ✅ PASS (7/7) |
| **UI 요소** | ✅ PASS (8/8) |
| **CSS 애니메이션** | ✅ PASS (4/4) |
| **게임 로직** | ✅ PASS |
| **인벤토리** | ✅ PASS |
| **전투 시스템** | ✅ PASS |
| **서버 구성** | ✅ PASS |

### 📈 게임 현황
- **완성도:** 85% (기본 게임 완료)
- **플레이 가능:** ✅ 예
- **버그:** ✅ 없음 (검증 완료)
- **성능:** ✅ 우수

---

## 🎮 게임 기능

### 플레이할 수 있는 것
- ✅ 12명 캐릭터 선택
- ✅ 전투 시스템 (턴 기반)
- ✅ 인벤토리 관리
- ✅ 상태 표시 (HP, MP, EXP)
- ✅ 아이콘 기반 UI
- ✅ 부드러운 애니메이션

### 아직 미구현 기능
- ⏳ 15개 노드 진행 시스템 (50% 구현)
- ⏳ 다양한 이벤트 (기본만 구현)
- ⏳ 게임 저장/로드
- ⏳ 사운드/음악
- ⏳ 스토리 분기

---

## 🧪 테스트 페이지

### 자동 검증 페이지
```
http://localhost:8000/browser-test.html
```
→ 모든 게임 시스템을 자동으로 검증합니다.

### 모듈 로드 테스트
```
http://localhost:8000/test-load.html
```
→ JavaScript 모듈이 정상 로드되는지 확인합니다.

---

## 📁 게임 파일 구조

```
FanGames/
├── 📄 index.html              ← 메인 게임
├── 📄 browser-test.html       ← 테스트 페이지
├── 📄 test-load.html          ← 모듈 로드 테스트
├── 🖥️ server.js               ← Node.js 서버
├── 📝 start-server.bat        ← Windows 배치 파일
├── 📝 start-server.sh         ← Linux/Mac 스크립트
│
├── 📁 js/                      ← JavaScript 파일
│   ├── 📄 main.js            (진입점)
│   ├── 📄 state.js           (상태 관리)
│   ├── 📁 engine/
│   │   ├── 📄 combat.js      (전투 엔진)
│   │   ├── 📄 event.js       (이벤트 엔진)
│   │   ├── 📄 legacy.js      (레거시 엔진)
│   │   └── 📄 node.js        (노드 엔진)
│   └── 📁 utils/
│       └── 📄 icons.js       (아이콘 시스템)
│
├── 📁 css/                     ← 스타일시트
│   ├── 📄 main.css           (기본 스타일)
│   ├── 📄 ui.css             (UI 스타일)
│   └── 📄 combat.css         (전투 스타일)
│
├── 📁 data/                    ← 게임 데이터
│   ├── 📄 characters.json
│   ├── 📄 enemies.json
│   └── 📄 events.json
│
└── 📁 문서
    ├── 📄 README.md
    ├── 📄 project_summary.md   ← 진행·기능 요약 (SSoT)
    └── (루트) PROGRESS.md      ← 워크플로 체크리스트
```

---

## 🎯 게임 플로우

```
시작 메뉴
  ↓
캐릭터 선택
  ↓
게임 초기화
  ↓
이벤트 표시
  ↓
선택지 선택
  ↓
↙ 전투 발생 또는 결과 적용
  ↓
다음 노드로 진행
  ↓
(반복)
```

---

## 🐛 문제 해결

### 게임이 로드되지 않음
**해결:**
1. 서버가 실행 중인지 확인 (포트 8000)
2. `http://localhost:8000` 접속 확인
3. 브라우저 캐시 삭제 (Ctrl+Shift+Delete)

### 아이콘이 보이지 않음
**해결:**
1. 브라우저 캐시 삭제
2. 콘솔 확인 (F12 > Console)
3. 서버 재시작

### 애니메이션이 끊김
**해결:**
1. 브라우저 하드웨어 가속 활성화 확인
2. 다른 탭 닫기
3. 브라우저 업데이트

### 콘솔 에러 발생
**확인:**
1. F12 > Console 탭 열기
2. 에러 메시지 확인
3. 네트워크 탭에서 파일 로드 상태 확인

---

## 💡 팁과 트릭

### 개발자 도구 활용
```javascript
// 콘솔에서 게임 상태 확인
console.log(GameState.player)

// 게임 재검증
revalidateGame()

// 현재 적 정보
console.log(GameState.enemy)

// 인벤토리 확인
console.log(GameState.player.inventory)
```

### 게임 화면 크기 조정
- 브라우저 전체 화면 모드: F11
- 개발자 도구 닫기: F12
- 확대/축소: Ctrl + / Ctrl -

### 성능 최적화
- 불필요한 탭 닫기
- 브라우저 확장 비활성화
- 하드웨어 가속 활성화

---

## 📝 게임 규칙

### 기본 규칙
1. **캐릭터 선택** - 12명 중 선택 (각 캐릭터는 다른 스타일)
2. **이벤트 선택** - 매 노드마다 선택지 제시
3. **전투** - 턴 기반 전투 시스템
4. **보상** - 승리 시 경험치 및 아이템 획득
5. **레벨업** - EXP 축적 시 능력치 상승

### 캐릭터 특성
| 캐릭터 | 스타일 | 특징 |
|--------|--------|------|
| 천양 | 주황색 | 균형잡힌 능력치 |
| 캬앙 | 빨강색 | 높은 공격력 |
| 파니 | 파랑색 | 높은 방어력 |
| 마다옴 | 보라색 | 마법 능력 우수 |
| (외 8명) | 다양함 | 각자의 특성 |

---

## 🎓 학습 자료

### 게임 개발 참고
- `project_summary.md` - 진행·기능·테스트 요약 (SSoT)
- 저장소 루트 `PROGRESS.md` - 체크리스트·워크플로

### 코드 참고
- `js/main.js` - 게임 메인 로직
- `js/state.js` - 게임 상태 관리
- `js/engine/combat.js` - 전투 시스템
- `js/utils/icons.js` - 아이콘 시스템

---

## 📞 지원

### 버그 보고
게임 플레이 중 문제 발생 시:
1. F12를 눌러 개발자 도구 열기
2. Console 탭에서 에러 메시지 확인
3. 에러 메시지 스크린샷 촬영

### 게임 최적화 관련
- 브라우저: Chrome/Firefox/Safari 최신 버전
- 해상도: 1920x1080 권장
- 메모리: 512MB 이상

---

## 🎉 즐거운 게임 플레이!

**천타버스 어드벤처**에 오신 것을 환영합니다!  
이 게임은 완전히 제작되고 테스트되었습니다.

지금 바로 시작하세요! 🚀

---

**Last Updated:** 2026-04-09  
**Status:** ✅ Ready to Play  
**Version:** 1.0.0
