import { useState } from "react";
import type { AppData, Student } from "../../types";

export function LearningDay({
  data,
  student,
  termPlan,
}: {
  data: AppData;
  student: Student;
  termPlan: AppData["termPlan"];
}) {
  const blocks = termPlan.blocks.filter((block) => block.day === "MON");
  const [selectedBlock, setSelectedBlock] = useState<
    (typeof blocks)[number] | null
  >(null);
  return (
    <>
      <section
        style={{
          maxWidth: 1100,
          margin: "18px auto 60px",
          padding: 24,
          background: "#fff",
          border: "1px solid #dfe7e2",
          borderRadius: 8,
        }}
      >
        <div className="panel-heading">
          <div>
            <span className="section-kicker">TODAY · MONDAY</span>
            <h2>{student.name}’s learning day</h2>
            <p style={{ color: "#6b7c8d", margin: 0, fontSize: 13 }}>
              A {student.grade} grade schedule planned around the whole child.
            </p>
          </div>
          <span style={{ color: "#1677ff", font: "11px DM Mono" }}>
            AI PLANNED
          </span>
        </div>
        <p style={{ color: "#6b7c8d", fontSize: 12, margin: "12px 0 0" }}>
          Open any block to see the AI-created lesson card, materials, student
          task, and quick check.
        </p>
        <div style={{ display: "grid", gap: 7, marginTop: 18 }}>
          {blocks.map((block) => (
            <div
              key={block.id}
              style={{
                display: "grid",
                gridTemplateColumns: "95px 100px 1fr auto",
                gap: 12,
                alignItems: "center",
                padding: "11px 12px",
                borderRadius: 5,
                background: block.type === "lesson" ? "#f7faf8" : "#fff5e6",
              }}
            >
              <span style={{ font: "10px DM Mono", color: "#6b7c8d" }}>
                {block.start}–{block.end}
              </span>
              <strong style={{ fontSize: 12 }}>{block.subject}</strong>
              <span>
                <strong style={{ fontSize: 13 }}>{block.title}</strong>
                <small
                  style={{ display: "block", color: "#6b7c8d", marginTop: 3 }}
                >
                  {block.objective}
                </small>
              </span>
              <button
                className="outline-btn"
                onClick={() => setSelectedBlock(block)}
                style={{
                  padding: "7px 9px",
                  fontSize: 11,
                  whiteSpace: "nowrap",
                }}
              >
                Open lesson ↗
              </button>
            </div>
          ))}
        </div>
      </section>
      {selectedBlock && (
        <LessonResource
          block={selectedBlock}
          grade={student.grade}
          studentName={student.name}
          teacherGoal={data.teacher.settings.learningGoal}
          onClose={() => setSelectedBlock(null)}
        />
      )}
    </>
  );
}

function LessonResource({
  block,
  grade,
  studentName,
  teacherGoal,
  onClose,
}: {
  block: AppData["termPlan"]["blocks"][number];
  grade: string;
  studentName: string;
  teacherGoal: string;
  onClose: () => void;
}) {
  const isRoutine = block.type !== "lesson";
  const materials: Record<string, string> = {
    Reading: "Short passage, highlighter, evidence sticky notes",
    Math: "Fraction strips or drawing paper, pencils, partner whiteboards",
    Science: "Observation sheet, simple model materials, science notebook",
    History: "Primary-source image, source card, claim-and-evidence organizer",
    "Creative Lab": "Sketch paper, markers, example audience card",
  };
  const teacherMove = isRoutine
    ? `Name the purpose of this ${block.subject.toLowerCase()} block and invite ${studentName} to notice how it helps the rest of the day.`
    : `Model one small step aloud, then ask: “What evidence or strategy helped you?” Use ${teacherGoal || "the grade-level objective"} to keep the discussion focused.`;
  const studentTask = isRoutine
    ? `Choose one healthy, respectful action during ${block.subject.toLowerCase()} and be ready to share why it helped.`
    : `${studentName} completes a short ${block.subject.toLowerCase()} task, explains one decision, and connects it to: ${block.objective}`;
  const quickCheck = isRoutine
    ? "Thumbs check: “Did this block help you reset, connect, or prepare? Why?”"
    : `Exit prompt: “I can ${block.objective.charAt(0).toLowerCase()}${block.objective.slice(1)} My evidence or strategy was ___. ”`;
  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label={`${block.subject} lesson resource`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 20,
        padding: "40px 18px",
        overflowY: "auto",
        background: "#102a43b8",
      }}
    >
      <div
        style={{
          maxWidth: 720,
          margin: "0 auto",
          padding: 26,
          background: "#fff",
          borderRadius: 10,
          boxShadow: "0 20px 60px #0004",
        }}
      >
        <div className="panel-heading">
          <div>
            <span className="section-kicker">
              AI LESSON CARD · {grade.toUpperCase()} GRADE
            </span>
            <h2>{block.title}</h2>
            <p style={{ color: "#6b7c8d", fontSize: 13, margin: "5px 0 0" }}>
              {block.start}–{block.end} · {block.subject}
            </p>
          </div>
          <button
            className="outline-btn"
            onClick={onClose}
            aria-label="Close lesson resource"
          >
            Close ×
          </button>
        </div>
        <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
          <div style={{ padding: 14, background: "#eef8f3", borderRadius: 6 }}>
            <span className="section-kicker">LEARNING TARGET</span>
            <strong style={{ display: "block", marginTop: 5 }}>
              {block.objective}
            </strong>
          </div>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
          >
            <ResourceCard
              label="MATERIALS"
              text={
                materials[block.subject] ||
                "Pencils, reflection card, and a quiet workspace"
              }
            />
            <ResourceCard label="QUICK CHECK" text={quickCheck} />
          </div>
          <ResourceCard label="TEACHER MOVE" text={teacherMove} />
          <ResourceCard label="STUDENT TASK" text={studentTask} />
          <small style={{ color: "#6b7c8d" }}>
            This lesson card is generated from the class grade, today’s AI plan,
            and the teacher’s learning goal. It remains available when offline.
          </small>
        </div>
      </div>
    </section>
  );
}

function ResourceCard({ label, text }: { label: string; text: string }) {
  return (
    <div style={{ padding: 14, border: "1px solid #dfe7e2", borderRadius: 6 }}>
      <span className="section-kicker">{label}</span>
      <p style={{ fontSize: 13, lineHeight: 1.5, margin: "7px 0 0" }}>{text}</p>
    </div>
  );
}
