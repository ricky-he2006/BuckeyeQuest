import { useEffect, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import {
  askStory,
  askStudentQuestion,
  askTeacher,
  generateTermPlan,
  joinClass,
  loadClassPlan,
  narrate,
  publishClassPlan,
  recommendStudentLevel,
  syncStudentProgress,
} from "./api";
import type { ClassroomSnapshot } from "./api";
import {
  curriculumForGrade,
  freshData,
  gamesForGrade,
  termPlanForGrade,
} from "./data";
import {
  loadData,
  resetData,
  saveData,
  startGame,
  updateStudent,
} from "./store";
import type { AppData, Student } from "./types";
import { TermPlanExplorer } from "./features/teacher/TermPlanExplorer";

type View = "demo" | "teacher" | "student";
const publicStudentOrigin = () =>
  import.meta.env.VITE_PUBLIC_STUDENT_ORIGIN?.trim().replace(/\/+$/, "") ||
  "";

const studentJoinOrigin = () => {
  const configured = publicStudentOrigin();
  if (configured) return configured;
  const studentPort =
    window.location.port === "5173" ? "5174" : window.location.port;
  return `${window.location.protocol}//${window.location.hostname}${studentPort ? `:${studentPort}` : ""}`;
};

const joinUrl = (classCode: string) => {
  return `${studentJoinOrigin()}/student?class=${encodeURIComponent(classCode)}`;
};

function localProgressIsNewer(local: Student, remote: Student) {
  if (local.currentGame && !remote.currentGame) return true;
  if (
    local.currentGame &&
    remote.currentGame &&
    local.currentGame.scenarioIndex > remote.currentGame.scenarioIndex
  )
    return true;
  return local.gameHistory.length > remote.gameHistory.length;
}

function applyClassroomSnapshot(
  current: AppData,
  remote: ClassroomSnapshot,
): AppData {
  const localStudents = new Map(
    current.students.map((student) => [student.id, student]),
  );
  const students = remote.students.map((remoteStudent) => {
    const localStudent = localStudents.get(remoteStudent.id);
    if (localStudent && localProgressIsNewer(localStudent, remoteStudent)) {
      return {
        ...remoteStudent,
        currentGame: localStudent.currentGame,
        gameHistory: localStudent.gameHistory,
        learningLevel: localStudent.learningLevel,
        levelNotice: localStudent.levelNotice,
      };
    }
    return remoteStudent;
  });
  return {
    ...current,
    teacher: {
      ...current.teacher,
      grade: remote.teacherGrade,
      students: students.map((student) => student.id),
    },
    termPlan: remote.termPlan,
    students,
  };
}

export default function App() {
  const requestedClassCode = (
    new URLSearchParams(window.location.search).get("class") || ""
  )
    .trim()
    .toUpperCase();
  const [view, setView] = useState<View>(() => {
    if (window.location.pathname.includes("student")) return "student";
    if (window.location.pathname.includes("demo")) return "demo";
    return "teacher";
  });
  const [data, setData] = useState<AppData>(loadData);
  const [studentId, setStudentId] = useState(
    () => {
      const params = new URLSearchParams(window.location.search);
      return params.get("student") || (params.get("class") ? "" : "s-ava");
    },
  );
  const [joiningClass, setJoiningClass] = useState(
    () => Boolean(requestedClassCode && !new URLSearchParams(window.location.search).get("student")),
  );
  const [toast, setToast] = useState("");
  const activeStudent = data.students.find((s) => s.id === studentId);
  const classCodeForJoin = requestedClassCode || data.teacher.classCode;
  const setAndSave = (next: AppData) => {
    setData(next);
    saveData(next);
    if (view === "teacher") {
      void publishClassPlan(next);
      return;
    }
    const changedStudent = next.students.find((student) => student.id === studentId);
    if (changedStudent) {
      void syncStudentProgress(next.teacher.classCode, changedStudent);
    }
  };
  useEffect(() => {
    if (view !== "student" && view !== "teacher") return;
    const classCode = requestedClassCode || data.teacher.classCode;
    const syncClassroom = () =>
      void loadClassPlan(classCode).then((remote) => {
        if (!remote) return;
        setData((current) => {
          const next = applyClassroomSnapshot(current, remote);
          saveData(next);
          return next;
        });
      });
    syncClassroom();
    const interval = window.setInterval(syncClassroom, 2500);
    return () => window.clearInterval(interval);
  }, [view, requestedClassCode, data.teacher.classCode]);
  useEffect(() => {
    if (view === "teacher") void publishClassPlan(data);
  }, [view]);
  const reset = () => {
    const next = resetData();
    setData(next);
    setStudentId("s-ava");
    setJoiningClass(false);
    void publishClassPlan(next, { replaceStudents: true });
    setToast("Demo reset — ready for the next walkthrough.");
    setTimeout(() => setToast(""), 2500);
  };
  const joinStudent = async (name: string) => {
    const { result, error } = await joinClass({
      classCode: classCodeForJoin,
      name,
    });
    if (!result) return error;
    const next = applyClassroomSnapshot(data, result.classroom);
    setData(next);
    saveData(next);
    setStudentId(result.student.id);
    setJoiningClass(false);
    window.history.replaceState(
      null,
      "",
      `/student?class=${encodeURIComponent(classCodeForJoin)}&student=${encodeURIComponent(result.student.id)}`,
    );
    setToast(`Welcome, ${result.student.name}! Your teacher-assigned learning day is ready.`);
    setTimeout(() => setToast(""), 3000);
    return "";
  };
  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setView("demo")}>
          <span className="brand-mark">✦</span>
          <span>
            Buckeye<span className="brand-accent">Quest</span>
          </span>
        </button>
        <div className="top-actions">
          <span className="live-dot" /> Demo workspace{" "}
          <button className="reset-link" onClick={reset}>
            Reset demo
          </button>
        </div>
      </header>
      {toast && <div className="toast">✓ {toast}</div>}
      <InstallPrompt />
      {view === "demo" && <DemoHome onView={setView} />}
      {view === "teacher" && (
        <TeacherView
          data={data}
          onView={setView}
          onReset={reset}
          onStudentSelect={(id) => {
            setStudentId(id);
            setView("student");
          }}
        />
      )}
      {view === "student" &&
        (joiningClass || (!activeStudent && Boolean(requestedClassCode))) && (
          <StudentJoinGate classCode={classCodeForJoin} onJoin={joinStudent} />
      )}
      {view === "student" && !joiningClass && activeStudent && (
        <StudentView
          data={data}
          student={activeStudent}
          onData={setAndSave}
          onView={setView}
        />
      )}
      {view === "teacher" && <ClassSetup data={data} onData={setAndSave} />}
      {view === "teacher" && (
        <TeacherControls data={data} onData={setAndSave} />
      )}
      {view === "teacher" && <StandardsEvidence data={data} />}
      {view === "teacher" && (
        <TeacherExtras data={data} onData={setAndSave} onView={setView} />
      )}
      {view === "teacher" && (
        <StudentRecommendations
          data={data}
          onLaunch={(id, gameId) => {
            localStorage.setItem("buckeyequest:selected-game", gameId);
            setStudentId(id);
            setView("student");
          }}
        />
      )}
      {view === "teacher" && (
        <AdaptiveUpdates data={data} onData={setAndSave} />
      )}
      {view === "teacher" && <StudentGrowthProfiles data={data} />}
      {view === "teacher" && <TeacherPlanner data={data} onData={setAndSave} />}
      {view === "teacher" && <TermPlanExplorer data={data} />}
      {view === "student" && !joiningClass && activeStudent && !activeStudent.currentGame && (
        <StudentGameContext data={data} student={activeStudent} />
      )}
    </div>
  );
}

function StudentJoinGate({
  classCode,
  onJoin,
}: {
  classCode: string;
  onJoin: (name: string) => Promise<string>;
}) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || loading) return;
    setLoading(true);
    setMessage("");
    const error = await onJoin(name.trim());
    if (error) setMessage(error);
    setLoading(false);
  };
  return (
    <main className="join-screen">
      <section className="join-card">
        <span className="brand-mark">✦</span>
        <span className="section-kicker">TEACHER-ASSIGNED LEARNING DAY</span>
        <h1>Join your class.</h1>
        <p>
          Your teacher sets the grade-level plan and learning missions. Enter
          your name to see only your assigned learning day.
        </p>
        <div className="join-code">
          <span>CLASS CODE</span>
          <strong>{classCode}</strong>
        </div>
        <form onSubmit={submit}>
          <label>
            Your name
            <input
              aria-label="Your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Type your first name"
              maxLength={80}
              autoFocus
            />
          </label>
          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? "Joining…" : "Join my learning day →"}
          </button>
        </form>
        {message && <p className="join-error" role="alert">{message}</p>}
        <small>
          This class code joins a classroom; it is not a password or account.
        </small>
      </section>
    </main>
  );
}

