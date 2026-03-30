import { useState, useEffect, useRef } from "react";

const SCREENS = { APP: "app", CAPTURED: "captured", ANNOTATE: "annotate", REPORT: "report", JIRA_SUBMIT: "jira_submit", HISTORY: "history", DETAIL: "detail", SETTINGS: "settings" };

const deviceInfo = {
  model: "Galaxy S24 Ultra",
  os: "Android 15 (One UI 7.0)",
  appVer: "2.4.1 (build 347)",
};

const mockReproSteps = [
  { time: "09:41:02", action: "앱 실행", target: "MainActivity", type: "launch" },
  { time: "09:41:03", action: "탭", target: "홈 > 로그인 버튼", type: "tap" },
  { time: "09:41:05", action: "입력", target: "이메일 필드 → 'user@test.com'", type: "input" },
  { time: "09:41:08", action: "입력", target: "비밀번호 필드 → '••••••'", type: "input" },
  { time: "09:41:10", action: "탭", target: "로그인 버튼", type: "tap" },
  { time: "09:41:10", action: "❌ 반응 없음", target: "onClick 미발생", type: "error" },
];

const mockConsoleLogs = [
  { time: "09:41:02", level: "I", tag: "AppInit", msg: "Application onCreate complete" },
  { time: "09:41:03", level: "D", tag: "Navigation", msg: "Navigate to LoginFragment" },
  { time: "09:41:05", level: "D", tag: "InputField", msg: "Email field focused" },
  { time: "09:41:10", level: "E", tag: "LoginBtn", msg: "setOnClickListener is null" },
  { time: "09:41:10", level: "E", tag: "LoginBtn", msg: "NullPointerException at LoginFragment.kt:47" },
  { time: "09:41:11", level: "W", tag: "Analytics", msg: "login_attempt event not fired" },
];

const mockNetworkLogs = [
  { time: "09:41:02", method: "GET", url: "/api/v2/config", status: 200, duration: "120ms" },
  { time: "09:41:03", method: "GET", url: "/api/v2/user/session", status: 200, duration: "85ms" },
  { time: "09:41:04", method: "GET", url: "/assets/login-bg.webp", status: 200, duration: "340ms" },
  { time: "09:41:10", method: "POST", url: "/api/v2/auth/login", status: null, duration: "—", failed: true },
];

const mockTestCases = [
  { id: "TC-001", suite: "로그인", name: "이메일/비밀번호 로그인", status: "fail", steps: 5, priority: "P0" },
  { id: "TC-002", suite: "로그인", name: "소셜 로그인 (Google)", status: "pass", steps: 3, priority: "P0" },
  { id: "TC-003", suite: "로그인", name: "비밀번호 찾기 플로우", status: "pass", steps: 7, priority: "P1" },
  { id: "TC-012", suite: "다크모드", name: "전체 화면 다크모드 전환", status: "fail", steps: 4, priority: "P1" },
  { id: "TC-013", suite: "다크모드", name: "설정 화면 다크모드", status: "pass", steps: 3, priority: "P2" },
  { id: "TC-025", suite: "성능", name: "리스트 스크롤 100+ 아이템", status: "fail", steps: 6, priority: "P1" },
  { id: "TC-031", suite: "알림", name: "푸시 알림 수신 테스트", status: "pass", steps: 4, priority: "P2" },
  { id: "TC-040", suite: "업로드", name: "이미지 업로드 (5MB+)", status: "fail", steps: 5, priority: "P1" },
];

const mockBugs = [
  { id: 1, title: "로그인 버튼 미반응", severity: "critical", status: "open", timestamp: "2분 전", category: "UI", desc: "로그인 화면에서 버튼 클릭 시 아무 반응 없음.", assignee: "박지훈", jiraKey: "APP-142", jiraStatus: "To Do", device: { ...deviceInfo }, testCase: "TC-001" },
  { id: 2, title: "다크모드 텍스트 안 보임", severity: "high", status: "progress", timestamp: "1시간 전", category: "Theme", desc: "다크모드 전환 시 일부 텍스트가 배경과 동일.", assignee: "이수빈", jiraKey: "APP-141", jiraStatus: "In Progress", device: { ...deviceInfo, model: "Pixel 9 Pro", os: "Android 15" }, testCase: "TC-012" },
  { id: 3, title: "스크롤 성능 저하", severity: "medium", status: "resolved", timestamp: "3시간 전", category: "Performance", desc: "리스트 100개 이상일 때 버벅임.", assignee: "김태현", jiraKey: "APP-138", jiraStatus: "Done", device: { ...deviceInfo, model: "Galaxy Z Fold6", os: "Android 14 (One UI 6.1)" }, testCase: "TC-025" },
];

const severityConfig = {
  critical: { label: "심각", color: "#FF3B5C", bg: "rgba(255,59,92,0.12)", icon: "🔴", jira: "Highest" },
  high: { label: "높음", color: "#FF8A3D", bg: "rgba(255,138,61,0.12)", icon: "🟠", jira: "High" },
  medium: { label: "보통", color: "#FFD23F", bg: "rgba(255,210,63,0.12)", icon: "🟡", jira: "Medium" },
  low: { label: "낮음", color: "#4ECDC4", bg: "rgba(78,205,196,0.12)", icon: "🟢", jira: "Low" },
};
const statusConfig = {
  open: { label: "열림", color: "#FF3B5C" },
  progress: { label: "진행중", color: "#A78BFA" },
  resolved: { label: "해결됨", color: "#4ECDC4" },
};

