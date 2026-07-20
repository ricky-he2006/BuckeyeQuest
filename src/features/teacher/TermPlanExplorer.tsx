import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { curriculumForGrade } from "../../data";
import type { AppData, ScheduleBlock, TermWeek } from "../../types";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI"] as const;
const DAY_NAMES: Record<(typeof DAYS)[number], string> = {
  MON: "Monday",
  TUE: "Tuesday",
  WED: "Wednesday",
  THU: "Thursday",
  FRI: "Friday",
};
const SUBJECT_ICONS: Record<string, string> = {
  Reading: "🔎",
  Math: "🍎",
  Science: "🌦️",
  History: "📜",
  "Creative Lab": "✦",
  "Choice Lab": "◈",
  Morning: "☀️",
  Recess: "⚽",
  Lunch: "🍽️",
  Closing: "✓",
};
const LEARNING_ARC = [
  "Launch the question",
  "Practice with support",
  "Apply in a new situation",
  "Explain with evidence",
  "Reflect and share",
];

type Day = (typeof DAYS)[number];

function subjectForWeek(week: TermWeek) {
  const description = `${week.theme} ${week.focus}`.toLowerCase();
  if (/(fraction|math|number|multiplication|division|volume|equal parts)/.test(description)) return "Math";
  if (/(weather|matter|energy|earth|science|system|observation|data)/.test(description)) return "Science";
  if (/(history|community|civic|government|ohio|source|past|perspective|cause and effect)/.test(description)) return "History";
  if (/(argument|presentation|capstone|create|creative|portfolio|showcase)/.test(description)) return "Creative Lab";
  return "Reading";
}

function addUtcDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function weekRange(termStart: string, weekNumber: number) {
  const start = addUtcDays(new Date(`${termStart}T12:00:00Z`), (weekNumber - 1) * 7);
  const end = addUtcDays(start, 4);
  const format = (date: Date) =>
    new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(date);
  return `${format(start)}–${format(end)}`;
}

function detailForWeek(week: TermWeek, grade: string, teacherGoal: string) {
  const subject = subjectForWeek(week);
  const profile = curriculumForGrade(grade);
  const subjectProfile = profile.subjects[subject];
  const phase = LEARNING_ARC[(week.weekNumber - 1) % LEARNING_ARC.length];
  const questionBySubject: Record<string, string> = {
    Reading: `What details help us understand “${week.theme.replace(/^\d+(st|nd|rd|th) grade · /, "")}"?`,
    Math: `How can models and explanations help us solve “${week.theme.replace(/^\d+(st|nd|rd|th) grade · /, "")}" fairly?`,
    Science: `What evidence can we collect to explain “${week.theme.replace(/^\d+(st|nd|rd|th) grade · /, "")}"?`,
    History: `How do people, choices, and evidence connect in “${week.theme.replace(/^\d+(st|nd|rd|th) grade · /, "")}"?`,
    "Creative Lab": `How can we communicate what we learned about “${week.theme.replace(/^\d+(st|nd|rd|th) grade · /, "")}" to an audience?`,
  };
  return {
    subject,
    profile: subjectProfile,
    phase,
    question: questionBySubject[subject] || `What will we understand about ${week.theme}?`,
    successCriteria: [
      subjectProfile?.focus || week.focus,
      "Use a model, detail, or source to explain one decision.",
      "Reflect on what changed in your thinking.",
    ],
    studentProduct: `${subject === "Creative Lab" ? "Audience-ready product" : "Evidence note"}: a short explanation connected to ${week.theme.replace(/^\d+(st|nd|rd|th) grade · /, "")}.`,
    teacherMove: `Use ${teacherGoal || "the class learning goal"} as the through-line. Model one example, then ask students to name the evidence or strategy they used.`,
  };
}

function materialsFor(subject: string) {
  const materials: Record<string, string> = {
    Reading: "Short text set, highlighter, evidence sticky notes",
    Math: "Models or manipulatives, drawing paper, partner whiteboards",
    Science: "Observation sheet, simple model materials, science notebook",
    History: "Source image or artifact card, evidence organizer, discussion stems",
    "Creative Lab": "Sketch paper, markers, audience checklist, example product",
  };
  return materials[subject] || "Reflection card, pencils, and a quiet workspace";
}

