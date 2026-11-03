# 04. 월간보고 현황 모니터링 웹 대시보드

노션(Notion)의 **‘04. 월간보고 DB’**와 연계하여 실행과제별 진행현황을 직관적으로 조망할 수 있는 반응형 웹 대시보드입니다.  
디자인은 `DESIGN.md`에 명시된 **Steep 에디토리얼 스타일 (serif analytics on warm paper)** 을 정밀하게 구현하였습니다.

---

## 🌟 주요 기능 및 화면 구성

1. **상단 고정 플로팅 네비게이션**
   - 전체 개요 / 보고부서별 현황 / 상위과제별 현황 앵커 바로가기
   - 최신현황 연결과제 총 건수 실시간 표시

2. **섹션 1: 전체 개요 (Hero Overview)**
   - **전체 평균 진행률 대형 메트릭 카드**: 전체 32개 과제의 평균 진행률(51.4%) 및 직관적인 프로그레스 게이지
   - **3단계 상태 분류 카드 (클릭 인터랙션 지원)**:
     - **양호 (70% 이상)**: 순항 중인 과제 수 (14건)
     - **주의 (50% ~ 70%)**: Blush Peach(#fbe1d1) 컬러로 강조된 점검 대상 과제 수 (4건)
     - **미흡 (50% 미만)**: 긴급 보완 및 지원이 필요한 과제 수 (14건)
     - *각 카드를 클릭하면 해당 상태에 속한 과제 목록을 모달 팝업으로 즉시 조회 가능*

3. **섹션 2: 보고부서별 현황**
   - **보고부서 필터 탭 메뉴**: 전체 부서 및 각 부서(연구진흥팀, 교수학습개발원, 일반대학원, 교무팀, 산학협력단, 입학처 등) 선택
   - **실시간 검색창**: 과제명 또는 과제 ID 실시간 필터링
   - **뷰 모드 토글 스위치**:
     - `📊 차트 + 상세목록`: 가로 막대 비교 차트와 정돈된 과제 리스트
     - `🎴 비주얼 카드 그리드`: 원형 SVG 프로그레스 링과 카드 그리드 형태

4. **섹션 3: 상위과제별 현황**
   - **상위과제 필터 탭 메뉴**: 영역별(교육, 연구, 인사, 재정, 경희가치, 행정) 상위과제별 선택 및 과제 수/평균 진행률 요약
   - 동일하게 가로 차트 모드와 비주얼 카드 그리드 모드 전환 지원

5. **과제 상세 인스펙터 모달 (팝업)**
   - 대시보드의 어느 과제를 클릭하든 실행과제 ID, 보고명, 보고월, 추진단계, 일정상태, 검토상태, 핵심요약, 주요실적, 향후계획, 문제/위험요인, 지원요청 사항을 완벽하게 열람 가능

---

## 🎨 디자인 시스템 (Steep Style Reference 준수)

- **캔버스 및 카드**: Paper White (`#ffffff`), Card Mist (`#f2f2f3`), Section Fog (`#fafafb`)
- **타이포그래피**: 
  - 세리프 헤드라인 (Signifier 대체: `Source Serif 4`, weight 400 정밀 유지)
  - 산세리프 본문 (`Inter`, weight 400, 450, 500)
- **엑센트**: Blush Peach (`#fbe1d1`), Sienna Brown (`#5d2a1a`), Ink Black (`#17191c`)
- **형태 및 그림자**: 
  - 버튼: `9999px` 완전한 필(Pill) 형태
  - 카드: `24px` 부드러운 라운드
  - 플로팅 아티팩트 그림자: `0 0 0 1px rgba(4,23,43,0.05), 0 20px 25px -5px rgba(0,0,0,0.1)`

---

## 🚀 로컬 실행 방법

별도의 복잡한 패키지 설치 없이 즉시 실행할 수 있습니다:

### 방법 1. 원클릭 실행 스크립트 (가장 간편)
```bash
./run.sh
```
*브라우저가 자동으로 열리며 `http://localhost:3000`으로 접속됩니다.*

### 방법 2. Node.js 내장 서버 직접 실행
```bash
node server.mjs
```

### 방법 3. Vite 개발 서버 실행 (선택 사항)
```bash
npm install
npm run dev
```

---

## 🚢 배포 가이드 (Deployment Guide)

이 프로젝트는 정적 호스팅 및 컨테이너 환경 모두에 즉시 배포할 수 있도록 사전 구성되어 있습니다:

### 1. Vercel 배포 (권장)
- 본 저장소를 GitHub에 푸시한 후 [Vercel](https://vercel.com)에서 **Import Project**를 선택합니다.
- `vercel.json`이 이미 설정되어 있어 별도 설정 없이 바로 **Deploy** 버튼만 누르면 배포 완료됩니다.
- 또는 Vercel CLI 사용:
  ```bash
  npx vercel
  ```

### 2. Netlify 배포
- `netlify.toml`이 프로젝트 루트에 준비되어 있습니다.
- [Netlify](https://www.netlify.com)에서 저장소를 연결하거나, 프로젝트 폴더를 Netlify 드롭존에 업로드하면 즉시 배포됩니다.

### 3. Docker 배포
- Docker 및 Docker Compose 환경에서 바로 실행 가능합니다:
  ```bash
  docker compose up -d
  ```

### 4. GitHub Pages 배포
- GitHub Repository의 Settings > Pages에서 Source를 `Deploy from a branch` (main / root)로 지정하면 바로 호스팅됩니다.

---

## 📁 파일 및 디렉토리 구조

```text
meeting_dashboard/
├── index.html               # 단일 실행 가능한 프로덕션 SPA 대시보드
├── server.mjs               # Node.js 내장 경량 웹 서버 (zero-dependency)
├── run.sh                   # 원클릭 실행 스크립트
├── package.json             # 프로젝트 메타데이터 및 빌드/실행 스크립트
├── vite.config.js           # Vite 빌드 설정
├── tailwind.config.js       # Steep 디자인 토큰이 정의된 Tailwind 설정
├── vercel.json              # Vercel 원클릭 배포 설정
├── netlify.toml             # Netlify 원클릭 배포 설정
├── Dockerfile               # Docker 컨테이너 정의
├── docker-compose.yml       # Docker Compose 실행 설정
├── DESIGN.md                # Steep 스타일 레퍼런스 가이드
├── public/
│   └── data/
│       └── dashboard-data.json # Notion DB에서 정제 추출된 실제 데이터셋
├── src/
│   ├── App.jsx              # 모듈형 React 대시보드 메인 컴포넌트
│   ├── main.jsx             # React 엔트리포인트
│   ├── index.css            # 스타일 및 폰트 정의
│   └── data/
│       └── dashboard-data.json
└── scripts/
    ├── build-data.mjs       # 노션 DB 쿼리 결과 정제 및 통계 계산 스크립트
    └── sync-notion.mjs      # 데이터 갱신 스크립트
```