export default function BugShot() {
  const [screen, setScreen] = useState(SCREENS.APP);
  const [fabExpanded, setFabExpanded] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [flashVisible, setFlashVisible] = useState(false);
  const [selectedBug, setSelectedBug] = useState(null);
  const [annotTool, setAnnotTool] = useState("rect");
  const [hasRect, setHasRect] = useState(false);
  const [hasArrow, setHasArrow] = useState(false);
  const [hasText, setHasText] = useState(false);
  const [reportForm, setReportForm] = useState({ title: "", severity: "medium", category: "UI", desc: "" });
  const [jiraAuto, setJiraAuto] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState(null);
  const [deviceExpanded, setDeviceExpanded] = useState(false);
  const [stepsExpanded, setStepsExpanded] = useState(false);
  const [logsExpanded, setLogsExpanded] = useState(false);
  const [networkExpanded, setNetworkExpanded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [hasRecording, setHasRecording] = useState(false);
  const recordTimer = useRef(null);
  const [selectedTC, setSelectedTC] = useState(null);
  const [tcPickerOpen, setTcPickerOpen] = useState(false);
  const [tcSearch, setTcSearch] = useState("");
  const [dragY, setDragY] = useState(380);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef(null);
  const startY = useRef(0);
  const startDragY = useRef(0);

  const font = "'Pretendard','SF Pro Display',-apple-system,BlinkMacSystemFont,sans-serif";

  const doCapture = () => {
    setFabExpanded(false);
    setCapturing(true);
    setFlashVisible(true);
    setTimeout(() => setFlashVisible(false), 350);
    setTimeout(() => {
      setCapturing(false);
      setScreen(SCREENS.CAPTURED);
    }, 600);
  };

  const startRecording = () => {
    setFabExpanded(false);
    setIsRecording(true);
    setRecordSec(0);
    setHasRecording(false);
  };

  const stopRecording = () => {
    setIsRecording(false);
    setHasRecording(true);
    clearInterval(recordTimer.current);
    setFlashVisible(true);
    setTimeout(() => setFlashVisible(false), 350);
    setTimeout(() => setScreen(SCREENS.CAPTURED), 500);
  };

  useEffect(() => {
    if (isRecording) {
      recordTimer.current = setInterval(() => setRecordSec(s => s + 1), 1000);
      return () => clearInterval(recordTimer.current);
    }
  }, [isRecording]);

  const fmtTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (sec < 10 ? "0" : "") + sec;
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const submitReport = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      showToast("✅ APP-143 Jira 등록 완료!");
      setTimeout(() => { setSubmitted(false); setScreen(SCREENS.APP); setReportForm({ title: "", severity: "medium", category: "UI", desc: "" }); setHasRecording(false); setSelectedTC(null); }, 1800);
    }, 1800);
  };

  const goScreen = (s, bug) => { setScreen(s); if (bug) setSelectedBug(bug); };

  // Drag handlers
  const onDragStart = (e) => {
    setDragging(true);
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    startY.current = clientY;
    startDragY.current = dragY;
  };
  const onDragMove = (e) => {
    if (!dragging) return;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const newY = Math.max(80, Math.min(700, startDragY.current + (clientY - startY.current)));
    setDragY(newY);
  };
  const onDragEnd = () => setDragging(false);

  useEffect(() => {
    if (dragging) {
      window.addEventListener("mousemove", onDragMove);
      window.addEventListener("mouseup", onDragEnd);
      window.addEventListener("touchmove", onDragMove);
      window.addEventListener("touchend", onDragEnd);
      return () => { window.removeEventListener("mousemove", onDragMove); window.removeEventListener("mouseup", onDragEnd); window.removeEventListener("touchmove", onDragMove); window.removeEventListener("touchend", onDragEnd); };
    }
  }, [dragging]);

  const BackBtn = ({ onClick }) => (
    <button onClick={onClick} style={{ width: 36, height: 36, borderRadius: 11, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#E8E6F0" strokeWidth="2.5" strokeLinecap="round"><path d="M15 18l-6-6 6-6"/></svg>
    </button>
  );

  const JiraBadge = ({ k, s }) => {
    if (!k) return null;
    const c = s === "Done" ? "#4ECDC4" : s === "In Progress" ? "#A78BFA" : "#FF8A3D";
    return (<div style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(0,82,204,0.1)", border: "1px solid rgba(0,82,204,0.2)", borderRadius: 7, padding: "2px 7px" }}>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M11.21 8.727l-3.483 3.484a.4.4 0 000 .566l3.483 3.483a.4.4 0 00.566 0l3.483-3.483a.4.4 0 000-.566l-3.483-3.484a.4.4 0 00-.566 0z" fill="#2684FF"/></svg>
      <span style={{ fontSize: 10, fontWeight: 700, color: "#4C9AFF" }}>{k}</span>
      <div style={{ width: 5, height: 5, borderRadius: "50%", background: c }} />
    </div>);
  };

  // ===== FAKE HOST APP (Android) =====
  const FakeApp = () => (
    <div style={{ height: "100%", background: "#1A1A2E", padding: "0" }}>
      {/* Android status bar */}
      <div style={{ padding: "6px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 11, fontWeight: 500, color: "#999" }}>9:41</span>
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", width: 10, height: 10, borderRadius: "50%", background: "#111", border: "1px solid rgba(255,255,255,0.06)" }} />
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="#888"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z"/></svg>
          <svg width="12" height="10" viewBox="0 0 17 12"><path d="M1 8h2v4H1zM5 5h2v7H5zM9 3h2v9H9zM13 0h2v12h-2z" fill="#888"/></svg>
          <svg width="18" height="10" viewBox="0 0 27 12"><rect x="0" y="1" width="22" height="10" rx="2.5" stroke="#888" strokeWidth="1" fill="none"/><rect x="1.5" y="2.5" width="15" height="7" rx="1.5" fill="#4ECDC4"/></svg>
        </div>
      </div>
      {/* App header */}
      <div style={{ padding: "10px 20px 14px" }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#E0E0E8" }}>My App</div>
        <div style={{ fontSize: 12, color: "#666680", marginTop: 2 }}>대시보드</div>
      </div>
      {/* Search bar */}
      <div style={{ margin: "0 20px 14px", height: 44, borderRadius: 22, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", padding: "0 16px", gap: 8 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        <span style={{ fontSize: 13, color: "#444" }}>검색...</span>
      </div>
      {/* Cards */}
      <div style={{ padding: "0 20px" }}>
        <div style={{ height: 120, borderRadius: 16, background: "linear-gradient(135deg, rgba(167,139,250,0.08), rgba(78,205,196,0.05))", border: "1px solid rgba(255,255,255,0.04)", marginBottom: 12, padding: 16 }}>
          <div style={{ width: 80, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.08)", marginBottom: 10 }} />
          <div style={{ width: 160, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.05)", marginBottom: 8 }} />
          <div style={{ width: 120, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.04)" }} />
        </div>
        <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
          <div style={{ flex: 1, height: 90, borderRadius: 14, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.04)", padding: 14 }}>
            <div style={{ width: 40, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.07)", marginBottom: 8 }} />
            <div style={{ width: 60, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.04)" }} />
          </div>
          <div style={{ flex: 1, height: 90, borderRadius: 14, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.04)", padding: 14 }}>
            <div style={{ width: 50, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.07)", marginBottom: 8 }} />
            <div style={{ width: 40, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.04)" }} />
          </div>
        </div>
        <div style={{ height: 70, borderRadius: 14, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.04)", marginBottom: 12 }} />
        <div style={{ height: 70, borderRadius: 14, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.04)", marginBottom: 12 }} />
        <div style={{ height: 90, borderRadius: 14, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.03)" }} />
      </div>
      {/* Material 3 Bottom Nav */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 64, borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(26,26,46,0.95)", display: "flex", justifyContent: "space-around", alignItems: "center", padding: "0 10px" }}>
        {["🏠","🔍","💬","👤"].map((e,i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            {i === 0 && <div style={{ width: 48, height: 28, borderRadius: 14, background: "rgba(167,139,250,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ fontSize: 16 }}>{e}</span></div>}
            {i !== 0 && <span style={{ fontSize: 16, opacity: 0.35 }}>{e}</span>}
          </div>
        ))}
      </div>
      {/* Android gesture bar */}
      <div style={{ position: "absolute", bottom: 6, left: "50%", transform: "translateX(-50%)", width: 100, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.15)" }} />
    </div>
  );

  // Screenshot thumbnail for report screens
  const ScreenshotThumb = ({ size = "full" }) => (
    <div style={{
      width: size === "sm" ? 54 : "100%",
      height: size === "sm" ? 54 : 200,
      borderRadius: size === "sm" ? 10 : 16,
      background: "#1A1A2E",
      border: "1px solid rgba(255,255,255,0.06)",
      overflow: "hidden",
      position: "relative",
      flexShrink: 0,
    }}>
      <div style={{ transform: size === "sm" ? "scale(0.14)" : "scale(0.52)", transformOrigin: "top left", width: 390, height: 844, pointerEvents: "none" }}>
        <FakeApp />
      </div>
      {/* Annotation overlays */}
      {hasRect && <div style={{ position: "absolute", top: size==="sm"?"30%":"28%", left: size==="sm"?"15%":"12%", width: size==="sm"?"70%":"76%", height: size==="sm"?"30%":"24%", border: "2px solid #FF3B5C", borderRadius: 6, background: "rgba(255,59,92,0.06)" }} />}
      {hasArrow && <svg style={{ position: "absolute", top: size==="sm"?"22%":"20%", left: size==="sm"?"20%":"15%", width: size==="sm"?20:60, height: size==="sm"?14:30 }} viewBox="0 0 60 30"><path d="M5 25Q25 2 55 12" stroke="#FFD23F" strokeWidth="2" fill="none"/><polygon points="55,12 47,8 49,16" fill="#FFD23F"/></svg>}
      {hasText && <div style={{ position: "absolute", top: size==="sm"?"18%":"16%", left: size==="sm"?"25%":"18%", background: "rgba(255,210,63,0.9)", color: "#000", padding: size==="sm"?"1px 3px":"2px 8px", borderRadius: 4, fontSize: size==="sm"?4:10, fontWeight: 800 }}>버그!</div>}
    </div>
  );

  return (
    <div style={{ width: 390, height: 844, margin: "0 auto", borderRadius: 28, background: "#09090F", position: "relative", overflow: "hidden", fontFamily: font, color: "#E8E6F0", boxShadow: "0 30px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)" }}>

      {/* ===== MAIN: FAKE APP + FAB ===== */}
      {screen === SCREENS.APP && (
        <div style={{ height: "100%", position: "relative" }}>
          <FakeApp />

          {/* Floating Action Button */}
          <div
            ref={dragRef}
            onMouseDown={onDragStart}
            onTouchStart={onDragStart}
            style={{
              position: "absolute", right: 16, top: dragY,
              zIndex: 100, userSelect: "none", touchAction: "none",
            }}
          >
            {/* Expanded menu */}
            {fabExpanded && (
              <div style={{
                position: "absolute", bottom: 68, right: 0, width: 200,
                background: "rgba(9,9,15,0.95)", backdropFilter: "blur(24px)",
                borderRadius: 20, border: "1px solid rgba(255,255,255,0.1)",
                padding: "8px", boxShadow: "0 12px 40px rgba(0,0,0,0.6)",
                animation: "scaleIn 0.2s ease",
              }}>
                {[
                  { icon: "📸", label: "스크린샷 캡처", desc: "화면을 캡처하고 버그 리포트", action: doCapture, color: "#A78BFA" },
                  { icon: "🎬", label: "화면 녹화", desc: "버그 재현 과정을 영상으로 기록", action: startRecording, color: "#FF3B5C" },
                  { icon: "📋", label: "리포트 기록", desc: "이전 버그 리포트 보기", action: () => { setFabExpanded(false); goScreen(SCREENS.HISTORY); }, color: "#4ECDC4" },
                  { icon: "⚙️", label: "설정", desc: "Jira 연동 및 앱 설정", action: () => { setFabExpanded(false); goScreen(SCREENS.SETTINGS); }, color: "#FFD23F" },
                ].map((item, i) => (
                  <button key={i} onClick={item.action} style={{
                    width: "100%", padding: "12px 14px", borderRadius: 14, cursor: "pointer",
                    background: "transparent", border: "none", display: "flex", alignItems: "center", gap: 12,
                    textAlign: "left", transition: "background 0.15s",
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <div style={{ width: 38, height: 38, borderRadius: 12, background: item.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{item.icon}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#E8E6F0" }}>{item.label}</div>
                      <div style={{ fontSize: 10, color: "#55556A", marginTop: 1 }}>{item.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* FAB button */}
            <button
              onClick={(e) => { e.stopPropagation(); if (!dragging) { if (isRecording) { stopRecording(); } else { setFabExpanded(!fabExpanded); } } }}
              style={{
                width: 56, height: 56, borderRadius: isRecording ? 28 : 18, border: "none", cursor: "pointer",
                background: isRecording ? "linear-gradient(135deg, #FF3B5C, #CC2244)" : fabExpanded ? "linear-gradient(135deg, #FF3B5C, #FF6B81)" : "linear-gradient(135deg, #6D5DD3, #A78BFA)",
                boxShadow: isRecording ? "0 6px 28px rgba(255,59,92,0.5)" : fabExpanded ? "0 6px 28px rgba(255,59,92,0.45)" : "0 6px 28px rgba(109,93,211,0.5)",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",
                transform: fabExpanded ? "rotate(45deg)" : "rotate(0deg)",
                animation: isRecording ? "recPulse 2s ease infinite" : "none",
              }}
            >
              {isRecording ? (
                <div style={{ width: 20, height: 20, borderRadius: 4, background: "#fff" }} />
              ) : fabExpanded ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              ) : (
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              )}
            </button>

            {/* BugShot / Recording label */}
            {!fabExpanded && (
              <div style={{ position: "absolute", right: 64, top: "50%", transform: "translateY(-50%)", background: isRecording ? "rgba(255,59,92,0.95)" : "rgba(9,9,15,0.9)", borderRadius: 10, padding: "5px 10px", whiteSpace: "nowrap", border: isRecording ? "1px solid rgba(255,59,92,0.3)" : "1px solid rgba(255,255,255,0.08)", pointerEvents: "none", display: "flex", alignItems: "center", gap: 6 }}>
                {isRecording ? (
                  <>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#fff", animation: "pulse2 1s infinite" }} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>{fmtTime(recordSec)}</span>
                  </>
                ) : (
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#A78BFA" }}>BugShot</span>
                )}
              </div>
            )}
          </div>

          {/* Click-away overlay */}
          {fabExpanded && <div onClick={() => setFabExpanded(false)} style={{ position: "absolute", inset: 0, zIndex: 90 }} />}

          {/* Recording top bar */}
          {isRecording && (
            <div style={{
              position: "absolute", top: 28, left: 0, right: 0, zIndex: 80,
              display: "flex", justifyContent: "center", animation: "fadeIn 0.3s ease",
            }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 10, padding: "8px 18px",
                background: "rgba(255,59,92,0.92)", backdropFilter: "blur(16px)",
                borderRadius: 24, boxShadow: "0 4px 20px rgba(255,59,92,0.4)",
              }}>
                <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#fff", animation: "pulse2 1s infinite" }} />
                <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", fontFamily: "monospace", letterSpacing: 1 }}>{fmtTime(recordSec)}</span>
                <div style={{ width: 1, height: 16, background: "rgba(255,255,255,0.3)" }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.8)" }}>녹화중</span>
                <button onClick={stopRecording} style={{
                  background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 8,
                  padding: "4px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: 5,
                }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: "#fff" }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>중지</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== CAPTURE FLASH ===== */}
      {flashVisible && (
        <div style={{ position: "absolute", inset: 0, background: "#fff", zIndex: 200, borderRadius: 28, animation: "flashCapture 0.35s ease forwards", pointerEvents: "none" }} />
      )}

      {/* ===== CAPTURED PREVIEW ===== */}
      {screen === SCREENS.CAPTURED && (
        <div style={{ height: "100%", background: "#09090F", display: "flex", flexDirection: "column", animation: "fadeUp 0.35s ease" }}>
          <div style={{ display: "flex", alignItems: "center", padding: "36px 20px 12px", gap: 12 }}>
            <BackBtn onClick={() => { goScreen(SCREENS.APP); setHasRecording(false); }} />
            <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0, flex: 1 }}>{hasRecording ? "녹화 완료" : "스크린샷 캡처 완료"}</h2>
            <button onClick={() => goScreen(SCREENS.ANNOTATE)} style={{ background: "linear-gradient(135deg, #6D5DD3, #A78BFA)", border: "none", padding: "8px 16px", borderRadius: 11, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>편집 →</button>
          </div>
          <div style={{ flex: 1, padding: "0 20px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ flex: 1, borderRadius: 20, overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)", position: "relative" }}>
              <div style={{ width: "100%", height: "100%", background: "#1A1A2E", position: "relative" }}>
                <div style={{ transform: "scale(0.9)", transformOrigin: "top center", width: "111%", marginLeft: "-5.5%", pointerEvents: "none" }}><FakeApp /></div>
              </div>
              <div style={{ position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ background: "rgba(0,0,0,0.7)", borderRadius: 10, padding: "6px 14px", display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ECDC4" }} />
                  <span style={{ fontSize: 11, color: "#ccc", fontWeight: 600 }}>방금 캡처됨</span>
                </div>
                {hasRecording && (
                  <div style={{ background: "rgba(255,59,92,0.9)", borderRadius: 10, padding: "6px 12px", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 12 }}>🎬</span>
                    <span style={{ fontSize: 11, color: "#fff", fontWeight: 700 }}>{fmtTime(recordSec)}</span>
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => { setHasRect(false); setHasArrow(false); setHasText(false); goScreen(SCREENS.ANNOTATE); }} style={{ flex: 1, padding: "14px 0", borderRadius: 14, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#E8E6F0", fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>✏️ 표시 추가</button>
              <button onClick={() => goScreen(SCREENS.REPORT)} style={{ flex: 1, padding: "14px 0", borderRadius: 14, background: "linear-gradient(135deg, #6D5DD3, #A78BFA)", border: "none", color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 4px 16px rgba(109,93,211,0.35)" }}>📝 바로 리포트</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== ANNOTATE ===== */}
      {screen === SCREENS.ANNOTATE && (
        <div style={{ height: "100%", background: "#09090F", display: "flex", flexDirection: "column", animation: "fadeUp 0.3s ease" }}>
          <div style={{ display: "flex", alignItems: "center", padding: "36px 20px 10px", gap: 12 }}>
            <BackBtn onClick={() => goScreen(SCREENS.CAPTURED)} />
            <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0, flex: 1 }}>버그 영역 표시</h2>
            <button onClick={() => goScreen(SCREENS.REPORT)} style={{ background: "linear-gradient(135deg, #6D5DD3, #A78BFA)", border: "none", padding: "8px 16px", borderRadius: 11, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>완료 →</button>
          </div>
          <div style={{ flex: 1, padding: "0 20px", position: "relative" }}>
            <div style={{ height: "100%", borderRadius: 20, overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)", position: "relative", background: "#1A1A2E" }}>
              <div style={{ transform: "scale(0.9)", transformOrigin: "top center", width: "111%", marginLeft: "-5.5%", pointerEvents: "none" }}><FakeApp /></div>
              {/* Annotations */}
              {hasRect && <div style={{ position: "absolute", top: "28%", left: "12%", width: "76%", height: "20%", border: "2.5px solid #FF3B5C", borderRadius: 8, background: "rgba(255,59,92,0.06)", animation: "fadeIn 0.25s ease" }}>
                <div style={{ position: "absolute", top: -12, left: 8, background: "#FF3B5C", color: "#fff", fontSize: 9, fontWeight: 700, padding: "1px 8px", borderRadius: 5 }}>선택 영역</div>
                {[[0,0],[1,0],[0,1],[1,1]].map(([x,y],i) => <div key={i} style={{ position: "absolute", left: x?"auto":-5, right: x?-5:"auto", top: y?"auto":-5, bottom: y?-5:"auto", width: 10, height: 10, borderRadius: 3, background: "#FF3B5C", border: "2px solid #1A1A2E" }} />)}
              </div>}
              {hasArrow && <svg style={{ position: "absolute", top: "20%", left: "15%", animation: "fadeIn 0.25s ease" }} width="80" height="35" viewBox="0 0 80 35"><path d="M5 30Q30 2 75 12" stroke="#FFD23F" strokeWidth="2.5" fill="none" strokeLinecap="round"/><polygon points="75,12 65,8 68,18" fill="#FFD23F"/></svg>}
              {hasText && <div style={{ position: "absolute", top: "16%", left: "18%", background: "rgba(255,210,63,0.9)", color: "#000", padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 800, animation: "fadeIn 0.25s ease" }}>여기 버그!</div>}
            </div>
          </div>
          {/* Annotation toolbar */}
          <div style={{ padding: "12px 20px 28px", display: "flex", gap: 6, justifyContent: "center" }}>
            {[
              { id: "rect", icon: "⬜", label: "영역", action: () => setHasRect(true) },
              { id: "arrow", icon: "➡️", label: "화살표", action: () => setHasArrow(true) },
              { id: "text", icon: "💬", label: "텍스트", action: () => setHasText(true) },
              { id: "pen", icon: "✏️", label: "그리기", action: () => {} },
              { id: "color", icon: "🎨", label: "색상", action: () => {} },
              { id: "undo", icon: "↩️", label: "되돌리기", action: () => { setHasRect(false); setHasArrow(false); setHasText(false); } },
            ].map(t => {
              const active = (t.id === "rect" && hasRect) || (t.id === "arrow" && hasArrow) || (t.id === "text" && hasText);
              return (
                <button key={t.id} onClick={t.action} style={{
                  background: active ? "rgba(167,139,250,0.2)" : "rgba(255,255,255,0.04)",
                  border: active ? "1px solid rgba(167,139,250,0.4)" : "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 13, padding: "10px 12px", cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                }}>
                  <span style={{ fontSize: 17 }}>{t.icon}</span>
                  <span style={{ fontSize: 9, fontWeight: 700, color: active ? "#A78BFA" : "#55556A" }}>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ===== REPORT ===== */}
      {screen === SCREENS.REPORT && (
        <div style={{ height: "100%", background: "#09090F", display: "flex", flexDirection: "column", animation: "fadeUp 0.35s ease" }}>
          <div style={{ display: "flex", alignItems: "center", padding: "36px 20px 12px", gap: 12 }}>
            <BackBtn onClick={() => goScreen(SCREENS.CAPTURED)} />
            <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0, flex: 1 }}>버그 리포트</h2>
            <button onClick={submitReport} disabled={submitting} style={{ background: submitting ? "rgba(109,93,211,0.5)" : "linear-gradient(135deg, #6D5DD3, #A78BFA)", border: "none", padding: "8px 18px", borderRadius: 11, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
              {submitting ? <><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />전송중</> : "제출"}
            </button>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: "0 20px 30px" }}>
            {/* Screenshot preview */}
            <div style={{ display: "flex", gap: 12, marginBottom: hasRecording ? 10 : 16, padding: 12, borderRadius: 14, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <ScreenshotThumb size="sm" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#A78BFA", marginBottom: 4 }}>캡처된 스크린샷</div>
                <div style={{ fontSize: 11, color: "#55556A" }}>표시: {[hasRect&&"영역",hasArrow&&"화살표",hasText&&"텍스트"].filter(Boolean).join(", ")||"없음"}</div>
                <button onClick={() => goScreen(SCREENS.ANNOTATE)} style={{ background: "none", border: "none", color: "#A78BFA", fontSize: 11, fontWeight: 700, cursor: "pointer", padding: 0, marginTop: 4 }}>편집하기 →</button>
              </div>
            </div>

            {/* Recording preview */}
            {hasRecording && (
              <div style={{ display: "flex", gap: 12, marginBottom: 16, padding: 12, borderRadius: 14, background: "rgba(255,59,92,0.04)", border: "1px solid rgba(255,59,92,0.1)" }}>
                <div style={{ width: 54, height: 54, borderRadius: 10, background: "linear-gradient(135deg, rgba(255,59,92,0.15), rgba(255,59,92,0.05))", border: "1px solid rgba(255,59,92,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, position: "relative" }}>
                  <span style={{ fontSize: 22 }}>🎬</span>
                  <div style={{ position: "absolute", bottom: 2, right: 2, background: "#FF3B5C", borderRadius: 4, padding: "0px 4px" }}>
                    <span style={{ fontSize: 8, fontWeight: 800, color: "#fff" }}>{fmtTime(recordSec)}</span>
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#FF3B5C", marginBottom: 4 }}>화면 녹화 첨부됨</div>
                  <div style={{ fontSize: 11, color: "#55556A" }}>{fmtTime(recordSec)} · MP4 · 약 {Math.max(1, Math.round(recordSec * 0.8))}MB</div>
                  <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                    <button style={{ background: "none", border: "none", color: "#FF3B5C", fontSize: 11, fontWeight: 700, cursor: "pointer", padding: 0 }}>재생 ▶</button>
                    <button onClick={() => setHasRecording(false)} style={{ background: "none", border: "none", color: "#55556A", fontSize: 11, fontWeight: 700, cursor: "pointer", padding: 0 }}>삭제</button>
                  </div>
                </div>
              </div>
            )}

            {/* Jira toggle */}
            <div style={{ padding: "11px 14px", borderRadius: 13, marginBottom: 14, background: "linear-gradient(135deg, rgba(0,82,204,0.08), rgba(38,132,255,0.03))", border: "1px solid rgba(0,82,204,0.15)", display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M11.21 8.727l-3.483 3.484a.4.4 0 000 .566l3.483 3.483a.4.4 0 00.566 0l3.483-3.483a.4.4 0 000-.566l-3.483-3.484a.4.4 0 00-.566 0z" fill="#2684FF"/></svg>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#4C9AFF" }}>Jira 동시 등록</span>
                <span style={{ fontSize: 10, color: "#55556A", marginLeft: 6 }}>APP 프로젝트</span>
              </div>
              <div onClick={() => setJiraAuto(!jiraAuto)} style={{ width: 42, height: 24, borderRadius: 12, cursor: "pointer", background: jiraAuto ? "linear-gradient(135deg, #0052CC, #2684FF)" : "rgba(255,255,255,0.08)", padding: 3, transition: "all 0.2s" }}>
                <div style={{ width: 18, height: 18, borderRadius: 9, background: "#fff", transform: jiraAuto ? "translateX(18px)" : "translateX(0)", transition: "all 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }} />
              </div>
            </div>

            {/* Form */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#6B6B80", marginBottom: 7, display: "block" }}>버그 제목</label>
              <input placeholder="간결하게 버그를 설명하세요" value={reportForm.title} onChange={e => setReportForm(p => ({...p, title: e.target.value}))} style={{ width: "100%", padding: "13px 14px", borderRadius: 13, fontSize: 14, background: "rgba(255,255,255,0.035)", border: "1.5px solid rgba(255,255,255,0.07)", color: "#E8E6F0", outline: "none", fontFamily: font, boxSizing: "border-box" }} />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#6B6B80", marginBottom: 7, display: "block" }}>심각도{jiraAuto && <span style={{ color: "#4C9AFF", marginLeft: 6 }}>→ Jira 우선순위</span>}</label>
              <div style={{ display: "flex", gap: 7 }}>
                {Object.entries(severityConfig).map(([key, val]) => (
                  <button key={key} onClick={() => setReportForm(p => ({...p, severity: key}))} style={{
                    flex: 1, padding: "11px 0", borderRadius: 12, textAlign: "center", cursor: "pointer",
                    background: reportForm.severity === key ? val.bg : "rgba(255,255,255,0.025)",
                    border: reportForm.severity === key ? "1.5px solid " + val.color + "55" : "1.5px solid rgba(255,255,255,0.06)",
                  }}>
                    <div style={{ fontSize: 14, marginBottom: 2 }}>{val.icon}</div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: reportForm.severity === key ? val.color : "#55556A" }}>{val.label}</div>
                    {jiraAuto && <div style={{ fontSize: 8, color: "#44445A", marginTop: 1 }}>{val.jira}</div>}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#6B6B80", marginBottom: 7, display: "block" }}>카테고리</label>
              <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                {["UI","Performance","Network","Theme","Auth","Data"].map(c => (
                  <button key={c} onClick={() => setReportForm(p => ({...p, category: c}))} style={{
                    padding: "9px 16px", borderRadius: 11, cursor: "pointer",
                    background: reportForm.category === c ? "rgba(167,139,250,0.12)" : "rgba(255,255,255,0.025)",
                    border: reportForm.category === c ? "1.5px solid rgba(167,139,250,0.35)" : "1.5px solid rgba(255,255,255,0.06)",
                    color: reportForm.category === c ? "#A78BFA" : "#55556A", fontSize: 12, fontWeight: 600,
                  }}>{c}</button>
                ))}
              </div>
            </div>

            {/* Test Case Picker */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#6B6B80", marginBottom: 7, display: "block" }}>테스트 케이스 연동 <span style={{ fontSize: 10, color: "#55556A", fontWeight: 500 }}>선택</span></label>
              {!selectedTC ? (
                <button onClick={() => setTcPickerOpen(!tcPickerOpen)} style={{
                  width: "100%", padding: "13px 14px", borderRadius: 13, cursor: "pointer",
                  background: "rgba(255,255,255,0.035)", border: "1.5px solid rgba(255,255,255,0.07)",
                  display: "flex", alignItems: "center", gap: 10, textAlign: "left",
                }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg, rgba(255,210,63,0.15), rgba(255,210,63,0.05))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🧪</div>
                  <span style={{ fontSize: 13, color: "#55556A", flex: 1 }}>테스트 케이스를 선택하세요</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#55556A" strokeWidth="2" style={{ transition: "transform 0.2s", transform: tcPickerOpen ? "rotate(180deg)" : "rotate(0deg)" }}><path d="M6 9l6 6 6-6"/></svg>
                </button>
              ) : (
                <div style={{
                  padding: "11px 14px", borderRadius: 13,
                  background: "rgba(255,210,63,0.06)", border: "1.5px solid rgba(255,210,63,0.2)",
                  display: "flex", alignItems: "center", gap: 10,
                }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255,59,92,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: "#FF3B5C" }}>FAIL</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "#FFD23F" }}>{selectedTC.id}</span>
                      <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 5, background: "rgba(255,255,255,0.06)", color: "#8B8BA0", fontWeight: 600 }}>{selectedTC.priority}</span>
                    </div>
                    <div style={{ fontSize: 11, color: "#ccc", marginTop: 2, fontWeight: 600 }}>{selectedTC.name}</div>
                    <div style={{ fontSize: 10, color: "#55556A", marginTop: 1 }}>{selectedTC.suite} · {selectedTC.steps}단계</div>
                  </div>
                  <button onClick={() => { setSelectedTC(null); setTcPickerOpen(false); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" stroke="#55556A" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              )}
              {tcPickerOpen && !selectedTC && (
                <div style={{ marginTop: 8, borderRadius: 13, overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(9,9,15,0.98)", animation: "fadeIn 0.2s ease" }}>
                  {/* Search */}
                  <div style={{ padding: "10px 12px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#44445A" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                      <input value={tcSearch} onChange={e => setTcSearch(e.target.value)} placeholder="TC ID 또는 이름 검색..." style={{ background: "none", border: "none", outline: "none", color: "#E8E6F0", fontSize: 12, fontFamily: font, width: "100%"}} />
                    </div>
                  </div>
                  {/* TC List grouped by suite */}
                  <div style={{ maxHeight: 220, overflow: "auto" }}>
                    {[...new Set(mockTestCases.map(t => t.suite))].map(suite => {
                      const items = mockTestCases.filter(t => t.suite === suite && (tcSearch === "" || t.id.toLowerCase().includes(tcSearch.toLowerCase()) || t.name.includes(tcSearch)));
                      if (items.length === 0) return null;
                      return (
                        <div key={suite}>
                          <div style={{ padding: "8px 14px 4px", fontSize: 10, fontWeight: 700, color: "#44445A", letterSpacing: 0.5, textTransform: "uppercase" }}>{suite}</div>
                          {items.map(tc => (
                            <button key={tc.id} onClick={() => { setSelectedTC(tc); setTcPickerOpen(false); setTcSearch(""); }} style={{
                              width: "100%", padding: "10px 14px", background: "none", border: "none", borderBottom: "1px solid rgba(255,255,255,0.03)",
                              display: "flex", alignItems: "center", gap: 10, cursor: "pointer", textAlign: "left",
                              transition: "background 0.1s",
                            }}
                              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                              onMouseLeave={e => e.currentTarget.style.background = "none"}
                            >
                              <div style={{
                                width: 24, height: 24, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                                background: tc.status === "fail" ? "rgba(255,59,92,0.12)" : "rgba(78,205,196,0.12)",
                              }}>
                                <span style={{ fontSize: 9, fontWeight: 800, color: tc.status === "fail" ? "#FF3B5C" : "#4ECDC4" }}>{tc.status === "fail" ? "✗" : "✓"}</span>
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                  <span style={{ fontSize: 11, fontWeight: 800, color: "#FFD23F" }}>{tc.id}</span>
                                  <span style={{ fontSize: 9, padding: "1px 5px", borderRadius: 4, background: "rgba(255,255,255,0.05)", color: "#6B6B80", fontWeight: 600 }}>{tc.priority}</span>
                                </div>
                                <div style={{ fontSize: 11, color: "#aaa", marginTop: 1 }}>{tc.name}</div>
                              </div>
                              <span style={{ fontSize: 10, color: "#44445A" }}>{tc.steps}단계</span>
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#6B6B80", marginBottom: 7, display: "block" }}>상세 설명</label>
              <textarea rows={3} placeholder="재현 단계, 예상/실제 동작..." value={reportForm.desc} onChange={e => setReportForm(p => ({...p, desc: e.target.value}))} style={{ width: "100%", padding: "13px 14px", borderRadius: 13, fontSize: 13, background: "rgba(255,255,255,0.035)", border: "1.5px solid rgba(255,255,255,0.07)", color: "#E8E6F0", outline: "none", resize: "none", fontFamily: font, boxSizing: "border-box", lineHeight: 1.6 }} />
            </div>

            {/* Device Info Card */}
            <div style={{ marginTop: 14, borderRadius: 14, overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
              <button onClick={() => setDeviceExpanded(!deviceExpanded)} style={{
                width: "100%", padding: "13px 16px", background: "none", border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, background: "linear-gradient(135deg, rgba(78,205,196,0.15), rgba(78,205,196,0.05))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>📱</div>
                <div style={{ flex: 1, textAlign: "left" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#E8E6F0" }}>디바이스 정보 <span style={{ fontSize: 10, color: "#4ECDC4", marginLeft: 4, fontWeight: 600 }}>자동 수집됨</span></div>
                  <div style={{ fontSize: 10, color: "#55556A", marginTop: 1 }}>{deviceInfo.model} · {deviceInfo.os}</div>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#55556A" strokeWidth="2" style={{ transition: "transform 0.2s", transform: deviceExpanded ? "rotate(180deg)" : "rotate(0deg)" }}><path d="M6 9l6 6 6-6"/></svg>
              </button>
              {deviceExpanded && (
                <div style={{ padding: "0 16px 14px", animation: "fadeIn 0.2s ease" }}>
                  <div style={{ height: 1, background: "rgba(255,255,255,0.05)", marginBottom: 10 }} />
                  {[
                    { icon: "📱", label: "기기", val: deviceInfo.model, color: "#A78BFA" },
                    { icon: "⚙️", label: "OS 버전", val: deviceInfo.os, color: "#4C9AFF" },
                    { icon: "📦", label: "앱 버전", val: deviceInfo.appVer, color: "#4ECDC4" },
                  ].map((d, i, arr) => (
                    <div key={i} style={{
                      display: "flex", alignItems: "center", gap: 8, padding: "7px 0",
                      borderBottom: i < arr.length - 1 ? "1px solid rgba(255,255,255,0.03)" : "none",
                    }}>
                      <span style={{ fontSize: 12, width: 18, textAlign: "center", flexShrink: 0 }}>{d.icon}</span>
                      <span style={{ fontSize: 11, color: "#6B6B80", fontWeight: 600, width: 60, flexShrink: 0 }}>{d.label}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: d.color, flex: 1, textAlign: "right" }}>{d.val}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Repro Steps Card */}
            <div style={{ marginTop: 10, borderRadius: 14, overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
              <button onClick={() => setStepsExpanded(!stepsExpanded)} style={{
                width: "100%", padding: "13px 16px", background: "none", border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, background: "linear-gradient(135deg, rgba(167,139,250,0.15), rgba(167,139,250,0.05))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>👆</div>
                <div style={{ flex: 1, textAlign: "left" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#E8E6F0" }}>재현 스텝 <span style={{ fontSize: 10, color: "#A78BFA", marginLeft: 4, fontWeight: 600 }}>자동 기록</span></div>
                  <div style={{ fontSize: 10, color: "#55556A", marginTop: 1 }}>{mockReproSteps.length}단계 · 마지막 8초간 기록</div>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#55556A" strokeWidth="2" style={{ transition: "transform 0.2s", transform: stepsExpanded ? "rotate(180deg)" : "rotate(0deg)" }}><path d="M6 9l6 6 6-6"/></svg>
              </button>
              {stepsExpanded && (
                <div style={{ padding: "0 14px 14px", animation: "fadeIn 0.2s ease" }}>
                  <div style={{ height: 1, background: "rgba(255,255,255,0.05)", marginBottom: 8 }} />
                  {mockReproSteps.map((s, i) => {
                    const isErr = s.type === "error";
                    const iconMap = { launch: "🚀", tap: "👆", input: "⌨️", scroll: "📜", error: "❌" };
                    return (
                      <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "6px 0", borderBottom: i < mockReproSteps.length - 1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 16, paddingTop: 2, flexShrink: 0 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: isErr ? "#FF3B5C" : "#A78BFA", border: isErr ? "none" : "2px solid #15151F" }} />
                          {i < mockReproSteps.length - 1 && <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.05)", marginTop: 2 }} />}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                            <span style={{ fontSize: 11 }}>{iconMap[s.type]}</span>
                            <span style={{ fontSize: 11, fontWeight: 700, color: isErr ? "#FF3B5C" : "#E8E6F0" }}>{s.action}</span>
                          </div>
                          <div style={{ fontSize: 10, color: "#55556A", marginTop: 1 }}>{s.target}</div>
                        </div>
                        <span style={{ fontSize: 9, color: "#44445A", fontFamily: "monospace", flexShrink: 0, paddingTop: 2 }}>{s.time}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Console Logs Card */}
            <div style={{ marginTop: 10, borderRadius: 14, overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
              <button onClick={() => setLogsExpanded(!logsExpanded)} style={{
                width: "100%", padding: "13px 16px", background: "none", border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, background: "linear-gradient(135deg, rgba(255,138,61,0.15), rgba(255,138,61,0.05))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>📋</div>
                <div style={{ flex: 1, textAlign: "left" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#E8E6F0" }}>콘솔 로그 <span style={{ fontSize: 10, color: "#FF8A3D", marginLeft: 4, fontWeight: 600 }}>Logcat</span></div>
                  <div style={{ fontSize: 10, color: "#55556A", marginTop: 1 }}>{mockConsoleLogs.filter(l=>l.level==="E").length}개 에러 · {mockConsoleLogs.length}줄 캡처</div>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#55556A" strokeWidth="2" style={{ transition: "transform 0.2s", transform: logsExpanded ? "rotate(180deg)" : "rotate(0deg)" }}><path d="M6 9l6 6 6-6"/></svg>
              </button>
              {logsExpanded && (
                <div style={{ padding: "0 10px 10px", animation: "fadeIn 0.2s ease" }}>
                  <div style={{ height: 1, background: "rgba(255,255,255,0.05)", marginBottom: 6 }} />
                  <div style={{ background: "rgba(0,0,0,0.3)", borderRadius: 10, padding: "8px 10px", fontFamily: "'Roboto Mono', monospace" }}>
                    {mockConsoleLogs.map((l, i) => {
                      const colors = { E: "#FF3B5C", W: "#FFD23F", I: "#4ECDC4", D: "#6B6B80" };
                      const bgColors = { E: "rgba(255,59,92,0.08)", W: "rgba(255,210,63,0.05)", I: "transparent", D: "transparent" };
                      return (
                        <div key={i} style={{ display: "flex", gap: 6, padding: "4px 6px", borderRadius: 6, background: bgColors[l.level], marginBottom: 2 }}>
                          <span style={{ fontSize: 9, color: "#44445A", width: 52, flexShrink: 0 }}>{l.time}</span>
                          <span style={{ fontSize: 9, fontWeight: 800, color: colors[l.level], width: 12, flexShrink: 0 }}>{l.level}</span>
                          <span style={{ fontSize: 9, color: "#6B6B80", width: 56, flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.tag}</span>
                          <span style={{ fontSize: 9, color: l.level === "E" ? "#FF6B81" : l.level === "W" ? "#FFD23F" : "#888", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.msg}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Network Logs Card */}
            <div style={{ marginTop: 10, borderRadius: 14, overflow: "hidden", border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}>
              <button onClick={() => setNetworkExpanded(!networkExpanded)} style={{
                width: "100%", padding: "13px 16px", background: "none", border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, background: "linear-gradient(135deg, rgba(76,154,255,0.15), rgba(76,154,255,0.05))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>🌐</div>
                <div style={{ flex: 1, textAlign: "left" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#E8E6F0" }}>네트워크 요청 <span style={{ fontSize: 10, color: "#4C9AFF", marginLeft: 4, fontWeight: 600 }}>자동 기록</span></div>
                  <div style={{ fontSize: 10, color: "#55556A", marginTop: 1 }}>{mockNetworkLogs.filter(n=>n.failed).length}개 실패 · {mockNetworkLogs.length}건 캡처</div>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#55556A" strokeWidth="2" style={{ transition: "transform 0.2s", transform: networkExpanded ? "rotate(180deg)" : "rotate(0deg)" }}><path d="M6 9l6 6 6-6"/></svg>
              </button>
              {networkExpanded && (
                <div style={{ padding: "0 10px 10px", animation: "fadeIn 0.2s ease" }}>
                  <div style={{ height: 1, background: "rgba(255,255,255,0.05)", marginBottom: 6 }} />
                  {mockNetworkLogs.map((n, i) => {
                    const isFail = n.failed;
                    const statusColor = isFail ? "#FF3B5C" : n.status < 300 ? "#4ECDC4" : n.status < 400 ? "#FFD23F" : "#FF3B5C";
                    return (
                      <div key={i} style={{
                        display: "flex", alignItems: "center", gap: 8, padding: "9px 10px", borderRadius: 10,
                        background: isFail ? "rgba(255,59,92,0.06)" : "rgba(255,255,255,0.015)",
                        border: isFail ? "1px solid rgba(255,59,92,0.12)" : "1px solid transparent",
                        marginBottom: 6,
                      }}>
                        <span style={{ fontSize: 9, fontWeight: 800, color: n.method === "POST" ? "#A78BFA" : "#4C9AFF", background: n.method === "POST" ? "rgba(167,139,250,0.1)" : "rgba(76,154,255,0.1)", padding: "2px 6px", borderRadius: 5, flexShrink: 0 }}>{n.method}</span>
                        <div style={{ flex: 1, overflow: "hidden" }}>
                          <div style={{ fontSize: 11, fontWeight: 600, color: isFail ? "#FF6B81" : "#ccc", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.url}</div>
                          <div style={{ fontSize: 9, color: "#44445A", marginTop: 2 }}>{n.time}</div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontSize: 11, fontWeight: 800, color: statusColor }}>{isFail ? "FAIL" : n.status}</div>
                          <div style={{ fontSize: 9, color: "#44445A" }}>{n.duration}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== HISTORY ===== */}
      {screen === SCREENS.HISTORY && (
        <div style={{ height: "100%", background: "#09090F", display: "flex", flexDirection: "column", animation: "fadeUp 0.35s ease" }}>
          <div style={{ display: "flex", alignItems: "center", padding: "36px 20px 12px", gap: 12 }}>
            <BackBtn onClick={() => goScreen(SCREENS.APP)} />
            <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0, flex: 1 }}>리포트 기록</h2>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: "0 20px 20px" }}>
            {mockBugs.map((bug, i) => (
              <div key={bug.id} onClick={() => goScreen(SCREENS.DETAIL, bug)} style={{
                padding: "14px 16px", borderRadius: 16, marginBottom: 10, cursor: "pointer",
                background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.055)",
                animation: "fadeUp 0.35s ease " + (i * 0.06) + "s both",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 7, background: severityConfig[bug.severity].bg, color: severityConfig[bug.severity].color, fontWeight: 700 }}>{severityConfig[bug.severity].icon} {severityConfig[bug.severity].label}</span>
                    <JiraBadge k={bug.jiraKey} s={bug.jiraStatus} />
                    {bug.testCase && <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 6, background: "rgba(255,210,63,0.1)", color: "#FFD23F", fontWeight: 700 }}>🧪 {bug.testCase}</span>}
                  </div>
                  <span style={{ fontSize: 10, color: "#44445A" }}>{bug.timestamp}</span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>{bug.title}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusConfig[bug.status].color }} />
                  <span style={{ fontSize: 11, color: statusConfig[bug.status].color, fontWeight: 600 }}>{statusConfig[bug.status].label}</span>
                  <span style={{ fontSize: 11, color: "#44445A", marginLeft: "auto" }}>{bug.assignee}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== DETAIL ===== */}
      {screen === SCREENS.DETAIL && selectedBug && (
        <div style={{ height: "100%", background: "#09090F", display: "flex", flexDirection: "column", animation: "fadeUp 0.35s ease" }}>
          <div style={{ display: "flex", alignItems: "center", padding: "36px 20px 10px", gap: 12 }}>
            <BackBtn onClick={() => goScreen(SCREENS.HISTORY)} />
            <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0, flex: 1 }}>버그 상세</h2>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: "0 20px 30px" }}>
            <div style={{ padding: 18, borderRadius: 18, marginBottom: 14, background: "linear-gradient(165deg, " + severityConfig[selectedBug.severity].color + "0D, transparent)", border: "1px solid " + severityConfig[selectedBug.severity].color + "18" }}>
              <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, padding: "3px 9px", borderRadius: 7, background: severityConfig[selectedBug.severity].bg, color: severityConfig[selectedBug.severity].color, fontWeight: 700 }}>{severityConfig[selectedBug.severity].icon} {severityConfig[selectedBug.severity].label}</span>
                <span style={{ fontSize: 11, padding: "3px 9px", borderRadius: 7, background: statusConfig[selectedBug.status].bg || "rgba(255,255,255,0.05)", color: statusConfig[selectedBug.status].color, fontWeight: 700 }}>{statusConfig[selectedBug.status].label}</span>
                <JiraBadge k={selectedBug.jiraKey} s={selectedBug.jiraStatus} />
                {selectedBug.testCase && <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 7, background: "rgba(255,210,63,0.1)", border: "1px solid rgba(255,210,63,0.15)", color: "#FFD23F", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>🧪 {selectedBug.testCase}</span>}
              </div>
              <h3 style={{ fontSize: 19, fontWeight: 900, margin: "0 0 8px" }}>{selectedBug.title}</h3>
              <p style={{ fontSize: 13, color: "#8B8BA0", margin: 0, lineHeight: 1.6 }}>{selectedBug.desc}</p>
            </div>
            <ScreenshotThumb size="full" />
            <div style={{ padding: 16, borderRadius: 14, marginTop: 14, background: "rgba(0,82,204,0.06)", border: "1px solid rgba(0,82,204,0.12)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M11.21 8.727l-3.483 3.484a.4.4 0 000 .566l3.483 3.483a.4.4 0 00.566 0l3.483-3.483a.4.4 0 000-.566l-3.483-3.484a.4.4 0 00-.566 0z" fill="#2684FF"/></svg>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#4C9AFF" }}>Jira 이슈</span>
              </div>
              {[{l:"이슈 키",v:selectedBug.jiraKey},{l:"상태",v:selectedBug.jiraStatus},{l:"우선순위",v:severityConfig[selectedBug.severity].jira}].map((m,i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: i<2?"1px solid rgba(255,255,255,0.04)":"none" }}>
                  <span style={{ fontSize: 12, color: "#6B6B80" }}>{m.l}</span>
                  <span style={{ fontSize: 12, fontWeight: 700 }}>{m.v}</span>
                </div>
              ))}
            </div>

            {/* Test Case in Detail */}
            {selectedBug.testCase && (() => {
              const tc = mockTestCases.find(t => t.id === selectedBug.testCase);
              if (!tc) return null;
              return (
                <div style={{ padding: 16, borderRadius: 14, marginTop: 14, background: "rgba(255,210,63,0.04)", border: "1px solid rgba(255,210,63,0.12)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <span style={{ fontSize: 15 }}>🧪</span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#FFD23F" }}>테스트 케이스</span>
                    <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 6, background: tc.status === "fail" ? "rgba(255,59,92,0.1)" : "rgba(78,205,196,0.1)", color: tc.status === "fail" ? "#FF3B5C" : "#4ECDC4", fontWeight: 700, marginLeft: "auto" }}>{tc.status === "fail" ? "FAIL" : "PASS"}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      background: tc.status === "fail" ? "rgba(255,59,92,0.12)" : "rgba(78,205,196,0.12)",
                    }}>
                      <span style={{ fontSize: 12, fontWeight: 900, color: tc.status === "fail" ? "#FF3B5C" : "#4ECDC4" }}>{tc.status === "fail" ? "✗" : "✓"}</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 800, color: "#FFD23F" }}>{tc.id}</span>
                        <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 5, background: "rgba(255,255,255,0.06)", color: "#8B8BA0", fontWeight: 600 }}>{tc.priority}</span>
                      </div>
                      <div style={{ fontSize: 12, color: "#ccc", marginTop: 2, fontWeight: 600 }}>{tc.name}</div>
                    </div>
                  </div>
                  {[
                    { l: "테스트 스위트", v: tc.suite },
                    { l: "실행 단계", v: tc.steps + "단계" },
                  ].map((m, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", marginTop: i === 0 ? 8 : 0, borderBottom: i < 1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                      <span style={{ fontSize: 11, color: "#6B6B80" }}>{m.l}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#ccc" }}>{m.v}</span>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Device Info in Detail */}
            <div style={{ padding: 16, borderRadius: 14, marginTop: 14, background: "rgba(78,205,196,0.04)", border: "1px solid rgba(78,205,196,0.1)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 15 }}>📱</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#4ECDC4" }}>디바이스 정보</span>
                <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 6, background: "rgba(78,205,196,0.1)", color: "#4ECDC4", fontWeight: 700, marginLeft: "auto" }}>자동 수집</span>
              </div>
              {selectedBug.device && [
                { icon: "📱", l: "기기", v: selectedBug.device.model },
                { icon: "⚙️", l: "OS", v: selectedBug.device.os },
                { icon: "📦", l: "앱 버전", v: selectedBug.device.appVer },
              ].map((d, i, arr) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: i < arr.length - 1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                  <span style={{ fontSize: 11, width: 16, textAlign: "center" }}>{d.icon}</span>
                  <span style={{ fontSize: 11, color: "#6B6B80", fontWeight: 600, width: 56 }}>{d.l}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#ccc", flex: 1, textAlign: "right" }}>{d.v}</span>
                </div>
              ))}
            </div>

            {/* Repro Steps in Detail */}
            <div style={{ padding: 16, borderRadius: 14, marginTop: 14, background: "rgba(167,139,250,0.04)", border: "1px solid rgba(167,139,250,0.1)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 15 }}>👆</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#A78BFA" }}>재현 스텝</span>
                <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 6, background: "rgba(167,139,250,0.1)", color: "#A78BFA", fontWeight: 700, marginLeft: "auto" }}>{mockReproSteps.length}단계</span>
              </div>
              {mockReproSteps.map((s, i) => {
                const isErr = s.type === "error";
                const iconMap = { launch: "🚀", tap: "👆", input: "⌨️", scroll: "📜", error: "❌" };
                return (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "5px 0", borderBottom: i < mockReproSteps.length - 1 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                    <span style={{ fontSize: 10, width: 16, textAlign: "center", paddingTop: 1, flexShrink: 0 }}>{iconMap[s.type]}</span>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: isErr ? "#FF3B5C" : "#ccc" }}>{s.action}</span>
                      <div style={{ fontSize: 10, color: "#55556A" }}>{s.target}</div>
                    </div>
                    <span style={{ fontSize: 9, color: "#44445A", fontFamily: "monospace", flexShrink: 0 }}>{s.time}</span>
                  </div>
                );
              })}
            </div>

            {/* Console Logs in Detail */}
            <div style={{ padding: 16, borderRadius: 14, marginTop: 14, background: "rgba(255,138,61,0.04)", border: "1px solid rgba(255,138,61,0.1)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 15 }}>📋</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#FF8A3D" }}>콘솔 로그</span>
                <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 6, background: "rgba(255,59,92,0.1)", color: "#FF3B5C", fontWeight: 700, marginLeft: "auto" }}>{mockConsoleLogs.filter(l=>l.level==="E").length} 에러</span>
              </div>
              <div style={{ background: "rgba(0,0,0,0.3)", borderRadius: 8, padding: "6px 8px", fontFamily: "'Roboto Mono', monospace" }}>
                {mockConsoleLogs.map((l, i) => {
                  const colors = { E: "#FF3B5C", W: "#FFD23F", I: "#4ECDC4", D: "#6B6B80" };
                  return (
                    <div key={i} style={{ display: "flex", gap: 5, padding: "3px 4px", borderRadius: 4, background: l.level === "E" ? "rgba(255,59,92,0.08)" : "transparent", marginBottom: 1 }}>
                      <span style={{ fontSize: 9, color: "#44445A", width: 50, flexShrink: 0 }}>{l.time}</span>
                      <span style={{ fontSize: 9, fontWeight: 800, color: colors[l.level], width: 10, flexShrink: 0 }}>{l.level}</span>
                      <span style={{ fontSize: 9, color: "#6B6B80", width: 52, flexShrink: 0 }}>{l.tag}</span>
                      <span style={{ fontSize: 9, color: l.level === "E" ? "#FF6B81" : "#888", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.msg}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Network Logs in Detail */}
            <div style={{ padding: 16, borderRadius: 14, marginTop: 14, background: "rgba(76,154,255,0.04)", border: "1px solid rgba(76,154,255,0.1)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 15 }}>🌐</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#4C9AFF" }}>네트워크 요청</span>
                <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 6, background: mockNetworkLogs.some(n=>n.failed) ? "rgba(255,59,92,0.1)" : "rgba(78,205,196,0.1)", color: mockNetworkLogs.some(n=>n.failed) ? "#FF3B5C" : "#4ECDC4", fontWeight: 700, marginLeft: "auto" }}>{mockNetworkLogs.filter(n=>n.failed).length > 0 ? mockNetworkLogs.filter(n=>n.failed).length + " 실패" : "정상"}</span>
              </div>
              {mockNetworkLogs.map((n, i) => {
                const isFail = n.failed;
                const statusColor = isFail ? "#FF3B5C" : n.status < 300 ? "#4ECDC4" : "#FFD23F";
                return (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "7px 8px", borderRadius: 8, marginBottom: 4,
                    background: isFail ? "rgba(255,59,92,0.06)" : "rgba(255,255,255,0.015)",
                    border: isFail ? "1px solid rgba(255,59,92,0.1)" : "1px solid transparent",
                  }}>
                    <span style={{ fontSize: 9, fontWeight: 800, color: n.method === "POST" ? "#A78BFA" : "#4C9AFF", padding: "1px 5px", borderRadius: 4, background: n.method === "POST" ? "rgba(167,139,250,0.1)" : "rgba(76,154,255,0.1)", flexShrink: 0 }}>{n.method}</span>
                    <span style={{ fontSize: 10, color: isFail ? "#FF6B81" : "#ccc", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 600 }}>{n.url}</span>
                    <span style={{ fontSize: 10, fontWeight: 800, color: statusColor, flexShrink: 0 }}>{isFail ? "FAIL" : n.status}</span>
                    <span style={{ fontSize: 9, color: "#44445A", flexShrink: 0 }}>{n.duration}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===== SETTINGS ===== */}
      {screen === SCREENS.SETTINGS && (
        <div style={{ height: "100%", background: "#09090F", display: "flex", flexDirection: "column", animation: "fadeUp 0.35s ease" }}>
          <div style={{ display: "flex", alignItems: "center", padding: "36px 20px 12px", gap: 12 }}>
            <BackBtn onClick={() => goScreen(SCREENS.APP)} />
            <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0, flex: 1 }}>설정</h2>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: "0 20px 30px" }}>
            {/* Jira Connection */}
            <div style={{ padding: 18, borderRadius: 18, marginBottom: 16, background: "linear-gradient(160deg, rgba(0,82,204,0.1), rgba(0,82,204,0.03))", border: "1px solid rgba(0,82,204,0.2)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: "linear-gradient(135deg, #0052CC, #2684FF)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M11.21 8.727l-3.483 3.484a.4.4 0 000 .566l3.483 3.483a.4.4 0 00.566 0l3.483-3.483a.4.4 0 000-.566l-3.483-3.484a.4.4 0 00-.566 0z" fill="#fff"/></svg>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>Jira Cloud</div>
                  <div style={{ fontSize: 11, color: "#4C9AFF" }}>team-bugshot.atlassian.net</div>
                </div>
                <div style={{ padding: "4px 10px", borderRadius: 8, background: "rgba(78,205,196,0.12)", display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ECDC4" }} />
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#4ECDC4" }}>연결됨</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button style={{ flex: 1, padding: "9px 0", borderRadius: 10, background: "rgba(0,82,204,0.15)", border: "1px solid rgba(0,82,204,0.25)", color: "#4C9AFF", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>계정 변경</button>
                <button style={{ flex: 1, padding: "9px 0", borderRadius: 10, background: "rgba(255,59,92,0.08)", border: "1px solid rgba(255,59,92,0.15)", color: "#FF3B5C", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>연결 해제</button>
              </div>
            </div>

            <label style={{ fontSize: 12, fontWeight: 700, color: "#6B6B80", marginBottom: 10, display: "block" }}>기본 설정</label>
            {[
              { label: "기본 프로젝트", val: "APP · 모바일 앱" },
              { label: "기본 이슈 유형", val: "🐛 Bug" },
              { label: "기본 스프린트", val: "Sprint 14" },
            ].map((s,i) => (
              <div key={i} style={{ padding: "14px 16px", borderRadius: 14, marginBottom: 8, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{s.label}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 12, color: "#A78BFA", fontWeight: 600 }}>{s.val}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#55556A" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
                </div>
              </div>
            ))}

            <label style={{ fontSize: 12, fontWeight: 700, color: "#6B6B80", marginBottom: 10, marginTop: 18, display: "block" }}>동기화</label>
            {[
              { label: "상태 양방향 동기화", on: true },
              { label: "스크린샷 자동 첨부", on: true },
              { label: "담당자 자동 매핑", on: false },
            ].map((s,i) => (
              <div key={i} style={{ padding: "14px 16px", borderRadius: 14, marginBottom: 8, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{s.label}</span>
                <div style={{ width: 42, height: 24, borderRadius: 12, background: s.on ? "linear-gradient(135deg, #0052CC, #2684FF)" : "rgba(255,255,255,0.08)", padding: 3 }}>
                  <div style={{ width: 18, height: 18, borderRadius: 9, background: "#fff", transform: s.on ? "translateX(18px)" : "translateX(0)", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== TOAST ===== */}
      {toast && (
        <div style={{
          position: "absolute", bottom: 60, left: 24, right: 24, zIndex: 300,
          padding: "14px 18px", borderRadius: 16,
          background: "linear-gradient(135deg, rgba(0,82,204,0.95), rgba(0,101,255,0.9))",
          backdropFilter: "blur(20px)", animation: "slideUp 0.35s ease",
          boxShadow: "0 8px 32px rgba(0,82,204,0.4)",
          textAlign: "center", fontSize: 14, fontWeight: 800, color: "#fff",
        }}>{toast}</div>
      )}

      {/* Submitted overlay */}
      {submitted && screen === SCREENS.REPORT && (
        <div style={{ position: "absolute", inset: 0, background: "rgba(9,9,15,0.85)", zIndex: 250, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 28, animation: "fadeIn 0.3s ease" }}>
          <div style={{ textAlign: "center", animation: "scaleIn 0.35s ease" }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>✅</div>
            <div style={{ fontSize: 20, fontWeight: 900, marginBottom: 4 }}>등록 완료!</div>
            <div style={{ fontSize: 13, color: "#A78BFA" }}>APP-143 · Jira에 이슈가 생성되었습니다</div>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700;800;900&display=swap');
        *{box-sizing:border-box;-webkit-font-smoothing:antialiased}
        ::-webkit-scrollbar{display:none}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes flashCapture{0%{opacity:0.8}100%{opacity:0}}
        @keyframes scaleIn{from{opacity:0;transform:scale(0.85)}to{opacity:1;transform:scale(1)}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes pulse2{0%,100%{opacity:1}50%{opacity:0.2}}
        @keyframes recPulse{0%,100%{box-shadow:0 6px 28px rgba(255,59,92,0.5)}50%{box-shadow:0 6px 40px rgba(255,59,92,0.8),0 0 0 8px rgba(255,59,92,0.15)}}
        input::placeholder,textarea::placeholder{color:#3E3E52}
        input:focus,textarea:focus{border-color:rgba(167,139,250,0.4)!important}
      `}</style>
    </div>
  );
}