function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState<Event | null>(null);
  useEffect(() => {
    const ready = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event);
    };
    window.addEventListener("beforeinstallprompt", ready);
    return () => window.removeEventListener("beforeinstallprompt", ready);
  }, []);
  if (!installEvent)
    return (
      <div
        style={{
          position: "fixed",
          right: 24,
          bottom: 60,
          zIndex: 4,
          color: "#6b7c8d",
          font: "10px DM Mono",
        }}
      >
        Offline-ready PWA
      </div>
    );
  return (
    <button
      className="outline-btn"
      style={{
        position: "fixed",
        right: 24,
        bottom: 60,
        zIndex: 4,
        background: "#fff",
        fontSize: 11,
      }}
      onClick={async () => {
        const promptEvent = installEvent as Event & {
          prompt: () => Promise<void>;
          userChoice: Promise<{ outcome: string }>;
        };
        await promptEvent.prompt();
        setInstallEvent(null);
      }}
    >
      Install BuckeyeQuest
    </button>
  );
}

function StudentGrowthProfiles({ data }: { data: AppData }) {
  const [studentId, setStudentId] = useState(data.students[0]?.id || "");
  const student =
    data.students.find((candidate) => candidate.id === studentId) ||
    data.students[0];
  if (!student) return null;
  const latest = student.gameHistory[0];
  const completed = student.gameHistory.length;
  return (
    <section
      aria-label="Student growth profile"
      style={{
        maxWidth: 1100,
        margin: "12px auto",
        padding: 22,
        background: "#fff",
        border: "1px solid #dfe7e2",
        borderRadius: 8,
      }}
    >
      <div className="panel-heading">
        <div>
          <span className="section-kicker">STUDENT GROWTH STORY</span>
          <h2>See the next best support for each learner.</h2>
        </div>
        <select
          value={studentId}
          onChange={(event) => setStudentId(event.target.value)}
          style={{
            padding: "8px 10px",
            border: "1px solid #cbd9d5",
            borderRadius: 5,
            background: "#fff",
          }}
        >
          {data.students.map((candidate) => (
            <option key={candidate.id} value={candidate.id}>
              {candidate.name}
            </option>
          ))}
        </select>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 10,
          marginTop: 14,
        }}
      >
        <GrowthStat label="Grade" value={student.grade} />
        <GrowthStat label="Journeys" value={String(completed)} />
        <GrowthStat
          label="Latest score"
          value={latest ? `${latest.score}%` : "Not started"}
        />
        <GrowthStat label="Challenge" value={student.learningLevel} />
      </div>
      <div
        style={{
          marginTop: 14,
          padding: 13,
          borderRadius: 6,
          background: "#eef8f3",
          color: "#49605c",
          fontSize: 13,
        }}
      >
        <strong>Next coaching move: </strong>
        {!latest
          ? `Start a ${student.grade} grade journey and collect a first reasoning sample.`
          : latest.score < 70
            ? "Use the evidence organizer and one guided retry before the next journey."
            : student.learningLevel === "stretch"
              ? "Offer a richer tradeoff or source-comparison challenge."
              : "Ask for one more explanation using evidence before increasing the challenge."}
      </div>
    </section>
  );
}

function GrowthStat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ padding: 12, border: "1px solid #edf1ef", borderRadius: 6 }}>
      <small style={{ color: "#6b7c8d", display: "block" }}>{label}</small>
      <strong style={{ display: "block", marginTop: 5, fontSize: 14 }}>
        {value}
      </strong>
    </div>
  );
}

function ClassSetup({
  data,
  onData,
}: {
  data: AppData;
  onData: (next: AppData) => void;
}) {
  const grades = ["1st", "2nd", "3rd", "4th", "5th"];
  const lenses: Record<
    string,
    { focus: string; objective: string; support: string }
  > = {
    "1st": {
      focus: "Story & sequence",
      objective: "Put historical events in order.",
      support: "Use short sentences, pictures, and read-aloud prompts.",
    },
    "2nd": {
      focus: "People & perspective",
      objective: "Notice how different people experience the same moment.",
      support: "Define key words and invite students to explain feelings.",
    },
    "3rd": {
      focus: "Cause & effect",
      objective: "Connect a choice to what happened next.",
      support: "Use a simple because/so organizer.",
    },
    "4th": {
      focus: "Evidence & context",
      objective: "Use an artifact to support an explanation.",
      support: "Ask students to point to evidence in the primary source.",
    },
    "5th": {
      focus: "Reasoning & civic action",
      objective: "Evaluate strategies people used to create change.",
      support: "Compare choices and defend a decision with evidence.",
    },
  };
  const lens = lenses[data.teacher.grade] || lenses["5th"];
  const updateGrade = (grade: string) =>
    onData({
      ...data,
      teacher: { ...data.teacher, grade },
      students: data.students.map((student) =>
        data.teacher.students.includes(student.id)
          ? { ...student, grade, currentGame: null, levelNotice: undefined }
          : student,
      ),
      termPlan: termPlanForGrade(grade),
    });
  return (
    <section
      style={{
        maxWidth: 1100,
        margin: "18px auto 0",
        padding: "14px 22px",
        background: "#eef8f3",
        border: "1px solid #cbe6d9",
        borderRadius: 8,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 20,
        flexWrap: "wrap",
      }}
    >
      <div>
        <span className="section-kicker">CLASS SETUP</span>
        <strong style={{ display: "block", marginTop: 5 }}>
          Ricky’s {data.teacher.grade} classroom ·{" "}
          {data.teacher.students.length} registered students
        </strong>
        <small style={{ color: "#6b7c8d" }}>
          Students joining with {data.teacher.classCode} appear in this teacher
          roster.
        </small>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ borderLeft: "1px solid #cbe6d9", paddingLeft: 18 }}>
          <span className="section-kicker">
            GRADE LENS · {lens.focus.toUpperCase()}
          </span>
          <strong style={{ display: "block", marginTop: 4, fontSize: 12 }}>
            {lens.objective}
          </strong>
          <small style={{ color: "#6b7c8d" }}>{lens.support}</small>
        </div>
        <label style={{ fontSize: 12, color: "#6b7c8d" }}>
          Grade{" "}
          <select
            value={data.teacher.grade}
            onChange={(event) => updateGrade(event.target.value)}
            style={{
              marginLeft: 8,
              padding: "8px 10px",
              border: "1px solid #cbd9d5",
              borderRadius: 5,
              background: "#fff",
              color: "#102a43",
            }}
          >
            {grades.map((grade) => (
              <option key={grade}>{grade}</option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}

function StandardsEvidence({ data }: { data: AppData }) {
  const profile = curriculumForGrade(data.teacher.grade);
  return (
    <section
      aria-label="Ohio alignment evidence"
      style={{
        maxWidth: 1100,
        margin: "12px auto",
        padding: "16px 22px",
        border: "1px solid #cbe6d9",
        borderRadius: 8,
        background: "#f7faf8",
      }}
    >
      <div className="panel-heading">
        <div>
          <span className="section-kicker">OHIO ALIGNMENT EVIDENCE</span>
          <h2>{data.teacher.grade} grade learning targets.</h2>
        </div>
        <small style={{ color: "#49605c", maxWidth: 320 }}>
          Planning support only — teachers review against their district
          curriculum.
        </small>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 8,
          marginTop: 13,
        }}
      >
        {Object.entries(profile.subjects).map(([subject, detail]) => (
          <div
            key={subject}
            style={{
              background: "#fff",
              padding: 11,
              borderRadius: 5,
              border: "1px solid #dfe7e2",
            }}
          >
            <strong style={{ fontSize: 12 }}>{subject}</strong>
            <small style={{ display: "block", color: "#1677ff", marginTop: 5 }}>
              {detail.standard}
            </small>
            <small
              style={{
                display: "block",
                color: "#6b7c8d",
                marginTop: 4,
                lineHeight: 1.35,
              }}
            >
              {detail.focus}
            </small>
          </div>
        ))}
      </div>
    </section>
  );
}

