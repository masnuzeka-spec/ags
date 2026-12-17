import React, { useEffect, useState } from 'react'
import HomeView from './components/HomeView'
import CourseView from './components/CourseView'
import QuizView from './components/QuizView'
import ResultView from './components/ResultView'
import {
  getTestKey,
  loadState,
  saveState,
  splitIntoTests,
} from './utils/storage'

export default function App() {
  const [manifest, setManifest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [appState, setAppState] = useState(() => loadState())

  // Navigation views: 'home' | 'course' | 'quiz' | 'result'
  const [view, setView] = useState('home')
  const [activeCourseData, setActiveCourseData] = useState(null)

  // Active quiz descriptor
  // { type: 'test' | 'wrong' | 'favorite', testKey?, courseId, courseTitle, testIndex?, title, subtitle, questions }
  const [activeQuiz, setActiveQuiz] = useState(null)
  const [adHocAnswers, setAdHocAnswers] = useState({})
  const [adHocIndex, setAdHocIndex] = useState(0)
  const [adHocMode, setAdHocMode] = useState('study')

  // Sync dark mode class
  useEffect(() => {
    const root = document.documentElement
    if (appState.settings.darkMode) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [appState.settings.darkMode])

  // Persist appState
  useEffect(() => {
    saveState(appState)
  }, [appState])

  // Load manifest on boot
  useEffect(() => {
    fetch('/data/manifest.json')
      .then((res) => {
        if (!res.ok) throw new Error('Ders listesi yüklenemedi.')
        return res.json()
      })
      .then((data) => {
        setManifest(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  const fetchCourseData = async (courseMeta) => {
    setLoading(true)
    try {
      const res = await fetch(courseMeta.file)
      if (!res.ok) throw new Error('Ders soruları yüklenemedi.')
      const data = await res.json()
      setActiveCourseData(data)
      setLoading(false)
      return data
    } catch (err) {
      setError(err.message)
      setLoading(false)
      return null
    }
  }

  const handleSelectCourse = async (courseMeta) => {
    const data = await fetchCourseData(courseMeta)
    if (data) setView('course')
  }

  const handleStartTest = (test, courseOverride = null) => {
    const course = courseOverride || activeCourseData
    const testKey = getTestKey(course.id, test.index)
    const existing = appState.sessions[testKey]

    setActiveQuiz({
      type: 'test',
      testKey,
      courseId: course.id,
      courseTitle: course.title,
      testIndex: test.index,
      title: `${course.title} · ${test.title}`,
      subtitle: test.rangeLabel,
      questions: test.questions,
    })

    if (existing?.completed) {
      setView('result')
      return
    }

    if (!existing) {
      setAppState((prev) => ({
        ...prev,
        sessions: {
          ...prev.sessions,
          [testKey]: {
            answers: {},
            currentIndex: 0,
            mode: 'study',
            completed: false,
            updatedAt: Date.now(),
          },
        },
        lastActive: {
          courseId: course.id,
          courseTitle: course.title,
          testIndex: test.index,
          testTitle: test.title,
          currentIndex: 0,
          total: test.questions.length,
          updatedAt: Date.now(),
        },
      }))
    } else {
      setAppState((prev) => ({
        ...prev,
        lastActive: {
          courseId: course.id,
          courseTitle: course.title,
          testIndex: test.index,
          testTitle: test.title,
          currentIndex: existing.currentIndex || 0,
          total: test.questions.length,
          updatedAt: Date.now(),
        },
      }))
    }
    setView('quiz')
  }

  const handleResumeLast = async () => {
    const last = appState.lastActive
    if (!last || !manifest) return
    const courseMeta = manifest.courses.find((c) => c.id === last.courseId)
    if (!courseMeta) return
    const data = await fetchCourseData(courseMeta)
    if (!data) return
    const tests = splitIntoTests(data.questions, manifest.questionsPerTest || 20)
    const target = tests[last.testIndex]
    if (target) {
      handleStartTest(target, data)
    }
  }

  const handleStartPoolQuiz = (type, title, subtitle, items) => {
    if (!items.length) return
    setAdHocAnswers({})
    setAdHocIndex(0)
    setAdHocMode('study')
    setActiveQuiz({
      type,
      courseId: items[0].courseId || 'karma',
      courseTitle: title,
      title,
      subtitle,
      questions: items.map((it) => it.question || it),
    })
    setView('quiz')
  }

  const handleSelectAnswer = (q, letter) => {
    const isCorrect = letter === q.correct

    if (activeQuiz.type === 'test') {
      const testKey = activeQuiz.testKey
      setAppState((prev) => {
        const sess = prev.sessions[testKey] || {
          answers: {},
          currentIndex: 0,
          mode: 'study',
          completed: false,
        }
        const nextWrongPool = { ...prev.wrongPool }
        if (!isCorrect) {
          nextWrongPool[q.id] = {
            courseId: activeQuiz.courseId,
            courseTitle: activeQuiz.courseTitle,
            question: q,
            wrongCount: (nextWrongPool[q.id]?.wrongCount || 0) + 1,
            lastWrongAt: Date.now(),
          }
        } else if (nextWrongPool[q.id]) {
          delete nextWrongPool[q.id]
        }

        return {
          ...prev,
          wrongPool: nextWrongPool,
          sessions: {
            ...prev.sessions,
            [testKey]: {
              ...sess,
              answers: { ...sess.answers, [q.id]: letter },
              updatedAt: Date.now(),
            },
          },
        }
      })
    } else {
      setAdHocAnswers((prev) => ({ ...prev, [q.id]: letter }))
      // In wrong pool repeat: if user answers correctly, remove from wrongPool!
      setAppState((prev) => {
        const nextWrongPool = { ...prev.wrongPool }
        if (isCorrect && nextWrongPool[q.id]) {
          delete nextWrongPool[q.id]
        } else if (!isCorrect) {
          nextWrongPool[q.id] = {
            courseId: activeQuiz.courseId,
            courseTitle: activeQuiz.courseTitle,
            question: q,
            wrongCount: (nextWrongPool[q.id]?.wrongCount || 0) + 1,
            lastWrongAt: Date.now(),
          }
        }
        return { ...prev, wrongPool: nextWrongPool }
      })
    }
  }

  const handleChangeIndex = (nextIdx) => {
    if (activeQuiz.type === 'test') {
      const testKey = activeQuiz.testKey
      setAppState((prev) => ({
        ...prev,
        sessions: {
          ...prev.sessions,
          [testKey]: {
            ...prev.sessions[testKey],
            currentIndex: nextIdx,
            updatedAt: Date.now(),
          },
        },
        lastActive: prev.lastActive
          ? { ...prev.lastActive, currentIndex: nextIdx, updatedAt: Date.now() }
          : prev.lastActive,
      }))
    } else {
      setAdHocIndex(nextIdx)
    }
  }

  const handleChangeMode = (nextMode) => {
    if (activeQuiz.type === 'test') {
      const testKey = activeQuiz.testKey
      setAppState((prev) => ({
        ...prev,
        sessions: {
          ...prev.sessions,
          [testKey]: {
            ...prev.sessions[testKey],
            mode: nextMode,
          },
        },
      }))
    } else {
      setAdHocMode(nextMode)
    }
  }

  const handleFinishQuiz = () => {
    if (activeQuiz.type === 'test') {
      const testKey = activeQuiz.testKey
      setAppState((prev) => ({
        ...prev,
        sessions: {
          ...prev.sessions,
          [testKey]: {
            ...prev.sessions[testKey],
            completed: true,
            updatedAt: Date.now(),
          },
        },
        lastActive:
          prev.lastActive &&
          getTestKey(prev.lastActive.courseId, prev.lastActive.testIndex) === testKey
            ? null
            : prev.lastActive,
      }))
    }
    setView('result')
  }

  const handleResetTest = (testKey) => {
    setAppState((prev) => {
      const nextSessions = { ...prev.sessions }
      delete nextSessions[testKey]
      const clearLast =
        prev.lastActive &&
        getTestKey(prev.lastActive.courseId, prev.lastActive.testIndex) === testKey
      return {
        ...prev,
        sessions: nextSessions,
        lastActive: clearLast ? null : prev.lastActive,
      }
    })
  }

  const handleToggleFavorite = (q) => {
    setAppState((prev) => {
      const nextFavs = { ...prev.favorites }
      if (nextFavs[q.id]) {
        delete nextFavs[q.id]
      } else {
        nextFavs[q.id] = {
          courseId: activeQuiz?.courseId || 'genel',
          courseTitle: activeQuiz?.courseTitle || 'AGS',
          question: q,
          savedAt: Date.now(),
        }
      }
      return { ...prev, favorites: nextFavs }
    })
  }

  const handleCycleFontSize = () => {
    const order = ['sm', 'md', 'lg']
    setAppState((prev) => {
      const cur = prev.settings.fontSize || 'md'
      const next = order[(order.indexOf(cur) + 1) % order.length]
      return { ...prev, settings: { ...prev.settings, fontSize: next } }
    })
  }

  if (loading && !manifest) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm font-medium text-zinc-500">
        Sorular yükleniyor...
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm font-semibold text-rose-600">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl bg-emeraldBrand-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Yeniden Dene
        </button>
      </div>
    )
  }

  if (view === 'course' && activeCourseData) {
    return (
      <CourseView
        courseData={activeCourseData}
        perTest={manifest?.questionsPerTest || 20}
        appState={appState}
        onBack={() => setView('home')}
        onStartTest={(test) => handleStartTest(test)}
        onResetTest={handleResetTest}
        onStartCourseWrongs={(items) =>
          handleStartPoolQuiz(
            'wrong',
            `${activeCourseData.title} · Yanlış Tekrarı`,
            `${items.length} yanlış soru`,
            items
          )
        }
      />
    )
  }

  if (view === 'quiz' && activeQuiz) {
    const sess =
      activeQuiz.type === 'test' ? appState.sessions[activeQuiz.testKey] : null
    const answers = activeQuiz.type === 'test' ? sess?.answers || {} : adHocAnswers
    const currentIndex =
      activeQuiz.type === 'test' ? sess?.currentIndex || 0 : adHocIndex
    const mode = activeQuiz.type === 'test' ? sess?.mode || 'study' : adHocMode

    return (
      <QuizView
        title={activeQuiz.title}
        subtitle={activeQuiz.subtitle}
        questions={activeQuiz.questions}
        answers={answers}
        currentIndex={currentIndex}
        mode={mode}
        favorites={appState.favorites}
        fontSize={appState.settings.fontSize}
        onSelectAnswer={handleSelectAnswer}
        onChangeIndex={handleChangeIndex}
        onChangeMode={handleChangeMode}
        onToggleFavorite={handleToggleFavorite}
        onCycleFontSize={handleCycleFontSize}
        onFinish={handleFinishQuiz}
        onBack={() => setView(activeQuiz.type === 'test' ? 'course' : 'home')}
      />
    )
  }

  if (view === 'result' && activeQuiz) {
    const sess =
      activeQuiz.type === 'test' ? appState.sessions[activeQuiz.testKey] : null
    const answers = activeQuiz.type === 'test' ? sess?.answers || {} : adHocAnswers

    return (
      <ResultView
        title={activeQuiz.title}
        subtitle={activeQuiz.subtitle}
        questions={activeQuiz.questions}
        answers={answers}
        onBack={() => setView(activeQuiz.type === 'test' ? 'course' : 'home')}
        onRetryAll={() => {
          if (activeQuiz.type === 'test') {
            handleResetTest(activeQuiz.testKey)
            setAppState((prev) => ({
              ...prev,
              sessions: {
                ...prev.sessions,
                [activeQuiz.testKey]: {
                  answers: {},
                  currentIndex: 0,
                  mode: 'study',
                  completed: false,
                  updatedAt: Date.now(),
                },
              },
            }))
          } else {
            setAdHocAnswers({})
            setAdHocIndex(0)
          }
          setView('quiz')
        }}
        onRetryWrongs={(wrongQs) =>
          handleStartPoolQuiz(
            'wrong',
            `${activeQuiz.title} · Yanlışlar`,
            `${wrongQs.length} soru`,
            wrongQs.map((q) => ({
              courseId: activeQuiz.courseId,
              courseTitle: activeQuiz.courseTitle,
              question: q,
            }))
          )
        }
      />
    )
  }

  return (
    <HomeView
      manifest={manifest}
      appState={appState}
      onSelectCourse={handleSelectCourse}
      onResumeLast={handleResumeLast}
      onStartWrongPool={() => {
        const items = Object.values(appState.wrongPool || {})
        handleStartPoolQuiz(
          'wrong',
          'Yanlışlarım Tekrar Testi',
          `${items.length} soru · Doğru çözülen havuzdan düşer`,
          items
        )
      }}
      onStartFavorites={() => {
        const items = Object.values(appState.favorites || {})
        handleStartPoolQuiz(
          'favorite',
          'Favori Sorularım',
          `${items.length} kayıtlı soru`,
          items
        )
      }}
      onToggleDark={() =>
        setAppState((prev) => ({
          ...prev,
          settings: { ...prev.settings, darkMode: !prev.settings.darkMode },
        }))
      }
      onImportState={(imported) => setAppState(imported)}
    />
  )
}
