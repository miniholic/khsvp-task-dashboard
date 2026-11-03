# 04. 월간보고 현황 모니터링 웹 대시보드

노션(Notion)의 **‘04. 월간보고 DB’**와 연계하여 실행과제별 진행현황을 직관적으로 조망할 수 있는 반응형 웹 대시보드입니다.  
디자인은 `DESIGN.md`에 명시된 **Steep 에디토리얼 스타일 (serif analytics on warm paper)** 을 정밀하게 구현하였습니다.

---

## ⚡ 실시간 노션 연동 (Live Notion API) 지원

대시보드는 **Notion REST API**와 직접 연동되어, 노션에서 내용을 수정한 후 **[새로고침]** 버튼을 누르거나 페이지를 새로고침하면 **즉시 최신 상태가 반영**됩니다.

### 실시간 연동 3단계 설정 방법:
1. **노션 API 키 발급**: [노션 개발자 포털(Notion Integrations)](https://www.notion.so/profile/integrations)에서 **새 통합(Integration)** 만들기 클릭 후 발급받은 '내부 통합 시크릿(`secret_...` 또는 `ntn_...`)'을 복사합니다.
2. **노션 DB에 통합 연결**: 노션의 **'04. 월간보고 DB'** 페이지 우측 상단 `···` → **연결(Connect to)** 메뉴에서 생성한 통합을 선택하여 추가합니다.
3. **토큰 등록**: 프로젝트 루트의 `.env` 파일에 발급받은 키를 입력합니다:
   ```env
   NOTION_API_KEY=secret_your_notion_integration_token_here
   ```
4. **대시보드 실행**: `./run.sh` 또는 `node server.mjs` 실행 시 자동으로 **실시간 연동 모드(Live Mode)**로 작동합니다.

> 💡 **참고**: API 키를 설정하지 않은 경우에도 Notion MCP를 통해 추출된 안정적인 최신 스냅샷 데이터(`dashboard-data.json`)로 자동 폴백(Fallback)되어 항상 안전하게 동작합니다.

---

## 🌟 주요 기능 및 화면 구성

1. **상단 플로팅 네비게이션 & 실시간 동기화 바**
   - 전체 개요 / 보고부서별 현황 / 상위과제별 현황 앵커 바로가기
   - **실시간 연동 상태 인디케이터**: 클릭 시 토큰 연동 가이드 모달 팝업
   - **[🔄 새로고침] 버튼**: 클릭 시 노션 API를 즉각 호출하여 최신 데이터로 동기화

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

별도의 복잡한 외부 의존성 없이 즉시 실행할 수 있습니다:

### 방법 1. 원클릭 실행 스크립트 (가장 간편)
```bash
./run.sh
```
*브라우저가 자동으로 열리며 `http://localhost:3000`으로 접속됩니다.*

### 방법 2. Node.js 내장 서버 직접 실행
```bash
node server.mjs
```

---

## 🚢 배포 가이드 (Deployment Guide)

### 1. Vercel 배포 (실시간 API 완벽 지원)
- GitHub 저장소 연결 후 배포 시 `api/data.js`가 자동으로 Serverless Function으로 구동됩니다.
- Vercel Project Settings > **Environment Variables**에 `NOTION_API_KEY`를 등록하면 배포된 사이트에서도 노션 DB가 실시간으로 반영됩니다!

### 2. Netlify 배포
- `netlify.toml`이 프로젝트 루트에 준비되어 있습니다.

### 3. Docker 배포
- Docker 및 Docker Compose 환경에서 바로 실행 가능합니다:
  ```bash
  docker compose up -d
  ```

---

## 📁 파일 및 디렉토리 구조

```text
meeting_dashboard/
├── .env                     # 노션 API 토큰 설정 파일
├── .env.example             # 환경변수 예시 템플릿
├── index.html               # 실시간 연동 및 동기화 버튼이 탑재된 SPA 대시보드
├── server.mjs               # Notion Live API 호출 및 캐싱 기능이 내장된 서버
├── api/
│   └── data.js              # Vercel Serverless Function (실시간 연동용)
├── server/
│   └── notion.mjs           # 노션 REST API 쿼리 및 데이터 정제 모듈
├── run.sh                   # 원클릭 실행 스크립트
├── package.json             # 프로젝트 메타데이터 및 빌드 스크립트
├── vercel.json              # Vercel 원클릭 배포 설정
├── netlify.toml             # Netlify 원클릭 배포 설정
├── Dockerfile               # Docker 컨테이너 정의
├── docker-compose.yml       # Docker Compose 설정
├── DESIGN.md                # Steep 스타일 레퍼런스 가이드
├── public/
│   └── data/
│       └── dashboard-data.json # 오프라인/폴백용 최신 데이터셋
└── scripts/
    ├── build-data.mjs       # 노션 DB 쿼리 결과 정제 스크립트
    └── sync-notion.mjs      # 동기화 스크립트
```
