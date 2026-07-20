export type Mode = 'free' | 'guided'
export type ChallengeLevel = 'support' | 'on-level' | 'stretch'
export type LevelNotice = {
  from: ChallengeLevel
  to: ChallengeLevel
  reason: string
  createdAt: string
  evidence?: string[]
  source?: 'live-ai' | 'offline-rule' | 'seeded-demo'
}

export type Choice = {
  id: string
  text: string
  isCorrect: boolean
  consequence: string
  nextKey: 'A' | 'B' | 'C'
}

export type Scenario = {
  id: string
  title: string
  text: string
  choices: Choice[]
  historicalFact: string
  standard: string
  artifact: string
  nextScenario: { A: string | null; B: string | null; C: string | null }
}

export type GameDefinition = {
  id: string
  subject: 'History' | 'Science' | 'Math' | 'Reading'
  title: string
  description: string
  gradeRange: string
  grades: string[]
  standard: string
  startingScenarioId: string
  artifact: string
}

export type ScheduleBlock = {
  id: string
  day: string
  start: string
  end: string
  subject: string
  title: string
  type: 'lesson' | 'recess' | 'lunch' | 'transition'
  objective: string
}

export type TermWeek = { weekNumber: number; theme: string; focus: string }
export type TermPlan = { termStart: string; termEnd: string; generatedAt: string; weeks: TermWeek[]; blocks: ScheduleBlock[] }

export type GameHistory = {
  gameId: string
  score: number
  date: string
  totalScenarios: number
  correctChoices: number
}

export type NarratorMessage = { role: 'narrator' | 'student'; text: string; createdAt: string }

export type CurrentGame = {
  gameId: string
  scenarioIndex: number
  currentScenarioId: string
  choices: string[]
  artifacts: string[]
  startTime: string
  completed: boolean
  score: number
  correctChoices: number
  narratorMessages: NarratorMessage[]
}

export type Student = {
  id: string
  name: string
  classCode: string
  grade: string
  avatar: string
  currentGame: CurrentGame | null
  gameHistory: GameHistory[]
  learningLevel: ChallengeLevel
  levelNotice?: LevelNotice
}

export type Teacher = {
  id: string
  name: string
  email: string
  classCode: string
  grade: string
  students: string[]
  settings: { gameMode: Mode; showHints: boolean; standards: string[]; learningGoal: string }
}

export type AppData = { teacher: Teacher; students: Student[]; scenarios: Scenario[]; games: GameDefinition[]; termPlan: TermPlan }
