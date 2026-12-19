import React, { useMemo } from 'react'
import {
  BookOpen,
  ChevronRight,
  Compass,
  Layers,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react'
import {
  CATEGORY_GROUPS,
  computeCourseProgress,
  computeOverallProgress,
  resolveGroupKey,
} from '../utils/storage'

const GROUP_ICONS = {
  'ags-genel': Compass,
  'temel-islam': BookOpen,
  'tarih-kultur': Layers,
  'din-felsefe': Sparkles,
}

export default function HomeView({
  manifest,
  appState,
  onSelectCourse,
  onResumeLast,
  onOpenCategory,
  onOpenReview,
  onOpenStats,
  onToggleDark,
}) {
  const courses = manifest?.courses || []
  const perTest = manifest?.questionsPerTest || 20

  const overall = useMemo(
    () => computeOverallProgress(courses, appState.sessions, perTest),
    [courses, appState.sessions, perTest]
  )

  const wrongCount = Object.keys(appState.wrongPool || {}).length
  const favCount = Object.keys(appState.favorites || {}).length
  const lastActive = appState.lastActive

  const categoryCards = useMemo(() => {
    const map = {}
    for (const c of courses) {
      const gKey = resolveGroupKey(c)
      if (!map[gKey]) map[gKey] = []
      map[gKey].push(c)
    }
    return CATEGORY_GROUPS.filter((g) => (map[g.key]?.length || 0) > 0).map((g) => {
      const list = map[g.key]
      const qCount = list.reduce((s, c) => s + (c.questionCount || 0), 0)
      const answered = list.reduce(
        (s, c) => s + computeCourseProgress(c.id, c.questionCount, appState.sessions, perTest).answered,
        0
      )
      const percent = qCount > 0 ? Math.min(100, Math.round((answered / qCount) * 100)) : 0
      return {
        ...g,
        courseCount: list.length,
        totalQuestions: qCount,
        percent,
      }
    })
  }, [courses, appState.sessions, perTest])

  const activeCourses = useMemo(() => {
    const withProg = courses.map((c) => ({
      course: c,
      prog: computeCourseProgress(c.id, c.questionCount, appState.sessions, perTest),
    }))
    const started = withProg
      .filter((x) => x.prog.answered > 0)
      .sort((a, b) => b.prog.lastUpdatedAt - a.prog.lastUpdatedAt)
    if (started.length > 0) {
      return { isStarted: true, items: started.slice(0, 4) }
    }
    return { isStarted: false, items: withProg.slice(0, 4) }
  }, [courses, appState.sessions, perTest])

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-paper/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emeraldBrand-600 text-sm font-extrabold tracking-tight text-white shadow-sm">
              AGS
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight text-ink dark:text-white">
                AGS Çıkmış Sorular
              </h1>
              <p className="text-xs text-zinc-500 dark:text-slate-400">
                {courses.length} ders · {overall.totalQuestions.toLocaleString('tr-TR')} soru
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleDark}
            title={appState.settings.darkMode ? 'Gündüz Modu' : 'Gece Modu'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors duration-150 ease-brisk hover:bg-zinc-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {appState.settings.darkMode ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 pt-5">
        {/* Resume card */}
        {lastActive && (
          <button
            type="button"
            onClick={onResumeLast}
            className="group flex w-full items-center justify-between gap-4 rounded-2xl bg-emeraldBrand-600 p-4 text-left text-white shadow-sm transition-transform duration-150 ease-brisk active:scale-[0.99] hover:bg-emeraldBrand-700"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Kaldığın Yerden Devam Et
              </div>
              <div className="mt-1 truncate text-lg font-bold">
                {lastActive.courseTitle} — {lastActive.testTitle}
              </div>
              <div className="mt-0.5 text-xs text-emerald-100/90">
                Soru {lastActive.currentIndex + 1} / {lastActive.total}
              </div>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 transition-transform duration-150 ease-brisk group-hover:translate-x-0.5">
              <Play className="h-5 w-5 fill-current" />
            </div>
          </button>
        )}

        {/* Quick stats */}
        <section className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={onOpenStats}
            className="rounded-2xl border border-zinc-200/90 bg-white p-3.5 text-left transition-colors duration-150 ease-brisk hover:border-emeraldBrand-500/40 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="text-xs font-medium text-zinc-500 dark:text-slate-400">
              Çözülen
            </div>
            <div className="mt-1 text-xl font-extrabold text-ink dark:text-white">
              {overall.totalAnswered}
              <span className="text-xs font-medium text-zinc-400 dark:text-slate-500">
                /{overall.totalQuestions}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenReview('wrong')}
            className="rounded-2xl border border-rose-200/80 bg-white p-3.5 text-left transition-colors duration-150 ease-brisk hover:bg-rose-50/60 dark:border-rose-900/40 dark:bg-slate-900 dark:hover:bg-rose-950/30"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-rose-700 dark:text-rose-400">
                Yanlışlarım
              </span>
              <RotateCcw className="h-3.5 w-3.5 text-rose-500" />
            </div>
            <div className="mt-1 text-xl font-extrabold text-rose-700 dark:text-rose-300">
              {wrongCount}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenReview('favorite')}
            className="rounded-2xl border border-amber-200/80 bg-white p-3.5 text-left transition-colors duration-150 ease-brisk hover:bg-amber-50/60 dark:border-amber-900/40 dark:bg-slate-900 dark:hover:bg-amber-950/30"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                Favoriler
              </span>
              <Star className="h-3.5 w-3.5 text-amber-500" />
            </div>
            <div className="mt-1 text-xl font-extrabold text-amber-700 dark:text-amber-300">
              {favCount}
            </div>
          </button>
        </section>

        {/* Category Quick-Jump Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-sm font-extrabold tracking-tight text-ink dark:text-white">
              Kategoriler
            </h2>
            <button
              type="button"
              onClick={() => onOpenCategory('all')}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-emeraldBrand-600 hover:underline dark:text-emerald-400"
            >
              Tümünü Gör
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {categoryCards.map((cat) => {
              const Icon = GROUP_ICONS[cat.key] || BookOpen
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => onOpenCategory(cat.key)}
                  className="group flex flex-col justify-between gap-2.5 rounded-2xl border border-zinc-200/90 bg-white p-3.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-transform duration-150 ease-brisk active:scale-[0.985] hover:border-emeraldBrand-500/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/40"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emeraldBrand-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <ChevronRight className="h-4 w-4 text-zinc-300 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-emeraldBrand-600 dark:text-slate-600" />
                  </div>
                  <div>
                    <div className="text-[14px] font-bold leading-snug text-ink dark:text-white">
                      {cat.shortLabel}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-zinc-500 dark:text-slate-400">
                      {cat.courseCount} ders · {cat.totalQuestions.toLocaleString('tr-TR')} soru
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emeraldBrand-600 transition-[width] duration-200 ease-brisk dark:bg-emerald-500"
                      style={{ width: `${cat.percent}%` }}
                    />
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* Active / Quick Start Courses */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-sm font-extrabold tracking-tight text-ink dark:text-white">
              {activeCourses.isStarted ? 'Son Çalıştığın Dersler' : 'Hızlı Başla'}
            </h2>
            <button
              type="button"
              onClick={() => onOpenCategory('all')}
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-emeraldBrand-600 hover:underline dark:text-emerald-400"
            >
              Tüm Dersler
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {activeCourses.items.map(({ course, prog }) => (
              <button
                key={course.id}
                type="button"
                onClick={() => onSelectCourse(course)}
                className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white p-3.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-transform duration-150 ease-brisk active:scale-[0.99] hover:border-emeraldBrand-500/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/40"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emeraldBrand-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-ink dark:text-white">
                      {course.title}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-500 dark:text-slate-400">
                      {prog.answered}/{course.questionCount} soru · {prog.completedTests}/{prog.testCount} test
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emeraldBrand-600 transition-[width] duration-200 ease-brisk dark:bg-emerald-500"
                        style={{ width: `${prog.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="text-xs font-bold text-emeraldBrand-600 dark:text-emerald-400">
                    %{prog.percent}
                  </span>
                  <ChevronRight className="h-4 w-4 text-zinc-300 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-emeraldBrand-600 dark:text-slate-600" />
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
