const STORAGE_KEY = 'ags_hazirlik_state_v1'

const DEFAULT_STATE = {
  sessions: {},      // { [testKey]: { answers: { [qId]: 'A' }, currentIndex: 0, mode: 'study', completed: false, updatedAt } }
  wrongPool: {},     // { [qId]: { courseId, courseTitle, question, wrongCount, lastWrongAt } }
  favorites: {},     // { [qId]: { courseId, courseTitle, question, savedAt } }
  lastActive: null,  // { courseId, courseTitle, testIndex, testTitle, currentIndex, total, updatedAt }
  settings: {
    darkMode: false,
    fontSize: 'md',  // 'sm' | 'md' | 'lg'
  },
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(DEFAULT_STATE)
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_STATE,
      ...parsed,
      settings: {
        ...DEFAULT_STATE.settings,
        ...(parsed.settings || {}),
      },
    }
  } catch {
    return structuredClone(DEFAULT_STATE)
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore quota errors gracefully
  }
}

export function getTestKey(courseId, testIndex) {
  return `${courseId}::test-${testIndex}`
}

export function splitIntoTests(questions, perTest = 20) {
  const tests = []
  for (let i = 0; i < questions.length; i += perTest) {
    const chunk = questions.slice(i, i + perTest)
    const testIndex = Math.floor(i / perTest)
    tests.push({
      index: testIndex,
      title: `Test ${testIndex + 1}`,
      rangeLabel: `Soru ${i + 1}–${i + chunk.length}`,
      questions: chunk,
    })
  }
  return tests
}

export function computeSessionStats(questions, answers = {}) {
  let correct = 0
  let wrong = 0
  let blank = 0
  for (const q of questions) {
    const pick = answers[q.id]
    if (!pick) {
      blank++
    } else if (pick === q.correct) {
      correct++
    } else {
      wrong++
    }
  }
  const answered = correct + wrong
  const net = Math.max(0, +(correct - wrong * 0.25).toFixed(2))
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0
  return { correct, wrong, blank, answered, total: questions.length, net, accuracy }
}

export function computeCourseProgress(courseId, totalQuestions, sessions, perTest = 20) {
  const testCount = Math.ceil(totalQuestions / perTest)
  let answered = 0
  let completedTests = 0
  for (let i = 0; i < testCount; i++) {
    const sess = sessions[getTestKey(courseId, i)]
    if (sess) {
      answered += Object.keys(sess.answers || {}).length
      if (sess.completed) completedTests++
    }
  }
  const percent = totalQuestions > 0 ? Math.min(100, Math.round((answered / totalQuestions) * 100)) : 0
  return { testCount, answered, completedTests, percent }
}

export function exportStateAsJson(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const dateStr = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = `ags-ilerleme-yedek-${dateStr}.json`
  a.click()
  URL.revokeObjectURL(url)
}
