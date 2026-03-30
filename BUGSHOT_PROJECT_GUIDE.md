# BugShot — 오버레이 버그 리포터 앱

## 프로젝트 개요

앱 실행 시 플로팅 버튼(FAB)만 노출되고, 해당 버튼을 통해 스크린샷 캡처 / 화면 녹화 → 어노테이션 → 버그 리포트 작성 → Jira 등록까지 한번에 처리하는 **모바일 QA 전용 오버레이 버그 리포터** 앱.

**타겟 플랫폼:** Android (React Native / Expo)
**디자인 레퍼런스:** `bugshot-overlay.jsx` (동봉된 UI 프로토타입)

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | React Native + Expo (Bare Workflow) |
| 언어 | TypeScript |
| 네비게이션 | React Navigation |
| 상태관리 | Zustand |
| 스타일링 | NativeWind (Tailwind CSS for RN) |
| 네트워크 | Axios + React Query |
| 로컬 저장 | AsyncStorage + SQLite (expo-sqlite) |
| Jira 연동 | Jira REST API v3 |
| 네이티브 모듈 | expo-screen-capture, react-native-view-shot |

> **Bare Workflow 필수 이유:** 오버레이(SYSTEM_ALERT_WINDOW), MediaProjection(화면 녹화), Logcat 수집 등 시스템 레벨 기능은 Expo Managed로는 불가능합니다.

---

## 핵심 기능 목록

### 1단계: 코어 기능 (MVP)
- [ ] 플로팅 버튼 (FAB) — 앱 위에 항상 떠있는 오버레이 버튼
- [ ] 스크린샷 캡처 — MediaProjection API 사용
- [ ] 어노테이션 — 영역 선택, 화살표, 텍스트, 자유 그리기
- [ ] 버그 리포트 작성 — 제목, 심각도, 카테고리, 설명
- [ ] 디바이스 정보 자동 수집 — 기기모델, OS, 앱 버전

### 2단계: 확장 기능
- [ ] 화면 녹화 — MediaProjection + MediaRecorder
- [ ] Jira 연동 — OAuth 2.0 인증 + 이슈 생성 API
- [ ] 재현 스텝 자동 기록 — AccessibilityService 기반 터치 이벤트 로깅
- [ ] 콘솔 로그 수집 — Logcat 읽기 (READ_LOGS 권한)
- [ ] 네트워크 요청 로그 — OkHttp Interceptor / Axios Interceptor
- [ ] 테스트 케이스 연동 — 외부 TMS API 또는 자체 TC 관리

### 3단계: 고도화
- [ ] 리포트 기록 (히스토리) — 로컬 DB 저장 + 검색/필터
- [ ] Jira 양방향 동기화 — 상태 변경 Webhook
- [ ] 팀 공유 — 리포트 공유 링크 생성
- [ ] 설정 화면 — Jira 계정 관리, 기본 프로젝트/스프린트 설정

---

## 프로젝트 구조