function TeacherControls({
  data,
  onData,
}: {
  data: AppData;
  onData: (next: AppData) => void;
}) {
  const settings = data.teacher.settings;
  const update = (next: Partial<typeof settings>) =>
    onData({
      ...data,
      teacher: { ...data.teacher, settings: { ...settings, ...next } },
    });
  return (
    <section
      aria-label="Teacher learning settings"
      style={{
        maxWidth: 1100,
        margin: "12px auto",
        padding: "12px 22px",
        border: "1px solid #dfe7e2",
        borderRadius: 8,
        background: "#fff",
        display: "flex",
        gap: 18,
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <span className="section-kicker">TEACHER SETTINGS</span>
      <label style={{ fontSize: 12, color: "#49605c" }}>
        Journey mode{" "}
        <select
          aria-label="Journey mode"
          value={settings.gameMode}
          onChange={(event) =>
            update({ gameMode: event.target.value as "free" | "guided" })
          }
          style={{
            marginLeft: 7,
            padding: "6px 8px",
            border: "1px solid #cbd9d5",
            borderRadius: 4,
          }}
        >
          <option value="guided">Guided</option>
          <option value="free">Free choice</option>
        </select>
      </label>
      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          fontSize: 12,
          color: "#49605c",
        }}
      >
        <input
          aria-label="Show hints"
          type="checkbox"
          checked={settings.showHints}
          onChange={(event) => update({ showHints: event.target.checked })}
        />{" "}
        Show student hints
      </label>
      <label
        style={{
          flex: "1 1 280px",
          minWidth: 240,
          fontSize: 12,
          color: "#49605c",
        }}
      >
        Specific learning goal
        <input
          aria-label="Specific learning goal"
          value={settings.learningGoal}
          onChange={(event) => update({ learningGoal: event.target.value })}
          placeholder="What should students learn?"
          style={{
            display: "block",
            width: "100%",
            marginTop: 5,
            padding: "7px 9px",
            border: "1px solid #cbd9d5",
            borderRadius: 4,
          }}
        />
      </label>
      <small style={{ color: "#6b7c8d" }}>
        These settings affect every grade-level journey.
      </small>
    </section>
  );
}

function TeacherExtras({
  data,
  onData,
  onView,
}: {
  data: AppData;
  onData: (next: AppData) => void;
  onView: (view: View) => void;
}) {
  const grades = ["1st", "2nd", "3rd", "4th", "5th"];
  const updateStudentGrade = (studentId: string, grade: string) =>
    onData({
      ...data,
      students: data.students.map((student) =>
        student.id === studentId
          ? { ...student, grade, currentGame: null, levelNotice: undefined }
          : student,
      ),
    });
  const availableGames = gamesForGrade(data.teacher.grade, data.games);
  const profile = curriculumForGrade(data.teacher.grade);
  const thisWeek = data.students
    .flatMap((student) => student.gameHistory)
    .filter((game) => game.date >= "2026-07-13").length;
  const lastWeek = data.students
    .flatMap((student) => student.gameHistory)
    .filter((game) => game.date < "2026-07-13").length;
  return (
    <section
      style={{ maxWidth: 1100, margin: "18px auto", display: "grid", gap: 14 }}
    >
      <div
        style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 14 }}
      >
        <div className="panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">WEEKLY PULSE</span>
              <h2>What changed this week?</h2>
            </div>
            <span className="online-pill">
              <i /> Live roster
            </span>
          </div>
          <div style={{ display: "flex", gap: 28, marginTop: 18 }}>
            <div>
              <strong style={{ font: "600 30px Playfair Display" }}>
                {thisWeek}
              </strong>
              <small style={{ display: "block", color: "#6b7c8d" }}>
                journeys this week
              </small>
            </div>
            <div>
              <strong style={{ font: "600 30px Playfair Display" }}>
                {lastWeek}
              </strong>
              <small style={{ display: "block", color: "#6b7c8d" }}>
                journeys before this week
              </small>
            </div>
            <div>
              <strong style={{ font: "600 30px Playfair Display" }}>
                {
                  data.students.filter(
                    (student) =>
                      student.currentGame && !student.currentGame.completed,
                  ).length
                }
              </strong>
              <small style={{ display: "block", color: "#6b7c8d" }}>
                currently playing
              </small>
            </div>
          </div>
        </div>
        <div className="panel">
          <span className="section-kicker">OHIO GRADE LENS</span>
          <h2>{data.teacher.grade} grade priorities.</h2>
          <div style={{ display: "grid", gap: 6, marginTop: 15 }}>
            {Object.entries(profile.subjects).map(([subject, detail]) => (
              <span key={subject} style={{ fontSize: 11, color: "#49605c" }}>
                <strong>{subject}:</strong> {detail.focus}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <span className="section-kicker">
              JOURNEY LIBRARY · {data.teacher.grade.toUpperCase()}
            </span>
            <h2>Choose a learning journey.</h2>
            <small style={{ color: "#6b7c8d" }}>
              Only journeys designed for this grade are shown.
            </small>
          </div>
          <span style={{ color: "#6b7c8d", fontSize: 12 }}>
            {availableGames.length} grade-level journeys
          </span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${Math.min(availableGames.length, 3)}, 1fr)`,
            gap: 10,
            marginTop: 15,
          }}
        >
          {availableGames.map((game) => (
            <button
              key={game.id}
              onClick={() => {
                localStorage.setItem("buckeyequest:selected-game", game.id);
                onView("student");
              }}
              style={{
                textAlign: "left",
                border: "1px solid #dfe7e2",
                background: "#fff",
                borderRadius: 7,
                padding: 15,
                cursor: "pointer",
                color: "#102a43",
              }}
            >
              <span style={{ fontSize: 28 }}>{game.artifact}</span>
              <strong
                style={{
                  display: "block",
                  margin: "8px 0 5px",
                  fontFamily: "Playfair Display",
                }}
              >
                {game.title}
              </strong>
              <small
                style={{ display: "block", color: "#6b7c8d", lineHeight: 1.4 }}
              >
                {game.description}
              </small>
              <span
                style={{
                  display: "block",
                  color: "#1677ff",
                  fontSize: 10,
                  marginTop: 12,
                }}
              >
                {game.subject} ·{" "}
                {profile.subjects[game.subject]?.standard || game.standard} →
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="panel">
        <div className="panel-heading">
          <div>
            <span className="section-kicker">ROSTER ASSIGNMENTS</span>
            <h2>Set each student’s level.</h2>
          </div>
          <span style={{ color: "#6b7c8d", fontSize: 12 }}>
            Changes save automatically
          </span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 8,
            marginTop: 15,
          }}
        >
          {data.students.map((student) => (
            <div
              key={student.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 12px",
                border: "1px solid #edf1ef",
                borderRadius: 5,
              }}
            >
              <span style={{ fontSize: 12 }}>
                <strong>{student.name}</strong>
                <small
                  style={{ display: "block", color: "#6b7c8d", marginTop: 3 }}
                >
                  {student.currentGame && !student.currentGame.completed
                    ? "Currently playing"
                    : "Ready to play"}
                </small>
              </span>
              <select
                value={student.grade}
                onChange={(event) =>
                  updateStudentGrade(student.id, event.target.value)
                }
                style={{
                  padding: "6px 8px",
                  border: "1px solid #cbd9d5",
                  borderRadius: 4,
                  background: "#fff",
                }}
              >
                {grades.map((grade) => (
                  <option key={grade}>{grade}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function recommendationFor(student: Student, data: AppData) {
  const eligible = gamesForGrade(student.grade, data.games);
  const recentScore = student.gameHistory[0]?.score;
  const byId = (id: string) => eligible.find((game) => game.id === id);
  if (student.learningLevel === "stretch")
    return {
      game: byId("railroad-game") || byId("seneca-falls-game") || eligible[0],
      reason:
        "Strong recent reasoning—this journey adds richer evidence and tradeoffs.",
    };
  if (recentScore !== undefined && recentScore < 65)
    return {
      game: byId("main-idea-game") || byId("weather-game") || eligible[0],
      reason:
        "Build confidence with a focused, scaffolded evidence task before the next challenge.",
    };
  if (!student.gameHistory.length)
    return {
      game: byId("seneca-falls-game") || byId("weather-game") || eligible[0],
      reason: "A strong first journey that introduces the class learning goal.",
    };
  const rotation = eligible.filter(
    (game) =>
      !student.gameHistory.some(
        (history) =>
          history.gameId === game.id ||
          history.gameId.startsWith(`${game.id}-`),
      ),
  );
  return {
    game:
      rotation[student.name.length % Math.max(rotation.length, 1)] ||
      eligible[0],
    reason: "A grade-level next step chosen to broaden the student’s practice.",
  };
}

function StudentRecommendations({
  data,
  onLaunch,
}: {
  data: AppData;
  onLaunch: (studentId: string, gameId: string) => void;
}) {
  return (
    <section
      aria-label="Personalized next journeys"
      style={{
        maxWidth: 1100,
        margin: "12px auto",
        padding: 22,
        background: "#eef8f3",
        border: "1px solid #cbe6d9",
        borderRadius: 8,
      }}
    >
      <div className="panel-heading">
        <div>
          <span className="section-kicker">PERSONALIZED NEXT JOURNEYS</span>
          <h2>What should each student do next?</h2>
          <small style={{ color: "#6b7c8d" }}>
            Recommendations use the student’s grade, latest result, and
            challenge level.
          </small>
        </div>
        <span style={{ color: "#1677ff", font: "11px DM Mono" }}>AI-READY</span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 10,
          marginTop: 16,
        }}
      >
        {data.students.map((student) => {
          const recommendation = recommendationFor(student, data);
          return (
            <div
              key={student.id}
              style={{
                background: "#fff",
                border: "1px solid #dfe7e2",
                borderRadius: 7,
                padding: 14,
                display: "grid",
                gap: 7,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <strong>{student.name}</strong>
                <span style={{ color: "#1677ff", font: "10px DM Mono" }}>
                  {student.grade} · {student.learningLevel}
                </span>
              </div>
              <div style={{ fontSize: 13 }}>
                <span style={{ fontSize: 19, marginRight: 7 }}>
                  {recommendation.game.artifact}
                </span>
                <strong>{recommendation.game.title}</strong>
              </div>
              <small style={{ color: "#6b7c8d", lineHeight: 1.4 }}>
                {recommendation.reason}
              </small>
              <button
                className="outline-btn"
                onClick={() => onLaunch(student.id, recommendation.game.id)}
                style={{
                  justifySelf: "start",
                  padding: "8px 11px",
                  fontSize: 12,
                }}
              >
                Start with {student.name.split(" ")[0]} →
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function AdaptiveUpdates({
  data,
  onData,
}: {
  data: AppData;
  onData: (next: AppData) => void;
}) {
  const updates = data.students.filter((student) => student.levelNotice);
  return (
    <section
      aria-label="AI level updates"
      style={{
        maxWidth: 1100,
        margin: "12px auto",
        padding: 22,
        background: "#fff9e9",
        border: "1px solid #f1dfb2",
        borderRadius: 8,
      }}
    >
      <div className="panel-heading">
        <div>
          <span className="section-kicker" style={{ color: "#a9782c" }}>
            AI DIFFERENTIATION
          </span>
          <h2>Level updates to review.</h2>
        </div>
        <small style={{ color: "#8b6a32" }}>
          {updates.length
            ? `${updates.length} student update${updates.length === 1 ? "" : "s"}`
            : "No new updates"}
        </small>
      </div>
      {updates.length ? (
        <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
          {updates.map((student) => (
            <div
              key={student.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 14,
                padding: "10px 12px",
                background: "#fff",
                borderRadius: 6,
              }}
            >
              <div style={{ flex: 1, minWidth: 220 }}>
                <strong>{student.name}</strong>
                <small
                  style={{ display: "block", color: "#6b7c8d", marginTop: 3 }}
                >
                  {student.levelNotice?.reason}
                </small>
                {student.levelNotice?.evidence?.length ? (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 5,
                      marginTop: 7,
                    }}
                  >
                    {student.levelNotice.evidence.map((item) => (
                      <span
                        key={item}
                        style={{
                          color: "#6b7c8d",
                          background: "#f7faf8",
                          borderRadius: 4,
                          padding: "3px 5px",
                          fontSize: 10,
                        }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : null}
                {student.levelNotice?.source === "seeded-demo" ? (
                  <small
                    style={{
                      display: "block",
                      color: "#8b6a32",
                      marginTop: 7,
                      fontSize: 10,
                    }}
                  >
                    Visible demo example based on Noah’s recorded result.
                  </small>
                ) : null}
              </div>
              <span
                style={{
                  color: "#a9782c",
                  font: "11px DM Mono",
                  whiteSpace: "nowrap",
                }}
              >
                {student.levelNotice?.from} → {student.levelNotice?.to}
              </span>
              <span style={{ display: "flex", gap: 6 }}>
                <button
                  className="outline-btn"
                  style={{ padding: "6px 8px", fontSize: 11 }}
                  aria-label={`Approve ${student.name}'s ${student.levelNotice?.to} learning level`}
                  onClick={() =>
                    onData({
                      ...data,
                      students: data.students.map((candidate) =>
                        candidate.id === student.id
                          ? {
                              ...candidate,
                              learningLevel: candidate.levelNotice!.to,
                              levelNotice: undefined,
                            }
                          : candidate,
                      ),
                    })
                  }
                >
                  Approve level
                </button>
                <button
                  className="outline-btn"
                  style={{ padding: "6px 8px", fontSize: 11 }}
                  aria-label={`Keep ${student.name}'s current learning level`}
                  onClick={() =>
                    onData({
                      ...data,
                      students: data.students.map((candidate) =>
                        candidate.id === student.id
                          ? { ...candidate, levelNotice: undefined }
                          : candidate,
                      ),
                    })
                  }
                >
                  Keep current
                </button>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ color: "#6b7c8d", fontSize: 12, margin: "12px 0 0" }}>
          When a student completes a journey strongly, BuckeyeQuest can
          recommend a one-step challenge increase and explain the evidence.
        </p>
      )}
    </section>
  );
}

