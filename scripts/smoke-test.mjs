import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = 19000 + Math.floor(Math.random() * 1000);
const baseUrl = `http://127.0.0.1:${port}`;

const server = spawn(process.execPath, ["server.mjs"], {
  cwd: root,
  env: {
    ...process.env,
    PORT: String(port),
    NVIDIA_API_KEY: "",
  },
  stdio: ["ignore", "pipe", "pipe"],
});

const waitForServer = () =>
  new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error("Smoke-test server did not start in time.")),
      5000,
    );
    server.stdout.on("data", (chunk) => {
      if (chunk.toString().includes("BuckeyeQuest API listening")) {
        clearTimeout(timeout);
        resolve();
      }
    });
    server.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    server.stderr.on("data", (chunk) => {
      const message = chunk.toString();
      if (message.trim()) {
        clearTimeout(timeout);
        reject(new Error(message));
      }
    });
  });

const request = async (pathname, method = "GET", body) => {
  const response = await fetch(`${baseUrl}${pathname}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json() };
};

const termPlan = {
  termStart: "2026-08-24",
  termEnd: "2026-08-28",
  generatedAt: "2026-07-19T00:00:00.000Z",
  weeks: [
    {
      weekNumber: 1,
      theme: "5th grade · Evidence routines",
      focus: "History: Explain a choice with evidence.",
    },
  ],
  blocks: [
    {
      id: "mon-history",
      day: "MON",
      start: "11:10",
      end: "11:50",
      subject: "History",
      title: "Artifact launch",
      type: "lesson",
      objective: "Explain a choice with evidence.",
    },
  ],
};

const existingStudent = {
  id: "s-riley",
  name: "Riley",
  classCode: "SMOKE-26",
  grade: "5th",
  avatar: "R",
  currentGame: null,
  gameHistory: [],
  learningLevel: "on-level",
};

let failed = false;
try {
  await waitForServer();

  const published = await request("/api/class-plan", "POST", {
    classCode: "SMOKE-26",
    teacherGrade: "5th",
    termPlan,
    students: [existingStudent],
  });
  assert.equal(published.status, 200);

  const joined = await request("/api/class-join", "POST", {
    classCode: "SMOKE-26",
    name: "Taylor",
  });
  assert.equal(joined.status, 200);
  assert.equal(joined.body.student.grade, "5th");

  const joinedStudent = joined.body.student;
  const progress = await request("/api/student-progress", "POST", {
    classCode: "SMOKE-26",
    student: {
      ...joinedStudent,
      currentGame: {
        gameId: "history-1",
        scenarioIndex: 1,
        currentScenarioId: "organize",
        choices: ["B"],
        artifacts: ["📜 Declaration"],
        startTime: "2026-07-19T00:00:00.000Z",
        completed: false,
        score: 100,
        correctChoices: 1,
        narratorMessages: [
          {
            role: "narrator",
            text: "The scene changes because of the choice.",
            createdAt: "2026-07-19T00:00:00.000Z",
          },
        ],
      },
    },
  });
  assert.equal(progress.status, 200);

  const classroom = await request("/api/class-plan?class=SMOKE-26");
  assert.equal(classroom.status, 200);
  assert.equal(classroom.body.students.length, 2);
  assert.equal(
    classroom.body.students.find((student) => student.id === joinedStudent.id)
      ?.currentGame?.scenarioIndex,
    1,
  );

  const malformed = await request("/api/student-progress", "POST", {
    classCode: "SMOKE-26",
    student: { id: "not-a-valid-student" },
  });
  assert.equal(malformed.status, 400);

  console.log("✓ Smoke test passed: classroom publish, QR join, progress sync, and validation.");
} catch (error) {
  failed = true;
  console.error(error);
} finally {
  server.kill("SIGTERM");
  await new Promise((resolve) => server.once("exit", resolve));
}

if (failed) process.exitCode = 1;