```
bugshot/
├── app/                          # 화면(Screen) 컴포넌트
│   ├── (overlay)/                # 오버레이 관련
│   │   ├── FloatingButton.tsx    # 플로팅 버튼 + 메뉴
│   │   ├── CapturePreview.tsx    # 캡처 미리보기
│   │   └── AnnotationEditor.tsx  # 어노테이션 편집
│   ├── report/
│   │   ├── BugReportForm.tsx     # 버그 리포트 작성
│   │   └── TestCasePicker.tsx    # 테스트 케이스 선택기
│   ├── history/
│   │   ├── HistoryList.tsx       # 리포트 기록 목록
│   │   └── BugDetail.tsx         # 버그 상세
│   └── settings/
│       ├── SettingsMain.tsx      # 설정 메인
│       └── JiraConfig.tsx        # Jira 연동 설정
│
├── components/                   # 공통 컴포넌트
│   ├── ui/                       # 기본 UI (Button, Badge, Card, Toggle)
│   ├── SeveritySelector.tsx
│   ├── CategorySelector.tsx
│   ├── JiraBadge.tsx
│   ├── DeviceInfoCard.tsx
│   ├── ReproStepsCard.tsx
│   ├── ConsoleLogsCard.tsx
│   ├── NetworkLogsCard.tsx
│   └── RecordingPreview.tsx
│
├── native/                       # 네이티브 모듈 (Android)
│   ├── OverlayModule.kt          # SYSTEM_ALERT_WINDOW 오버레이
│   ├── ScreenCaptureModule.kt    # MediaProjection 스크린샷
│   ├── ScreenRecorderModule.kt   # MediaProjection + MediaRecorder
│   ├── LogcatModule.kt           # Logcat 로그 수집
│   └── AccessibilityLogger.kt    # 터치 이벤트 자동 기록
│
├── services/                     # 비즈니스 로직
│   ├── jira/
│   │   ├── jiraAuth.ts           # OAuth 2.0 인증
│   │   ├── jiraApi.ts            # 이슈 생성/조회/수정
│   │   └── jiraMapper.ts         # 심각도 → 우선순위 매핑
│   ├── capture/
│   │   ├── screenshotService.ts
│   │   ├── recordingService.ts
│   │   └── annotationService.ts
│   ├── logging/
│   │   ├── reproStepTracker.ts   # 재현 스텝 기록
│   │   ├── logcatCollector.ts    # 콘솔 로그 수집
│   │   └── networkLogger.ts      # 네트워크 요청 로그
│   └── device/
│       └── deviceInfoCollector.ts
│
├── stores/                       # Zustand 상태관리
│   ├── useReportStore.ts
│   ├── useCaptureStore.ts
│   ├── useJiraStore.ts
│   └── useSettingsStore.ts
│
├── database/                     # 로컬 DB
│   ├── schema.ts
│   ├── bugRepository.ts
│   └── testCaseRepository.ts
│
├── types/                        # TypeScript 타입 정의
│   ├── bug.ts
│   ├── jira.ts
│   ├── testCase.ts
│   └── deviceInfo.ts
│
├── constants/
│   ├── severity.ts
│   ├── categories.ts
│   └── colors.ts
│
├── assets/                       # 아이콘, 폰트
└── reference/
    └── bugshot-overlay.jsx       # ★ 디자인 레퍼런스 (이 파일)
```

---

## Android 네이티브 권한 (필수)

```xml
<!-- AndroidManifest.xml -->

<!-- 오버레이 (플로팅 버튼) -->
<uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />

<!-- 스크린샷 / 화면 녹화 -->
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PROJECTION" />

<!-- 로그 수집 -->
<uses-permission android:name="android.permission.READ_LOGS" />

<!-- 네트워크 상태 -->
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

<!-- 저장소 -->
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
```

---

## 핵심 네이티브 모듈 구현 가이드

### 1. 오버레이 (플로팅 버튼)
- Android `WindowManager`에 `TYPE_APPLICATION_OVERLAY`로 View 추가
- React Native → Native Module 브릿지로 show/hide 제어
- 드래그 이동: `OnTouchListener`로 좌표 업데이트

### 2. 스크린샷 캡처
- `MediaProjectionManager.createScreenCaptureIntent()` → 유저 동의
- `ImageReader`로 프레임 캡처 → Bitmap → PNG 저장
- React Native로 파일 경로 콜백

### 3. 화면 녹화
- `MediaProjection` + `MediaRecorder` 조합
- `VirtualDisplay`로 화면 미러링 → MP4 인코딩
- Foreground Service 필수 (Android 14+)

### 4. 재현 스텝 자동 기록
- `AccessibilityService` 등록
- `TYPE_VIEW_CLICKED`, `TYPE_VIEW_TEXT_CHANGED` 등 이벤트 수집
- 타임스탬프 + 대상 View 정보 + 액션 타입 로깅

### 5. Logcat 수집
- `Runtime.getRuntime().exec("logcat -d -t 100")` 로 최근 로그 읽기
- 앱 패키지 필터링 → level/tag/message 파싱
- 캡처 시점 기준 ±10초 로그 수집

---

## Jira 연동 스펙

### 인증
- OAuth 2.0 (3LO) — Atlassian 앱 등록 필요
- 토큰 저장: `expo-secure-store`

### 이슈 생성 API
```
POST https://{site}.atlassian.net/rest/api/3/issue

{
  "fields": {
    "project": { "key": "APP" },
    "summary": "버그 제목",
    "issuetype": { "name": "Bug" },
    "priority": { "name": "Highest" },
    "description": { ... ADF 포맷 ... },
    "labels": ["bugshot", "mobile-qa"],
    "customfield_10020": sprint_id
  }
}
```

### 심각도 → Jira 우선순위 매핑
| BugShot 심각도 | Jira Priority |
|---------------|---------------|
| 심각 (critical) | Highest |
| 높음 (high) | High |
| 보통 (medium) | Medium |
| 낮음 (low) | Low |