function StudentGameContext({
  data,
  student,
}: {
  data: AppData;
  student: Student;
}) {
  const selectedId =
    typeof localStorage !== "undefined"
      ? localStorage.getItem("buckeyequest:selected-game")
      : null;
  const availableGames = gamesForGrade(student.grade, data.games);
  const game =
    availableGames.find((candidate) => candidate.id === selectedId) ||
    availableGames[0];
  return (
    <div
      style={{
        maxWidth: 1100,
        margin: "18px auto -12px",
        padding: "10px 18px",
        background: "#eef8f3",
        border: "1px solid #cbe6d9",
        borderRadius: 7,
        color: "#49605c",
        fontSize: 12,
      }}
    >
      Selected {student.name}’s {student.grade} grade journey:{" "}
      <strong style={{ color: "#102a43" }}>{game.title}</strong> ·{" "}
      {game.subject} ·{" "}
      {curriculumForGrade(student.grade).subjects[game.subject]?.standard}
    </div>
  );
}

function TeacherPlanner({
  data,
  onData,
}: {
  data: AppData;
  onData: (next: AppData) => void;
}) {
  const [start, setStart] = useState(data.termPlan.termStart);
  const [end, setEnd] = useState(data.termPlan.termEnd);
  const [subjects, setSubjects] = useState(
    "Reading, Math, Science, History, Creative Lab",
  );
  const [planningNote, setPlanningNote] = useState("");
  const [loading, setLoading] = useState(false);
  const generate = async () => {
    setLoading(true);
    const profile = curriculumForGrade(data.teacher.grade);
    const selectedSubjects = subjects
      .split(",")
      .map((subject) => subject.trim())
      .filter(Boolean);
    const plan = await generateTermPlan({
      grade: data.teacher.grade,
      termStart: start,
      termEnd: end,
      subjects: selectedSubjects,
      standards: selectedSubjects
        .map((subject) => profile.subjects[subject]?.standard)
        .filter(Boolean),
      learningGoal: `${data.teacher.settings.learningGoal}${planningNote.trim() ? ` Additional teacher direction: ${planningNote.trim()}` : ""}`,
    });
    if (plan) onData({ ...data, termPlan: plan });
    setLoading(false);
  };
  return (
    <section
      style={{
        maxWidth: 1100,
        margin: "18px auto",
        padding: 26,
        background: "#102a43",
        color: "#fff",
        borderRadius: 8,
      }}
    >
      <div className="panel-heading">
        <div>
          <span className="section-kicker" style={{ color: "#91c9c0" }}>
            AI TERM PLANNER
          </span>
          <h2 style={{ color: "#fff" }}>Plan the whole school year.</h2>
          <p style={{ color: "#a8c2bd", margin: 0, fontSize: 13 }}>
            Generate weekly units and a daily rhythm for {data.teacher.grade}{" "}
            grade, including recess, lunch, transitions, and reflection.
          </p>
          <small style={{ color: "#91c9c0", fontSize: 11 }}>
            {data.termPlan.weeks.length} weeks ·{" "}
            {data.termPlan.blocks.length / 5} blocks per day
          </small>
        </div>
        <span className="ai-orb">✦</span>
      </div>
      <div
        style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}
      >
        <label style={{ fontSize: 11, color: "#a8c2bd" }}>
          START
          <input
            type="date"
            value={start}
            onChange={(event) => setStart(event.target.value)}
            style={{
              display: "block",
              marginTop: 5,
              padding: 9,
              borderRadius: 4,
              border: 0,
            }}
          />
        </label>
        <label style={{ fontSize: 11, color: "#a8c2bd" }}>
          END
          <input
            type="date"
            value={end}
            onChange={(event) => setEnd(event.target.value)}
            style={{
              display: "block",
              marginTop: 5,
              padding: 9,
              borderRadius: 4,
              border: 0,
            }}
          />
        </label>
        <label
          style={{ flex: 1, minWidth: 260, fontSize: 11, color: "#a8c2bd" }}
        >
          SUBJECTS
          <input
            value={subjects}
            onChange={(event) => setSubjects(event.target.value)}
            style={{
              display: "block",
              width: "100%",
              marginTop: 5,
              padding: 10,
              borderRadius: 4,
              border: 0,
            }}
          />
        </label>
        <label
          style={{
            flex: "1 1 320px",
            minWidth: 260,
            fontSize: 11,
            color: "#a8c2bd",
          }}
        >
          TEACHER OVERRIDE
          <input
            value={planningNote}
            onChange={(event) => setPlanningNote(event.target.value)}
            placeholder="e.g. Add extra reading intervention on Tuesdays"
            style={{
              display: "block",
              width: "100%",
              marginTop: 5,
              padding: 10,
              borderRadius: 4,
              border: 0,
            }}
          />
        </label>
        <button
          className="primary-btn"
          onClick={generate}
          disabled={loading}
          style={{ alignSelf: "end" }}
        >
          {loading ? "Planning…" : "Generate with AI →"}
        </button>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginTop: 22,
          padding: "13px 15px",
          borderRadius: 6,
          background: "#1b4059",
        }}
      >
        <span style={{ fontSize: 22 }}>✓</span>
        <span>
          <strong style={{ display: "block", fontSize: 13 }}>
            {data.termPlan.weeks.length} weekly units are ready to review.
          </strong>
          <small style={{ color: "#a8c2bd", lineHeight: 1.4 }}>
            Use the Term Plan Explorer below to open a unit, inspect its daily rhythm, and see lesson-level details.
          </small>
        </span>
      </div>
    </section>
  );
}

