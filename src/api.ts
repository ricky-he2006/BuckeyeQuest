import type {
  AppData,
  ChallengeLevel,
  Scenario,
  Student,
  TermPlan,
} from "./types";

export type ClassroomSnapshot = {
  teacherGrade: string;
  termPlan: TermPlan;
  studentGrades: Record<string, string>;
  students: Student[];
  updatedAt: string;
};

const narratorFallback = (choice: string, consequence: string) =>
  `The room notices your choice: “${choice}” ${consequence} That decision reveals how change often begins with someone willing to name what others avoid.`;

export async function narrate(
  scenario: Scenario,
  choice: string,
  consequence: string,
  grade: string,
): Promise<string> {
  try {
    const response = await fetch("/api/narrator", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenario, choice, consequence, grade }),
    });
    if (!response.ok) throw new Error("AI unavailable");
    const body = (await response.json()) as { text?: string };
    return body.text || narratorFallback(choice, consequence);
  } catch {
    return narratorFallback(choice, consequence);
  }
}

export async function askTeacher(question: string, students: Student[]) {
  const anonymousStudents = students.map((student, index) => ({
    id: `student-${index + 1}`,
    name: `Student ${index + 1}`,
    grade: student.grade,
    gameHistory: student.gameHistory.map(
      ({ score, totalScenarios, correctChoices }) => ({
        score,
        totalScenarios,
        correctChoices,
      }),
    ),
    learningLevel: student.learningLevel,
  }));
  const localIdForAnonymousId = new Map(
    anonymousStudents.map((student, index) => [student.id, students[index].id]),
  );
  try {
    const response = await fetch("/api/teacher-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, students: anonymousStudents }),
    });
    if (!response.ok) throw new Error("AI unavailable");
    const result = (await response.json()) as {
      answer: string;
      studentIds: string[];
      nextActions: string[];
      evidence: string[];
      fallback?: boolean;
    };
    return {
      ...result,
      studentIds: result.studentIds
        .map((id) => localIdForAnonymousId.get(id))
        .filter((id): id is string => Boolean(id)),
    };
  } catch {
    const needsHelp = students.filter(
      (s) => !s.gameHistory.length || (s.gameHistory[0]?.score ?? 100) < 70,
    );
    return {
      answer: `${needsHelp.map((s) => s.name).join(" and ") || "Everyone"} could use a quick check-in before the next assessment. Focus on the decision-making evidence in the Seneca Falls scenario.`,
      studentIds: needsHelp.map((s) => s.id),
      nextActions: [
        "Review the historical fact together",
        "Ask students to explain why their choice created its consequence",
      ],
      evidence: needsHelp.map(
        (s) =>
          `${s.name}: ${s.gameHistory.length ? `${s.gameHistory[0].score}% on the latest journey` : "has not started a journey"}`,
      ),
      fallback: true,
    };
  }
}

export async function publishClassPlan(
  data: AppData,
  options: { replaceStudents?: boolean } = {},
) {
  try {
    const response = await fetch("/api/class-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classCode: data.teacher.classCode,
        teacherGrade: data.teacher.grade,
        termPlan: data.termPlan,
        students: data.students,
        replaceStudents: options.replaceStudents === true,
        studentGrades: Object.fromEntries(
          data.students.map((student) => [student.id, student.grade]),
        ),
      }),
    });
    return response.ok;
  } catch {
    /* Local plan sync is optional; each view retains a safe local schedule. */
    return false;
  }
}

export async function loadClassPlan(
  classCode: string,
): Promise<ClassroomSnapshot | null> {
  try {
    const response = await fetch(
      `/api/class-plan?class=${encodeURIComponent(classCode)}`,
    );
    if (!response.ok) return null;
    return (await response.json()) as ClassroomSnapshot;
  } catch {
    return null;
  }
}

export async function joinClass(input: { classCode: string; name: string }) {
  try {
    const response = await fetch("/api/class-join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      return { result: null, error: body?.error || "Unable to join this class." };
    }
    return {
      result: (await response.json()) as {
        student: Student;
        classroom: ClassroomSnapshot;
      },
      error: "",
    };
  } catch {
    return {
      result: null,
      error: "This class is not reachable yet. Ask your teacher to open BuckeyeQuest first.",
    };
  }
}