function BlockDetail({
  block,
  grade,
  teacherGoal,
  onClose,
}: {
  block: ScheduleBlock;
  grade: string;
  teacherGoal: string;
  onClose: () => void;
}) {
  const routine = block.type !== "lesson";
  const quickCheck = routine
    ? `Ask: “How did this ${block.subject.toLowerCase()} block help you reset, connect, or prepare?”`
    : `Exit prompt: “I can ${block.objective.charAt(0).toLowerCase()}${block.objective.slice(1)} My evidence or strategy was ___.”`;
  const studentTask = routine
    ? `Choose one respectful, healthy action during ${block.subject.toLowerCase()} and explain why it supports the rest of the day.`
    : `Complete a short ${block.subject.toLowerCase()} task, then explain one decision using evidence or a strategy.`;
  return (
    <Modal title={`${block.subject} lesson card`} onClose={onClose}>
      <span className="section-kicker">AI-PLANNED BLOCK · {grade.toUpperCase()} GRADE</span>
      <h2 style={{ margin: "6px 0 2px" }}>{block.title}</h2>
      <p style={{ color: "#6b7c8d", margin: 0, fontSize: 13 }}>
        {block.start}–{block.end} · {block.subject}
      </p>
      <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
        <DetailCard label="Learning target" text={block.objective} tone="mint" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          <DetailCard label="Materials" text={materialsFor(block.subject)} />
          <DetailCard label="Quick check" text={quickCheck} />
        </div>
        <DetailCard
          label="Teacher move"
          text={
            routine
              ? `Name the purpose of this routine and connect it to the day’s learning.`
              : `Model one small step aloud, then invite students to explain their thinking. Keep the discussion focused on ${teacherGoal || "the grade-level learning goal"}.`
          }
        />
        <DetailCard label="Student task" text={studentTask} />
      </div>
    </Modal>
  );
}

function WeekDetail({
  week,
  data,
  onOpenBlock,
  onClose,
}: {
  week: TermWeek;
  data: AppData;
  onOpenBlock: (block: ScheduleBlock) => void;
  onClose: () => void;
}) {
  const [selectedDay, setSelectedDay] = useState<Day>("MON");
  const detail = detailForWeek(
    week,
    data.teacher.grade,
    data.teacher.settings.learningGoal,
  );
  const blocks = data.termPlan.blocks.filter((block) => block.day === selectedDay);
  return (
    <Modal title={`Week ${week.weekNumber} unit plan`} onClose={onClose} wide>
      <span className="section-kicker">WEEK {week.weekNumber} · {weekRange(data.termPlan.termStart, week.weekNumber)}</span>
      <div style={{ display: "flex", gap: 12, alignItems: "start", marginTop: 7 }}>
        <span style={{ fontSize: 32 }}>{SUBJECT_ICONS[detail.subject] || "✦"}</span>
        <div>
          <h2 style={{ margin: 0 }}>{week.theme}</h2>
          <p style={{ color: "#6b7c8d", margin: "5px 0 0", fontSize: 13 }}>
            {detail.phase} · {detail.profile?.standard || `${data.teacher.grade} grade priority`}
          </p>
        </div>
      </div>
      <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
        <DetailCard label="Unit focus" text={week.focus} />
        <DetailCard label="Guiding question" text={detail.question} tone="mint" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 10 }}>
          <DetailCard label="Teacher move" text={detail.teacherMove} />
          <DetailCard label="Student evidence" text={detail.studentProduct} />
        </div>
        <div style={{ padding: 14, border: "1px solid #dfe7e2", borderRadius: 7 }}>
          <span className="section-kicker">Success criteria</span>
          <ul style={{ margin: "9px 0 0", paddingLeft: 19, color: "#49605c", fontSize: 13, lineHeight: 1.55 }}>
            {detail.successCriteria.map((criterion) => (
              <li key={criterion}>{criterion}</li>
            ))}
          </ul>
        </div>
        <div>
          <span className="section-kicker">Daily rhythm · open any block for its lesson card</span>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 9 }}>
            {DAYS.map((day) => (
              <button
                key={day}
                className={selectedDay === day ? "primary-btn" : "outline-btn"}
                onClick={() => setSelectedDay(day)}
                style={{ padding: "7px 10px", fontSize: 11 }}
              >
                {DAY_NAMES[day]}
              </button>
            ))}
          </div>
          <div style={{ display: "grid", gap: 7, marginTop: 10 }}>
            {blocks.map((block) => (
              <button
                key={block.id}
                onClick={() => onOpenBlock(block)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "84px 88px 1fr auto",
                  gap: 10,
                  alignItems: "center",
                  width: "100%",
                  border: "1px solid #dfe7e2",
                  borderRadius: 6,
                  padding: "10px 11px",
                  background: block.type === "lesson" ? "#f7faf8" : "#fff8eb",
                  color: "#102a43",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <small style={{ color: "#6b7c8d", font: "10px DM Mono" }}>{block.start}–{block.end}</small>
                <small style={{ color: "#49605c" }}>{block.subject}</small>
                <span>
                  <strong style={{ display: "block", fontSize: 12 }}>{block.title}</strong>
                  <small style={{ color: "#6b7c8d", fontSize: 11 }}>{block.objective}</small>
                </span>
                <span style={{ color: "#1677ff", fontSize: 11 }}>Open ↗</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 30,
        overflowY: "auto",
        padding: "36px 16px",
        background: "#102a43b8",
      }}
    >
      <div
        style={{
          maxWidth: wide ? 880 : 700,
          margin: "0 auto",
          padding: 26,
          borderRadius: 10,
          background: "#fff",
          boxShadow: "0 24px 70px #0005",
        }}
      >
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button className="outline-btn" onClick={onClose} aria-label={`Close ${title}`}>
            Close ×
          </button>
        </div>
        {children}
      </div>
    </section>
  );
}