### 첨부파일 업로드
```
POST /rest/api/3/issue/{issueKey}/attachments
Content-Type: multipart/form-data
X-Atlassian-Token: no-check

- 스크린샷 (PNG)
- 화면 녹화 (MP4)
- 디바이스 정보 (JSON)
- 콘솔 로그 (TXT)
- 네트워크 로그 (JSON)
- 재현 스텝 (JSON)
```

---

## Claude Code 진행 순서 (추천)

### Phase 1 — 프로젝트 세팅
```
1. npx create-expo-app bugshot --template expo-template-bare-minimum
2. TypeScript 설정
3. NativeWind + React Navigation 설치
4. Zustand + Axios + React Query 설치
5. 프로젝트 폴더 구조 생성
6. 디자인 레퍼런스 파일 복사 (reference/bugshot-overlay.jsx)
```

### Phase 2 — 기본 UI 구현
```
1. 공통 컴포넌트 (Button, Card, Badge, Toggle 등)
2. 심각도/카테고리 셀렉터
3. 버그 리포트 폼 화면
4. 리포트 기록 목록 + 상세 화면
5. 설정 화면 껍데기
```

### Phase 3 — 네이티브 코어
```
1. 오버레이 모듈 (플로팅 버튼)
2. 스크린샷 캡처 모듈
3. 캡처 미리보기 + 어노테이션 에디터
4. 화면 녹화 모듈
5. 디바이스 정보 수집
```

### Phase 4 — QA 자동 수집
```
1. 재현 스텝 자동 기록 (AccessibilityService)
2. Logcat 로그 수집
3. 네트워크 요청 로그 (Interceptor)
4. 각 로그를 리포트에 연동
```

### Phase 5 — 외부 연동
```
1. Jira OAuth 2.0 인증 플로우
2. Jira 이슈 생성 + 첨부파일 업로드
3. Jira 상태 동기화
4. 테스트 케이스 관리 (로컬 또는 외부 TMS)
```

### Phase 6 — 마무리
```
1. 로컬 DB (SQLite) 연동
2. 검색/필터 기능
3. 에러 핸들링 + 로딩 상태
4. 앱 아이콘 + 스플래시
5. APK/AAB 빌드
```

---

## Claude Code에서 시작할 때 프롬프트 예시

```
이 프로젝트는 Android용 오버레이 버그 리포터 앱 "BugShot"입니다.
reference/bugshot-overlay.jsx 파일이 디자인 레퍼런스입니다.
BUGSHOT_PROJECT_GUIDE.md 파일이 전체 프로젝트 가이드입니다.

React Native + Expo Bare Workflow + TypeScript로 개발합니다.
Phase 1부터 순서대로 진행해주세요.
```

---

## 데이터 모델

### BugReport
```typescript
interface BugReport {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  status: 'open' | 'progress' | 'resolved';
  assignee?: string;
  
  // 첨부
  screenshotPath?: string;
  recordingPath?: string;
  annotations?: Annotation[];
  
  // 자동 수집
  deviceInfo: DeviceInfo;
  reproSteps: ReproStep[];
  consoleLogs: ConsoleLog[];
  networkLogs: NetworkLog[];
  
  // 연동
  jiraKey?: string;
  jiraStatus?: string;
  testCaseId?: string;
  
  createdAt: string;
  updatedAt: string;
}
```

### DeviceInfo
```typescript
interface DeviceInfo {
  model: string;     // "Galaxy S24 Ultra"
  os: string;        // "Android 15 (One UI 7.0)"
  appVersion: string; // "2.4.1 (build 347)"
}
```

### ReproStep
```typescript
interface ReproStep {
  timestamp: string;
  action: 'tap' | 'input' | 'scroll' | 'launch' | 'error';
  target: string;
  details?: string;
}
```

### ConsoleLog
```typescript
interface ConsoleLog {
  timestamp: string;
  level: 'E' | 'W' | 'I' | 'D' | 'V';
  tag: string;
  message: string;
}
```

### NetworkLog
```typescript
interface NetworkLog {
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  statusCode: number | null;
  duration: string;
  failed: boolean;
  requestBody?: string;
  responseBody?: string;
}
```

### TestCase
```typescript
interface TestCase {
  id: string;         // "TC-001"
  suite: string;      // "로그인"
  name: string;       // "이메일/비밀번호 로그인"
  status: 'pass' | 'fail' | 'skip' | 'pending';
  steps: number;
  priority: 'P0' | 'P1' | 'P2' | 'P3';
}
```