export async function syncStudentProgress(classCode: string, student: Student) {
  try {
    const response = await fetch("/api/student-progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classCode, student }),
    });
    if (!response.ok) return null;
    return (await response.json()) as { ok: true; student: Student; updatedAt: string };
  } catch {
    /* Offline play remains local; the next interaction can sync progress. */
    return null;
  }
}

export async function askStory(
  scenario: Scenario,
  studentText: string,
  grade: string,
) {
  const fallback = `The narrator listens closely: “${studentText}” In this moment, your idea changes the path because it shows what matters to you. What evidence from the scene could help you decide your next step?`;
  try {
    const response = await fetch("/api/story", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenario, studentText, grade }),
    });
    if (!response.ok) throw new Error("Story unavailable");
    const body = (await response.json()) as { text?: string };
    return body.text || fallback;
  } catch {
    return fallback;
  }
}

export async function askStudentQuestion(input: {
  question: string;
  scenario: Scenario;
  student: Student;
  teacherGoal: string;
}) {
  const fallback = `Based on this journey, start with the evidence in the scene: ${input.scenario.historicalFact} Think about how that evidence connects to your question, then try explaining your idea in one sentence.`;
  try {
    const response = await fetch("/api/student-question", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input,
        student: { name: "Student", grade: input.student.grade },
      }),
    });
    if (!response.ok) throw new Error("Student question unavailable");
    const body = (await response.json()) as { answer?: string };
    return body.answer || fallback;
  } catch {
    return fallback;
  }
}

export async function recommendStudentLevel(input: {
  student: Student;
  score: number;
  correctChoices: number;
  totalScenarios: number;
  teacherGoal: string;
}): Promise<{
  level: ChallengeLevel;
  reason: string;
  notifyTeacher: boolean;
  fallback?: boolean;
}> {
  const fallbackLevel: ChallengeLevel =
    input.score >= 85 && input.student.learningLevel !== "stretch"
      ? "stretch"
      : input.student.learningLevel;
  const fallbackReason =
    fallbackLevel === "stretch"
      ? `${input.student.name} showed strong reasoning with a ${input.score}% result, so the next journey can add more challenge.`
      : `${input.student.name} will continue at the current level while more evidence is collected.`;
  try {
    const response = await fetch("/api/adaptive-level", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input,
        student: {
          name: "Student",
          grade: input.student.grade,
          learningLevel: input.student.learningLevel,
        },
      }),
    });
    if (!response.ok) throw new Error("Adaptive level unavailable");
    const body = (await response.json()) as {
      level?: ChallengeLevel;
      reason?: string;
      notifyTeacher?: boolean;
      fallback?: boolean;
    };
    if (
      !body.level ||
      !body.reason ||
      !["support", "on-level", "stretch"].includes(body.level)
    )
      throw new Error("Invalid adaptive level");
    return {
      level: body.level,
      reason: body.reason,
      notifyTeacher: body.notifyTeacher !== false,
      fallback: body.fallback,
    };
  } catch {
    return {
      level: fallbackLevel,
      reason: fallbackReason,
      notifyTeacher: fallbackLevel !== input.student.learningLevel,
      fallback: true,
    };
  }
}

export async function generateTermPlan(input: {
  grade: string;
  termStart: string;
  termEnd: string;
  subjects: string[];
  standards: string[];
  learningGoal: string;
}): Promise<TermPlan | null> {
  try {
    const response = await fetch("/api/plan-term", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!response.ok) throw new Error("Planner unavailable");
    const plan = (await response.json()) as Partial<TermPlan>;
    if (
      !plan.termStart ||
      !plan.termEnd ||
      !Array.isArray(plan.weeks) ||
      !plan.weeks.length ||
      !Array.isArray(plan.blocks) ||
      !plan.blocks.length
    )
      throw new Error("Planner returned an incomplete plan");
    return plan as TermPlan;
  } catch {
    return null;
  }
}
