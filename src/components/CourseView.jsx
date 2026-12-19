import React, { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  MoreVertical,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import {
  computeCourseProgress,
  computeSessionStats,
  getTestKey,
  splitIntoTests,
} from '../utils/storage'
import ConfirmModal from './ConfirmModal'

function extractUnitLabel(topic) {
  if (!topic) return ''
  const parts = topic.split('·').map((s) => s.trim()).filter(Boolean)
  return parts[0] || topic.trim()
}

function summarizeTestTopics(questions) {
  const seen = []
  for (const q of questions) {
    const t = (q.topic || '').trim()
    if (!t) continue
    const parts = t.split('·').map((s) => s.trim()).filter(Boolean)
    const label = parts.length > 1 ? parts[1] : parts[0]
    if (label && !seen.includes(label)) {
      seen.push(label)
    }
    if (seen.length >= 2) break
  }
  return seen.join(' · ')
}

export default function CourseView({
  courseData,
  perTest = 20,
  appState,
  onBack,
  onStartTest,
  onResetTest,
  onResetCourse,
  onStartCourseWrongs,
}) {
  const [unitFilter, setUnitFilter] = useState('all')
  const [menuOpen, setMenuOpen] = useState(false)
  const [resetTestTarget, setResetTestTarget] = useState(null)
  const [confirmResetCourse, setConfirmResetCourse] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const close = () => setMenuOpen(false)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [menuOpen])

  const tests = useMemo(() => {
    return splitIntoTests(courseData.questions, perTest).map((t) => {
      const units = Array.from(
        new Set(t.questions.map((q) => extractUnitLabel(q.topic)).filter(Boolean))
      )
      const imageCount = t.questions.filter((q) => Boolean(q.image)).length
      return {
        ...t,
        units,
        topicSummary: summarizeTestTopics(t.questions),
        imageCount,
      }
    })
  }, [courseData.questions, perTest])

  const courseProg = useMemo(
    () =>
      computeCourseProgress(
        courseData.id,
        courseData.questionCount,
        appState.sessions,
        perTest
      ),
    [courseData.id, courseData.questionCount, appState.sessions, perTest]
  )

  const unitOptions = useMemo(() => {
    if (tests.length < 4) return []
    const seen = []
    for (const t of tests) {
      for (const u of t.units) {
        if (!seen.includes(u)) seen.push(u)
      }
    }
    return seen.length >= 2 ? seen : []
  }, [tests])

  const filteredTests = useMemo(() => {
    if (unitFilter === 'all') return tests
    if (unitFilter === 'unfinished') {
      return tests.filter((t) => {
        const key = getTestKey(courseData.id, t.index)
        return !appState.sessions[key]?.completed
      })
    }
    return tests.filter((t) => t.units.includes(unitFilter))
  }, [tests, unitFilter, courseData.id, appState.sessions])

  const courseWrongItems = Object.values(appState.wrongPool || {}).filter(
    (item) => item.courseId === courseData.id
  )

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-paper/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="Geri dön"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition-colors duration-150 ease-brisk hover:bg-zinc-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-ink dark:text-white">
                {courseData.title}
              </h1>
              <p className="text-xs text-zinc-500 dark:text-slate-400">
                {courseData.questionCount} çıkmış soru · {tests.length} test
              </p>
            </div>
          </div>

          {courseProg.answered > 0 && (
            <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                aria-label="Ders seçenekleri"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors duration-150 ease-brisk hover:bg-zinc-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-11 z-30 w-44 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      setConfirmResetCourse(true)
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Bu dersi sıfırla
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-5">
        {courseWrongItems.length > 0 && (
          <button
            type="button"
            onClick={() => onStartCourseWrongs(courseWrongItems)}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-left transition-colors duration-150 ease-brisk hover:bg-rose-100/70 dark:border-rose-900/50 dark:bg-rose-950/40 dark:hover:bg-rose-950/60"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white">
                <RotateCcw className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-rose-950 dark:text-rose-100">
                  Bu Dersteki Yanlışları Tekrar Et
                </div>
                <div className="text-xs text-rose-700 dark:text-rose-300">
                  {courseWrongItems.length} soru tekrar bekliyor
                </div>
              </div>
            </div>
            <Play className="h-4 w-4 shrink-0 fill-current text-rose-600 dark:text-rose-400" />
          </button>
        )}

        {tests.length >= 4 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setUnitFilter('all')}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                unitFilter === 'all'
                  ? 'bg-emeraldBrand-600 text-white dark:bg-emerald-600'
                  : 'border border-zinc-200/90 bg-white text-zinc-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              Tümü ({tests.length})
            </button>
            <button
              type="button"
              onClick={() => setUnitFilter('unfinished')}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                unitFilter === 'unfinished'
                  ? 'bg-emeraldBrand-600 text-white dark:bg-emerald-600'
                  : 'border border-zinc-200/90 bg-white text-zinc-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              Çözülmemişler
            </button>
            {unitOptions.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  unitFilter === u
                    ? 'bg-emeraldBrand-600 text-white dark:bg-emerald-600'
                    : 'border border-zinc-200/90 bg-white text-zinc-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-3">
          {filteredTests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 p-8 text-center text-sm text-zinc-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
              Bu filtreye uygun test bulunmuyor.
            </div>
          ) : (
            filteredTests.map((test) => {
              const key = getTestKey(courseData.id, test.index)
              const session = appState.sessions[key]
              const stats = computeSessionStats(test.questions, session?.answers)
              const isCompleted = Boolean(session?.completed)
              const isInProgress = !isCompleted && stats.answered > 0

              return (
                <div
                  key={key}
                  className="rounded-2xl border border-zinc-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="text-base font-bold text-ink dark:text-white">
                          {test.title}
                        </h2>
                        <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-slate-800 dark:text-slate-300">
                          {test.rangeLabel}
                        </span>
                        {test.imageCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-1.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                            <ImageIcon className="h-3 w-3" />
                            {test.imageCount}
                          </span>
                        )}
                      </div>

                      {test.topicSummary && (
                        <div className="mt-1 truncate text-xs font-medium text-emerald-800 dark:text-emerald-300">
                          {test.topicSummary}
                        </div>
                      )}

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Tamamlandı · {stats.correct}D {stats.wrong}Y ({stats.net} Net)
                          </span>
                        ) : isInProgress ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                            <Clock className="h-3.5 w-3.5" />
                            Devam ediyor · {stats.answered}/{stats.total} cevaplandı
                          </span>
                        ) : (
                          <span className="text-zinc-500 dark:text-slate-400">
                            {test.questions.length} soru · Henüz başlanmadı
                          </span>
                        )}
                      </div>
                    </div>

                    {session && (
                      <button
                        type="button"
                        onClick={() => setResetTestTarget({ key, title: test.title })}
                        title="Testi Sıfırla"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors duration-150 ease-brisk hover:bg-zinc-100 hover:text-rose-600 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-[width] duration-200 ease-brisk ${
                        isCompleted
                          ? 'bg-emerald-600 dark:bg-emerald-500'
                          : 'bg-amber-500'
                      }`}
                      style={{
                        width: `${Math.round((stats.answered / stats.total) * 100)}%`,
                      }}
                    />
                  </div>

                  <div className="mt-3.5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onStartTest(test)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emeraldBrand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 ease-brisk hover:bg-emeraldBrand-700 active:scale-[0.99]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      {isCompleted
                        ? 'Sonucu Gör / İncele'
                        : isInProgress
                        ? 'Kaldığın Yerden Devam Et'
                        : 'Testi Başlat'}
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </main>

      <ConfirmModal
        open={Boolean(resetTestTarget)}
        title={`${resetTestTarget?.title || 'Testi'} sıfırla`}
        description="Bu testteki tüm cevapların silinecek ve baştan başlayabileceksin. Emin misin?"
        confirmLabel="Evet, Sıfırla"
        onClose={() => setResetTestTarget(null)}
        onConfirm={() => {
          if (resetTestTarget) onResetTest(resetTestTarget.key)
          setResetTestTarget(null)
        }}
      />

      <ConfirmModal
        open={confirmResetCourse}
        title={`${courseData.title} dersini sıfırla`}
        description="Bu dersteki tüm test ilerlemen ve bu derse ait yanlış kayıtları temizlenecek. Favorilerin korunur."
        confirmLabel="Dersi Sıfırla"
        onClose={() => setConfirmResetCourse(false)}
        onConfirm={() => {
          onResetCourse(courseData.id)
          setConfirmResetCourse(false)
        }}
      />
    </div>
  )
}