function DetailCard({
  label,
  text,
  tone,
}: {
  label: string;
  text: string;
  tone?: "mint";
}) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 7,
        border: tone ? "1px solid #cbe6d9" : "1px solid #dfe7e2",
        background: tone ? "#eef8f3" : "#fff",
      }}
    >
      <span className="section-kicker">{label}</span>
      <p style={{ margin: "7px 0 0", color: "#49605c", fontSize: 13, lineHeight: 1.55 }}>{text}</p>
    </div>
  );
}

export function TermPlanExplorer({ data }: { data: AppData }) {
  const [term, setTerm] = useState<number | "all">(1);
  const [selectedWeek, setSelectedWeek] = useState<TermWeek | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<ScheduleBlock | null>(null);
  const termCount = Math.ceil(data.termPlan.weeks.length / 10);
  const visibleWeeks = useMemo(() => {
    if (term === "all") return data.termPlan.weeks;
    const start = (term - 1) * 10;
    return data.termPlan.weeks.slice(start, start + 10);
  }, [data.termPlan.weeks, term]);
  return (
    <section
      aria-label="Teacher term plan explorer"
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
          <span className="section-kicker">TERM PLAN EXPLORER</span>
          <h2>Open a week. See the teaching plan.</h2>
          <p style={{ color: "#6b7c8d", margin: 0, fontSize: 13 }}>
            Each unit contains a guiding question, success criteria, teacher move, student evidence, and a clickable Monday–Friday rhythm.
          </p>
        </div>
        <span style={{ color: "#1677ff", font: "10px DM Mono", whiteSpace: "nowrap" }}>
          {data.termPlan.weeks.length} WEEKS · {data.teacher.grade.toUpperCase()}
        </span>
      </div>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 18 }}>
        {Array.from({ length: termCount }, (_, index) => index + 1).map((termNumber) => (
          <button
            key={termNumber}
            className={term === termNumber ? "primary-btn" : "outline-btn"}
            onClick={() => setTerm(termNumber)}
            style={{ padding: "7px 10px", fontSize: 11 }}
          >
            Term {termNumber} · Weeks {(termNumber - 1) * 10 + 1}–{Math.min(termNumber * 10, data.termPlan.weeks.length)}
          </button>
        ))}
        <button
          className={term === "all" ? "primary-btn" : "outline-btn"}
          onClick={() => setTerm("all")}
          style={{ padding: "7px 10px", fontSize: 11 }}
        >
          All weeks
        </button>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(205px, 1fr))",
          gap: 10,
          marginTop: 16,
        }}
      >
        {visibleWeeks.map((week) => {
          const subject = subjectForWeek(week);
          const detail = detailForWeek(week, data.teacher.grade, data.teacher.settings.learningGoal);
          return (
            <button
              key={week.weekNumber}
              onClick={() => setSelectedWeek(week)}
              aria-label={`Open week ${week.weekNumber} unit plan`}
              style={{
                display: "grid",
                gridTemplateColumns: "34px 1fr auto",
                gap: 9,
                alignItems: "start",
                padding: 14,
                border: "1px solid #dfe7e2",
                borderRadius: 7,
                background: "#fff",
                color: "#102a43",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span style={{ fontSize: 22 }}>{SUBJECT_ICONS[subject] || "✦"}</span>
              <span>
                <small style={{ display: "block", color: "#1677ff", font: "10px DM Mono" }}>
                  WEEK {week.weekNumber} · {weekRange(data.termPlan.termStart, week.weekNumber)}
                </small>
                <strong style={{ display: "block", marginTop: 5, fontSize: 13 }}>{week.theme}</strong>
                <small style={{ display: "block", marginTop: 5, color: "#6b7c8d", lineHeight: 1.35 }}>
                  {detail.phase}
                </small>
                <small
                  style={{
                    display: "-webkit-box",
                    marginTop: 5,
                    overflow: "hidden",
                    color: "#49605c",
                    fontSize: 11,
                    lineHeight: 1.35,
                    WebkitBoxOrient: "vertical",
                    WebkitLineClamp: 2,
                  }}
                >
                  {week.focus}
                </small>
              </span>
              <span style={{ color: "#1677ff", fontSize: 13 }}>›</span>
            </button>
          );
        })}
      </div>
      {selectedWeek && (
        <WeekDetail
          week={selectedWeek}
          data={data}
          onClose={() => setSelectedWeek(null)}
          onOpenBlock={setSelectedBlock}
        />
      )}
      {selectedBlock && (
        <BlockDetail
          block={selectedBlock}
          grade={data.teacher.grade}
          teacherGoal={data.teacher.settings.learningGoal}
          onClose={() => setSelectedBlock(null)}
        />
      )}
    </section>
  );
}
