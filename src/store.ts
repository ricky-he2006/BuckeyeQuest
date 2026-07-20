import { freshData } from './data'
import type { AppData, CurrentGame, Student } from './types'

const KEY = 'buckeyequest:v12'

export function loadData(): AppData {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) {
      const data = JSON.parse(saved) as AppData
      // Remove the old seeded Ricky placeholder while preserving real students
      // who joined this browser's classroom.
      const students = data.students
        .filter((student) => student.id !== 's-jordan')
        .map((student) => ({
          ...student,
          learningLevel: student.learningLevel || 'on-level',
        }))
      const studentIds = new Set(students.map((student) => student.id))

      return {
        ...data,
        teacher: {
          ...data.teacher,
          students: data.teacher.students.filter((id) => studentIds.has(id)),
          settings: {
            ...data.teacher.settings,
            learningGoal:
              data.teacher.settings?.learningGoal ||
              'Help students explain their choices with evidence and connect decisions to consequences.',
          },
        },
        students,
      }
    }
  } catch { /* recover with seed data */ }
  return freshData()
}

export function saveData(data: AppData) { localStorage.setItem(KEY, JSON.stringify(data)) }
export function resetData() { const data = freshData(); saveData(data); return data }
export function updateStudent(data: AppData, student: Student) { return { ...data, students: data.students.map(s => s.id === student.id ? student : s) } }

export function startGame(data: AppData, studentId: string, gameId = (typeof localStorage !== 'undefined' ? localStorage.getItem('buckeyequest:selected-game') : null) || data.games[0].id): AppData {
  const selectedGame = data.games.find(game => game.id === gameId) || data.games[0]
  const game: CurrentGame = { gameId: `${selectedGame.id}-${Date.now()}`, scenarioIndex: 0, currentScenarioId: selectedGame.startingScenarioId, choices: [], artifacts: [], startTime: new Date().toISOString(), completed: false, score: 0, correctChoices: 0, narratorMessages: [] }
  const student = data.students.find(s => s.id === studentId)
  return student ? updateStudent(data, { ...student, currentGame: game }) : data
}