function WeeklySchedule({ data }: { data: AppData }) {
  const icons: Record<string, string> = {
    Reading: "🔎",
    Science: "🌦️",
    Math: "🍎",
    History: "📜",
    "Creative Lab": "✦",
  };
  const colors = ["#e7f0ff", "#e8f7ef", "#fff1df", "#f0eaff", "#ffe8e8"];
  const days = ["MON", "TUE", "WED", "THU", "FRI"].map((day, index) => {
    const block = data.termPlan.blocks.find(
      (candidate) => candidate.day === day && candidate.type === "lesson",
    );
    return {
      day,
      date: "",
      subject: block?.subject || "Learning",
      title: block?.title || "Learning block",
      color: colors[index],
      icon: icons[block?.subject || ""] || "✦",
    };
  });
  return (
    <section
      style={{
        maxWidth: 1100,
        margin: "18px auto 60px",
        padding: "24px 26px",
        background: "#fff",
        border: "1px solid #dfe7e2",
        borderRadius: 8,
      }}
    >
      <div className="panel-heading">
        <div>
          <span className="section-kicker">WEEK OF JULY 17</span>
          <h2>Ricky’s learning schedule</h2>
        </div>
        <span style={{ color: "#6b7c8d", fontSize: 12 }}>
          {data.teacher.grade} grade · {data.teacher.classCode}
        </span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 10,
          marginTop: 18,
        }}
      >
        {days.map((item) => (
          <div
            key={item.day}
            style={{
              background: item.color,
              borderRadius: 7,
              padding: 13,
              minHeight: 130,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                color: "#6b7c8d",
                font: "10px DM Mono",
              }}
            >
              <span>{item.day}</span>
              <strong>{item.date}</strong>
            </div>
            <div style={{ fontSize: 24, margin: "15px 0 8px" }}>
              {item.icon}
            </div>
            <small style={{ color: "#6b7c8d", fontSize: 10 }}>
              {item.subject}
            </small>
            <strong style={{ display: "block", fontSize: 12, marginTop: 3 }}>
              {item.title}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function GeneratedSchedule({ data }: { data: AppData }) {
  const days = ["MON", "TUE", "WED", "THU", "FRI"];
  return (
    <section
      style={{
        maxWidth: 1100,
        margin: "18px auto 60px",
        padding: "24px 26px",
        background: "#102a43",
        color: "#fff",
        borderRadius: 8,
      }}
    >
      <div className="panel-heading">
        <div>
          <span className="section-kicker" style={{ color: "#91c9c0" }}>
            GENERATED DAILY BLOCKS
          </span>
          <h2 style={{ color: "#fff" }}>The AI plan, day by day.</h2>
        </div>
        <span style={{ color: "#a8c2bd", font: "10px DM Mono" }}>
          {data.termPlan.termStart} → {data.termPlan.termEnd}
        </span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 10,
          marginTop: 18,
        }}
      >
        {days.map((day) => (
          <div key={day}>
            <strong style={{ font: "10px DM Mono", color: "#91c9c0" }}>
              {day}
            </strong>
            <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
              {data.termPlan.blocks
                .filter((block) => block.day === day)
                .map((block) => (
                  <div
                    key={block.id}
                    style={{
                      padding: "9px 10px",
                      background:
                        block.type === "lesson" ? "#1b4059" : "#32516a",
                      borderRadius: 4,
                    }}
                  >
                    <small style={{ color: "#a8c2bd", font: "9px DM Mono" }}>
                      {block.start} · {block.subject}
                    </small>
                    <strong
                      style={{ display: "block", fontSize: 11, marginTop: 4 }}
                    >
                      {block.title}
                    </strong>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function StudentGradeContext({
  grade,
  level,
}: {
  grade: string;
  level: Student["learningLevel"];
}) {
  const focus: Record<string, string> = {
    "1st": "Tell the story in order.",
    "2nd": "Notice how people see the moment differently.",
    "3rd": "Connect each choice to what happens next.",
    "4th": "Use details from the artifact as evidence.",
    "5th": "Defend a decision with evidence and reasoning.",
  };
  return (
    <div
      style={{
        maxWidth: 1100,
        margin: "10px auto -12px",
        padding: "8px 18px",
        color: "#49605c",
        fontSize: 11,
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      <span>
        AI learning level:{" "}
        <strong style={{ color: "#102a43" }}>
          {grade} grade · {level}
        </strong>
      </span>
      <span>{focus[grade] || focus["5th"]}</span>
    </div>
  );
}

function AIStoryInput({ data, student }: { data: AppData; student: Student }) {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const scenario =
    data.scenarios.find(
      (candidate) => candidate.id === student.currentGame?.currentScenarioId,
    ) || data.scenarios[0];
  const submit = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    setResponse(await askStory(scenario, input.trim(), student.grade));
    setLoading(false);
  };
  return (
    <section
      style={{
        maxWidth: 1100,
        margin: "12px auto 0",
        padding: "16px 20px",
        background: "#102a43",
        color: "#fff",
        borderRadius: 8,
        display: "grid",
        gap: 10,
      }}
    >
      <div>
        <span className="section-kicker" style={{ color: "#91c9c0" }}>
          ✦ WRITE YOUR OWN PATH
        </span>
        <strong style={{ display: "block", marginTop: 5 }}>
          What would you do in this moment?
        </strong>
        <small style={{ color: "#a8c2bd" }}>
          The narrator will reshape the scene around your words.
        </small>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && submit()}
          placeholder="I would..."
          style={{
            flex: 1,
            minWidth: 0,
            border: 0,
            borderRadius: 5,
            padding: "11px 13px",
            font: "14px DM Sans",
          }}
        />
        <button className="primary-btn" onClick={submit} disabled={loading}>
          {loading ? "Writing…" : "Shape the story →"}
        </button>
      </div>
      {response && (
        <div
          style={{
            background: "#fff",
            color: "#102a43",
            borderRadius: 5,
            padding: "12px 14px",
            fontSize: 13,
            lineHeight: 1.5,
          }}
        >
          {response}
        </div>
      )}
    </section>
  );
}

function StudentQuestion({
  data,
  student,
}: {
  data: AppData;
  student: Student;
}) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const scenario =
    data.scenarios.find(
      (candidate) => candidate.id === student.currentGame?.currentScenarioId,
    ) || data.scenarios[0];
  const ask = async () => {
    if (!question.trim() || loading) return;
    setLoading(true);
    setAnswer(
      await askStudentQuestion({
        question: question.trim(),
        scenario,
        student,
        teacherGoal: data.teacher.settings.learningGoal,
      }),
    );
    setLoading(false);
  };
  return (
    <section
      aria-label="Ask the journey tutor"
      style={{
        maxWidth: 1100,
        margin: "12px auto 0",
        padding: "16px 20px",
        background: "#eef8f3",
        border: "1px solid #cbe6d9",
        borderRadius: 8,
        display: "grid",
        gap: 10,
      }}
    >
      <div>
        <span className="section-kicker">ASK YOUR JOURNEY TUTOR</span>
        <strong style={{ display: "block", marginTop: 5 }}>
          Have a question about this learning moment?
        </strong>
        <small style={{ color: "#6b7c8d" }}>
          The tutor uses your grade, current scenario, and your teacher’s
          learning goal.
        </small>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          aria-label="Ask your journey tutor"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && ask()}
          placeholder="Why did this happen?"
          style={{
            flex: 1,
            minWidth: 0,
            border: "1px solid #cbd9d5",
            borderRadius: 5,
            padding: "10px 12px",
            font: "14px DM Sans",
          }}
        />
        <button className="primary-btn" onClick={ask} disabled={loading}>
          {loading ? "Thinking…" : "Ask tutor →"}
        </button>
      </div>
      {answer && (
        <div
          style={{
            background: "#fff",
            borderRadius: 6,
            padding: "12px 14px",
            color: "#102a43",
            fontSize: 13,
            lineHeight: 1.5,
          }}
        >
          <strong>Journey tutor</strong>
          <p style={{ margin: "5px 0 0" }}>{answer}</p>
        </div>
      )}
    </section>
  );
}

function Nav({
  active,
  onView,
  studentJoinUrl,
}: {
  active: View;
  onView: (v: View) => void;
  studentJoinUrl?: string;
}) {
  return (
    <nav className="view-nav">
      <button
        className={active === "teacher" ? "active" : ""}
        onClick={() => onView("teacher")}
      >
        ◒ Teacher dashboard
      </button>
      <button
        className={active === "student" ? "active" : ""}
        onClick={() => {
          if (studentJoinUrl) {
            window.open(studentJoinUrl, "_blank", "noopener,noreferrer");
            return;
          }
          onView("student");
        }}
      >
        ◈ Student view ↗
      </button>
    </nav>
  );
}

function DemoHome({
  onView,
}: {
  onView: (v: View) => void;
}) {
  return (
    <main className="landing">
      <div className="hero-copy">
        <div className="eyebrow">OPENAI BUILD WEEK · EDUCATION</div>
        <h1>
          History that <em>responds</em>
          <br />
          to your choices.
        </h1>
        <p className="hero-lede">
          BuckeyeQuest makes history personal. Students step into pivotal
          moments, while teachers see exactly who needs a little more support.
        </p>
        <div className="hero-buttons">
          <button className="primary-btn" onClick={() => onView("student")}>
            ▶ Start student demo
          </button>
          <button className="secondary-btn" onClick={() => onView("teacher")}>
            Open teacher dashboard <span>↗</span>
          </button>
        </div>
        <div className="demo-note">
          <span className="spark">✦</span>
          <div>
            <strong>Try the full loop</strong>
            <br />
            <span>
              Join as a student, make a choice, then ask the teacher assistant
              who needs help.
            </span>
          </div>
        </div>
        <div className="demo-steps">
          <span>01</span> Make a student choice <b>→</b>
          <span>02</span> Watch the narrator react <b>→</b>
          <span>03</span> Ask the teacher assistant
        </div>
      </div>
      <div className="hero-card">
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />
        <div className="history-card">
          <span className="card-label">LIVE SCENARIO</span>
          <span className="card-icon">📜</span>
          <h3>
            Seneca Falls
            <br />
            Convention
          </h3>
          <div className="card-footer">
            <span>1848 · New York</span>
            <span className="mini-arrow">↗</span>
          </div>
        </div>
        <div className="floating-response">
          <span className="ai-orb">✦</span>
          <div>
            <small>BUCKEYE NARRATOR</small>
            <p>“One brave sentence can change the room.”</p>
          </div>
        </div>
      </div>
      <div className="landing-footer">
        <span>Built for the classroom of tomorrow</span>
        <span>Student choices · Teacher insight · Real history</span>
      </div>
    </main>
  );
}

function TeacherView({
  data,
  onView,
  onReset,
  onStudentSelect,
}: {
  data: AppData;
  onView: (v: View) => void;
  onReset: () => void;
  onStudentSelect: (id: string) => void;
}) {
  const [question, setQuestion] = useState(
    "Who needs help before tomorrow’s test?",
  );
  const [answer, setAnswer] = useState<{
    answer: string;
    studentIds: string[];
    nextActions: string[];
    evidence: string[];
    fallback?: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const classJoinUrl = joinUrl(data.teacher.classCode);
  const hasPublicJoinUrl = Boolean(publicStudentOrigin());
  const ask = async (prompt: string | unknown = question) => {
    const submittedQuestion = typeof prompt === "string" ? prompt : question;
    if (!submittedQuestion.trim() || loading) return;
    setQuestion(submittedQuestion);
    setLoading(true);
    const result = await askTeacher(submittedQuestion, data.students);
    setAnswer(result);
    setLoading(false);
  };
  const makeQr = async () => {
    setQr(
      await QRCode.toDataURL(classJoinUrl, {
        width: 180,
        margin: 1,
        color: { dark: "#102a43", light: "#ffffff" },
      }),
    );
  };
  const needsHelp = data.students.filter(
    (s) => !s.gameHistory.length || (s.gameHistory[0]?.score ?? 100) < 70,
  ).length;
  const assistantStatus = answer
    ? answer.fallback
      ? "Fallback response"
      : "Live response"
    : "Ready";
  const assistantStatusTone = answer
    ? answer.fallback
      ? "fallback"
      : "live"
    : "configured";
  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">
            TEACHER SPACE · {data.teacher.classCode}
          </div>
          <h1>
            Good morning, Mr. Ricky <span className="wave">✦</span>
          </h1>
          <p>Here’s what’s happening in your classroom today.</p>
        </div>
        <Nav
          active="teacher"
          onView={onView}
          studentJoinUrl={classJoinUrl}
        />
      </div>
      <main className="dashboard">
        <section className="stat-grid">
          <Stat
            label="Students"
            value={data.students.length}
            note="in your class"
            icon="♙"
          />
          <Stat
            label="In progress"
            value={
              data.students.filter(
                (s) => s.currentGame && !s.currentGame.completed,
              ).length
            }
            note="playing right now"
            icon="◷"
            accent
          />
          <Stat
            label="Need a check-in"
            value={needsHelp}
            note="before tomorrow"
            icon="♡"
            warm
          />
        </section>
        <div className="dashboard-grid">
          <section className="panel assistant-panel">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">✦ AI CLASSROOM ASSISTANT</span>
                <h2>Ask your class anything.</h2>
              </div>
              <span className={`online-pill ${assistantStatusTone}`}>
                <i /> {assistantStatus}
              </span>
            </div>
            <p className="panel-sub">
              Get a fast, grounded read on student progress — no spreadsheets
              required.
            </p>
            <div className="suggestions">
              <button
                onClick={() => ask("Who needs help before tomorrow’s test?")}
              >
                Who needs help before tomorrow’s test?
              </button>
              <button
                onClick={() =>
                  ask("Which students are showing strong reasoning?")
                }
              >
                Who is showing strong reasoning?
              </button>
            </div>
            <div className="ask-row">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && ask()}
              />
              <button className="ask-btn" onClick={ask} disabled={loading}>
                {loading ? "Thinking…" : "Ask AI  →"}
              </button>
            </div>
            {answer && (
              <div className="answer-card">
                <div className="answer-label">
                  <span className="ai-orb small">✦</span> BUCKEYE ASSISTANT{" "}
                  {answer.fallback && (
                    <span className="offline-tag">fallback response</span>
                  )}
                </div>
                <p>{answer.answer}</p>
                <div className="next-actions">
                  <strong>Try next:</strong>
                  {answer.nextActions.map((action) => (
                    <span key={action}>{action}</span>
                  ))}
                </div>
                <div className="next-actions" style={{ marginTop: 10 }}>
                  <strong>Grounded evidence:</strong>
                  {answer.evidence.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
                <div className="answer-students">
                  {answer.studentIds.map((id) => {
                    const s = data.students.find((x) => x.id === id);
                    return s ? (
                      <span key={id} className="student-chip">
                        <b>{s.avatar}</b>
                        {s.name}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>
            )}
          </section>
          <section className="panel qr-panel">
            <div className="section-kicker">CLASSROOM QUICK START</div>
            <h2>Bring your class in.</h2>
            <p className="panel-sub">
              {hasPublicJoinUrl
                ? "Students can scan this code to join your grade-level learning journeys."
                : "Local preview: use this on this computer. Add a public student URL before asking phones to scan it."}
            </p>
            {qr ? (
              <img className="qr" src={qr} alt="Class join QR code" />
            ) : (
              <div className="qr-placeholder">
                <span>▦</span>
                <small>
                  Generate a<br />
                  class QR code
                </small>
              </div>
            )}
            <button className="outline-btn full" onClick={makeQr}>
              {qr ? "Refresh QR code" : "Generate QR code"} <span>↗</span>
            </button>
            <a
              className="outline-btn full join-link"
              href={classJoinUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open student join page ↗
            </a>
            <small className="qr-link-note">
              {hasPublicJoinUrl
                ? "This QR code uses your configured public student URL."
                : "For a phone-ready QR code, set VITE_PUBLIC_STUDENT_ORIGIN when deploying."}
            </small>
            <div className="class-code">
              <span>CLASS CODE</span>
              <strong>{data.teacher.classCode}</strong>
              <button
                onClick={() =>
                  navigator.clipboard?.writeText(data.teacher.classCode)
                }
              >
                Copy
              </button>
            </div>
          </section>
        </div>
        <section className="panel roster-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">CLASS PULSE</span>
              <h2>Student progress</h2>
            </div>
            <button className="text-btn" onClick={onReset}>
              ↻ Reset demo data
            </button>
          </div>
          <div className="roster">
            {data.students.map((s) => (
              <StudentRow
                key={s.id}
                student={s}
                onClick={() => {
                  onStudentSelect(s.id);
                }}
              />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

function Stat({
  label,
  value,
  note,
  icon,
  accent,
  warm,
}: {
  label: string;
  value: number;
  note: string;
  icon: string;
  accent?: boolean;
  warm?: boolean;
}) {
  return (
    <div
      className={`stat-card ${accent ? "accent" : ""} ${warm ? "warm" : ""}`}
    >
      <div className="stat-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}
function StudentRow({
  student,
  onClick,
}: {
  student: Student;
  onClick: () => void;
}) {
  const latest = student.gameHistory[0];
  const status =
    student.currentGame && !student.currentGame.completed
      ? "In progress"
      : latest
        ? "Completed"
        : "Not started";
  const score = student.currentGame?.score ?? latest?.score;
  return (
    <button className="student-row" onClick={onClick}>
      <span className="avatar">{student.avatar}</span>
      <span className="student-name">
        <strong>{student.name}</strong>
        <small>{student.grade} grade</small>
      </span>
      <span className={`status ${status.toLowerCase().replace(" ", "-")}`}>
        <i />
        {status}
      </span>
      <span className="progress-track">
        <i style={{ width: `${score ?? 0}%` }} />
      </span>
      <span className="score">{score ? `${score}%` : "—"}</span>
      <span className="row-arrow">›</span>
    </button>
  );
}

function StudentView({
  data,
  student,
  onData,
  onView,
}: {
  data: AppData;
  student: Student;
  onData: (d: AppData) => void;
  onView: (v: View) => void;
}) {
  const [thinking, setThinking] = useState(false);
  const [lastChoice, setLastChoice] = useState<string | null>(null);
  const [largeText, setLargeText] = useState(false);
  const [simpleDirections, setSimpleDirections] = useState(false);
  const game = student.currentGame;
  const availableGames = gamesForGrade(student.grade, data.games);
  const selectedId =
    typeof localStorage !== "undefined"
      ? localStorage.getItem("buckeyequest:selected-game")
      : null;
  const selectedGame =
    availableGames.find((candidate) => candidate.id === selectedId) ||
    availableGames[0];
  const scenario =
    data.scenarios.find((s) => s.id === game?.currentScenarioId) ||
    data.scenarios[0];
  const journeyScenarioCount = (() => {
    const visited = new Set<string>();
    let scenarioId: string | null = selectedGame.startingScenarioId;
    while (scenarioId && !visited.has(scenarioId)) {
      visited.add(scenarioId);
      const current = data.scenarios.find((candidate) => candidate.id === scenarioId);
      const next = current
        ? Object.values(current.nextScenario).find(
            (candidate): candidate is string => Boolean(candidate),
          )
        : null;
      scenarioId = next || null;
    }
    return visited.size || data.scenarios.length;
  })();
  const choose = async (choiceId: string) => {
    if (thinking || !game) return;
    const choice = scenario.choices.find((c) => c.id === choiceId)!;
    setThinking(true);
    setLastChoice(choice.id);
    const text = await narrate(
      scenario,
      choice.text,
      choice.consequence,
      student.grade,
    );
    const nextId = scenario.nextScenario[choice.nextKey];
    const isComplete = !nextId;
    const updatedGame = {
      ...game,
      scenarioIndex: game.scenarioIndex + 1,
      currentScenarioId: nextId || scenario.id,
      choices: [...game.choices, choice.id],
      artifacts: [...game.artifacts, scenario.artifact],
      completed: isComplete,
      score: Math.round(
        ((game.correctChoices + (choice.isCorrect ? 1 : 0)) /
          (game.scenarioIndex + 1)) *
          100,
      ),
      correctChoices: game.correctChoices + (choice.isCorrect ? 1 : 0),
      narratorMessages: [
        ...game.narratorMessages,
        {
          role: "student" as const,
          text: `I chose: ${choice.text}`,
          createdAt: new Date().toISOString(),
        },
        {
          role: "narrator" as const,
          text,
          createdAt: new Date().toISOString(),
        },
      ],
    };
    let updated = updateStudent(data, { ...student, currentGame: updatedGame });
    if (isComplete) {
      const levelResult = await recommendStudentLevel({
        student: { ...student, currentGame: updatedGame },
        score: updatedGame.score,
        correctChoices: updatedGame.correctChoices,
        totalScenarios: updatedGame.scenarioIndex,
        teacherGoal: data.teacher.settings.learningGoal,
      });
      const notice =
        levelResult.level !== student.learningLevel
          ? {
              from: student.learningLevel,
              to: levelResult.level,
              reason: `${student.name} completed this ${student.grade} grade journey with ${updatedGame.score}% (${updatedGame.correctChoices}/${updatedGame.scenarioIndex} correct). ${levelResult.reason}`,
              createdAt: new Date().toISOString(),
              evidence: [
                `Latest journey: ${updatedGame.score}%`,
                `Reasoning choices: ${updatedGame.correctChoices}/${updatedGame.scenarioIndex} correct`,
                `Grade-level mission: ${student.grade}`,
                levelResult.fallback
                  ? "Generated by the local reliability rule while live AI was unavailable."
                  : "Generated from the completed journey evidence.",
              ],
              source: levelResult.fallback ? ("offline-rule" as const) : ("live-ai" as const),
            }
          : undefined;
      updated = updateStudent(updated, {
        ...student,
        currentGame: updatedGame,
        learningLevel: student.learningLevel,
        levelNotice: notice,
        gameHistory: [
          {
            gameId: game.gameId,
            score: updatedGame.score,
            date: new Date().toISOString().slice(0, 10),
            totalScenarios: updatedGame.scenarioIndex,
            correctChoices: updatedGame.correctChoices,
          },
          ...student.gameHistory,
        ],
      });
    }
    onData(updated);
    setThinking(false);
  };
  const begin = (gameId = selectedGame.id) => {
    localStorage.setItem("buckeyequest:selected-game", gameId);
    onData(startGame(data, student.id, gameId));
  };
  return (
    <>
      <div className="student-head">
        <button className="brand" onClick={() => onView("demo")}>
          <span className="brand-mark">✦</span>
          <span>
            Buckeye<span className="brand-accent">Quest</span>
          </span>
        </button>
        <div className="student-switch">
          <span>{student.name}’s learning space</span>
          <small>{student.grade} grade · teacher-assigned plan</small>
          <div className="reading-tools" aria-label="Reading tools">
            <button
              className={largeText ? "active" : ""}
              aria-pressed={largeText}
              onClick={() => setLargeText((current) => !current)}
            >
              Aa larger text
            </button>
            <button
              className={simpleDirections ? "active" : ""}
              aria-pressed={simpleDirections}
              onClick={() => setSimpleDirections((current) => !current)}
            >
              Simple directions
            </button>
          </div>
        </div>
      </div>
      <main className={`student-main ${largeText ? "student-large-text" : ""}`}>
        <div className="student-progress">
          <div>
            <span className="eyebrow">
              {game
                ? `${selectedGame.subject.toUpperCase()} JOURNEY · ${student.grade} · ${data.teacher.classCode}`
                : `${student.grade.toUpperCase()} GRADE LEARNING MENU · ${data.teacher.classCode}`}
            </span>
            <h1>Make your mark.</h1>
          </div>
          {game && (
            <div className="progress-meta">
              <span>
                SCENARIO{" "}
                {Math.min(game.scenarioIndex + 1, journeyScenarioCount)} OF{" "}
                {journeyScenarioCount}
              </span>
              <div className="big-progress">
                <i
                  style={{
                    width: `${(game.scenarioIndex / journeyScenarioCount) * 100}%`,
                  }}
                />
              </div>
              <strong>{game.score}%</strong>
            </div>
          )}
        </div>
        {!game ? (
          <StudentDailySchedule
            student={student}
            games={availableGames}
            termPlan={data.termPlan}
            onStart={begin}
            simpleDirections={simpleDirections}
          />
        ) : game.completed ? (
          <Complete game={game} onRestart={begin} />
        ) : (
          <div className="scenario-layout">
            <article className="scenario-card">
              <div className="scenario-artifact">
                <span>{scenario.artifact.split(" ")[0]}</span>
                <small>{scenario.artifact.slice(2)} · PRIMARY SOURCE</small>
              </div>
              <span className="section-kicker">{scenario.standard}</span>
              <h2>{scenario.title}</h2>
              <p className="scenario-text">{scenario.text}</p>
              <div className="fact">
                <span>✦</span>
                <div>
                  <strong>Learning context</strong>
                  <p>{scenario.historicalFact}</p>
                </div>
              </div>
            </article>
            <aside className="choice-panel">
              <span className="section-kicker">THE MOMENT IS YOURS</span>
              <h3>{simpleDirections ? "Pick one choice." : "What do you choose?"}</h3>
              <p>
                {simpleDirections
                  ? "Read the story. Choose the answer that fits the clues."
                  : "Your choice changes what happens next."}
              </p>
              {scenario.choices.map((choice, index) => (
                <button
                  className={`choice ${lastChoice === choice.id ? "selected" : ""}`}
                  key={choice.id}
                  onClick={() => choose(choice.id)}
                  disabled={thinking}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  {choice.text}
                  <b>→</b>
                </button>
              ))}
              {thinking && (
                <div className="thinking">
                  <span className="ai-orb small">✦</span> The narrator is
                  reflecting…
                </div>
              )}
              {data.teacher.settings.gameMode === "guided" &&
                data.teacher.settings.showHints && (
                  <div className="hint">
                    <span>💡</span>
                    <p>
                      <strong>Hint</strong>
                      <br />
                      {simpleDirections
                        ? "Look back at the story for a clue."
                        : "Look for evidence that supports your grade-level learning goal."}
                    </p>
                  </div>
                )}
            </aside>
          </div>
        )}
        {game?.narratorMessages.length ? (
          <div className="narrator-log">
            <span className="ai-orb small">✦</span>
            <div>
              <small>BUCKEYE NARRATOR</small>
              <p>
                {game.narratorMessages[game.narratorMessages.length - 1].text}
              </p>
            </div>
          </div>
        ) : null}
        {game && !game.completed && (
          <>
            <StudentGradeContext
              grade={student.grade}
              level={student.learningLevel}
            />
            <AIStoryInput data={data} student={student} />
            <StudentQuestion data={data} student={student} />
          </>
        )}
      </main>
    </>
  );
}

function StudentDailySchedule({
  student,
  games,
  termPlan,
  onStart,
  simpleDirections,
}: {
  student: Student;
  games: AppData["games"];
  termPlan: AppData["termPlan"];
  onStart: (gameId: string) => void;
  simpleDirections: boolean;
}) {
  const profile = curriculumForGrade(student.grade);
  const plannedMissions = termPlan.blocks
    .filter((block) => block.day === "MON" && block.type === "lesson")
    .map((block) => ({
      block,
      game: games.find((game) => game.subject === block.subject),
    }))
    .filter(
      (
        item,
      ): item is {
        block: AppData["termPlan"]["blocks"][number];
        game: AppData["games"][number];
      } => Boolean(item.game),
    );
  return (
    <section className="welcome-card" style={{ display: "block" }}>
      <div
        style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 22px" }}
      >
        <span className="section-kicker">TODAY’S TEACHER PLAN</span>
        <h2>{student.name.split(" ")[0]}, here is your learning day.</h2>
        <p>
          {simpleDirections
            ? "Your teacher picked these subjects for you. Tap the subject your class is doing now."
            : `Your teacher planned these ${student.grade} grade subject missions. Click the subject your class is working on now.`}
        </p>
      </div>
      <div style={{ display: "grid", gap: 9, maxWidth: 760, margin: "0 auto" }}>
        {plannedMissions.map(({ block, game }) => (
          <button
            key={block.id}
            onClick={() => onStart(game.id)}
            style={{
              display: "grid",
              gridTemplateColumns: "75px 40px 1fr auto",
              alignItems: "center",
              gap: 12,
              textAlign: "left",
              cursor: "pointer",
              color: "#102a43",
              background: "#fff",
              border: "1px solid #dfe7e2",
              borderRadius: 8,
              padding: "13px 15px",
            }}
          >
            <small style={{ color: "#6b7c8d", font: "10px DM Mono" }}>
              {block.start}
            </small>
            <span style={{ fontSize: 24 }}>{game.artifact}</span>
            <span>
              <small
                style={{
                  display: "block",
                  color: "#1677ff",
                  font: "10px DM Mono",
                }}
              >
                {block.subject.toUpperCase()}
              </small>
              <strong style={{ display: "block", marginTop: 3 }}>
                {block.title}
              </strong>
              <small
                style={{ display: "block", color: "#6b7c8d", marginTop: 3 }}
              >
                {profile.subjects[block.subject]?.focus || block.objective}
              </small>
            </span>
            <span style={{ color: "#1677ff" }}>Start →</span>
          </button>
        ))}
      </div>
      <small
        style={{
          display: "block",
          textAlign: "center",
          color: "#6b7c8d",
          marginTop: 16,
        }}
      >
        Your teacher controls your grade, plan, and available learning missions.
      </small>
    </section>
  );
}

function StudentMissionPicker({
  student,
  games,
  onStart,
}: {
  student: Student;
  games: AppData["games"];
  onStart: (gameId: string) => void;
}) {
  const profile = curriculumForGrade(student.grade);
  return (
    <section className="welcome-card" style={{ display: "block" }}>
      <div
        style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 22px" }}
      >
        <span className="section-kicker">CHOOSE YOUR NEXT MISSION</span>
        <h2>
          What do you want to explore today, {student.name.split(" ")[0]}?
        </h2>
        <p>
          Pick a subject designed for your {student.grade} grade learning goals.
          Your choices will shape what happens next.
        </p>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 12,
        }}
      >
        {games.map((game) => (
          <button
            key={game.id}
            onClick={() => onStart(game.id)}
            style={{
              textAlign: "left",
              cursor: "pointer",
              color: "#102a43",
              background: "#fff",
              border: "1px solid #dfe7e2",
              borderRadius: 8,
              padding: 16,
            }}
          >
            <span style={{ fontSize: 28 }}>{game.artifact}</span>
            <small
              style={{
                display: "block",
                color: "#1677ff",
                font: "10px DM Mono",
                marginTop: 10,
              }}
            >
              {game.subject.toUpperCase()} MISSION
            </small>
            <strong
              style={{
                display: "block",
                fontFamily: "Playfair Display",
                fontSize: 17,
                marginTop: 5,
              }}
            >
              {game.title}
            </strong>
            <small
              style={{
                display: "block",
                color: "#6b7c8d",
                lineHeight: 1.45,
                marginTop: 7,
              }}
            >
              {game.description}
            </small>
            <span
              style={{
                display: "block",
                color: "#49605c",
                fontSize: 11,
                marginTop: 12,
              }}
            >
              {profile.subjects[game.subject]?.standard || game.standard} →
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Complete({
  game,
  onRestart,
}: {
  game: NonNullable<Student["currentGame"]>;
  onRestart: () => void;
}) {
  return (
    <div className="complete-card">
      <span className="complete-icon">✦</span>
      <span className="section-kicker">JOURNEY COMPLETE</span>
      <h2>You left a mark on history.</h2>
      <p>
        Your decisions were {game.correctChoices} for {game.scenarioIndex} — but
        the bigger win was asking what change takes.
      </p>
      <div className="complete-stats">
        <div>
          <strong>{game.score}%</strong>
          <span>reasoning score</span>
        </div>
        <div>
          <strong>{game.scenarioIndex}</strong>
          <span>moments explored</span>
        </div>
        <div>
          <strong>1</strong>
          <span>artifact collected</span>
        </div>
      </div>
      <button className="primary-btn" onClick={onRestart}>
        Play again <span>↻</span>
      </button>
    </div>
  );
}
