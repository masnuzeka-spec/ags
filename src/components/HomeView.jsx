import React, { useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Download,
  Moon,
  Play,
  RotateCcw,
  Star,
  Sun,
  Upload,
} from 'lucide-react'
import { computeCourseProgress, exportStateAsJson } from '../utils/storage'

const CATEGORY_GROUPS = [
  { key: 'ags-genel', label: 'AGS Genel & Eğitim', shortLabel: 'AGS Genel' },
  { key: 'temel-islam', label: 'Temel İslam Bilimleri', shortLabel: 'Temel İslam' },
  { key: 'tarih-kultur', label: 'Tarih, Mezhepler & Kültür', shortLabel: 'Tarih & Kültür' },
  { key: 'din-felsefe', label: 'Din Bilimleri & Felsefe', shortLabel: 'Din & Felsefe' },
]

function resolveGroupKey(course) {
  if (course.group) return course.group
  return course.category === 'genel' ? 'ags-genel' : 'temel-islam'
}

export default function HomeView({
  manifest,
  appState,
  onSelectCourse,
  onResumeLast,
  onStartWrongPool,
  onStartFavorites,
  onToggleDark,
  onImportState,
}) {
  const [groupFilter, setGroupFilter] = useState('all')
  const [collapsed, setCollapsed] = useState({})
  const [importMsg, setImportMsg] = useState(null)
  const fileInputRef = useRef(null)

  const courses = manifest?.courses || []
  const perTest = manifest?.questionsPerTest || 20

  const groupedSections = useMemo(() => {
    const map = {}
    for (const c of courses) {
      const gKey = resolveGroupKey(c)
      if (!map[gKey]) map[gKey] = []
      map[gKey].push(c)
    }
    return CATEGORY_GROUPS.filter((g) => (map[g.key]?.length || 0) > 0)
      .filter((g) => groupFilter === 'all' || g.key === groupFilter)
      .map((g) => ({
        ...g,
        courses: map[g.key],
        totalQuestions: map[g.key].reduce((s, c) => s + c.questionCount, 0),
      }))
  }, [courses, groupFilter])

  const totalQuestions = courses.reduce((sum, c) => sum + c.questionCount, 0)
  const totalAnswered = Object.values(appState.sessions).reduce(
    (sum, s) => sum + Object.keys(s.answers || {}).length,
    0
  )
  const wrongCount = Object.keys(appState.wrongPool || {}).length
  const favCount = Object.keys(appState.favorites || {}).length
  const lastActive = appState.lastActive

  const toggleCollapse = (gKey) => {
    setCollapsed((prev) => ({ ...prev, [gKey]: !prev[gKey] }))
  }

  const handleFileImport = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (!parsed || typeof parsed !== 'object' || !parsed.sessions) {
          throw new Error('Geçersiz dosya')
        }
        onImportState(parsed)
        setImportMsg('İlerleme yedeği başarıyla yüklendi.')
        setTimeout(() => setImportMsg(null), 3500)
      } catch {
        setImportMsg('Geçersiz yedek dosyası.')
        setTimeout(() => setImportMsg(null), 3500)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="min-h-screen pb-14">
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
                {courses.length} ders · {totalQuestions} soru
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => exportStateAsJson(appState)}
              title="İlerlemeyi Yedekle"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors duration-150 ease-brisk hover:bg-zinc-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Yedekten Yükle"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors duration-150 ease-brisk hover:bg-zinc-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Upload className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleFileImport}
              className="hidden"
            />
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
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 pt-5">
        {importMsg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/60 dark:text-emerald-200">
            {importMsg}
          </div>
        )}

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

        {/* Quick stats & review actions */}
        <section className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-zinc-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs font-medium text-zinc-500 dark:text-slate-400">
              Çözülen
            </div>
            <div className="mt-1 text-xl font-extrabold text-ink dark:text-white">
              {totalAnswered}
              <span className="text-xs font-medium text-zinc-400 dark:text-slate-500">
                /{totalQuestions}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={wrongCount === 0}
            onClick={onStartWrongPool}
            className="rounded-2xl border border-rose-200/80 bg-white p-3.5 text-left transition-colors duration-150 ease-brisk hover:bg-rose-50/60 disabled:opacity-50 dark:border-rose-900/40 dark:bg-slate-900 dark:hover:bg-rose-950/30"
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
            disabled={favCount === 0}
            onClick={onStartFavorites}
            className="rounded-2xl border border-amber-200/80 bg-white p-3.5 text-left transition-colors duration-150 ease-brisk hover:bg-amber-50/60 disabled:opacity-50 dark:border-amber-900/40 dark:bg-slate-900 dark:hover:bg-amber-950/30"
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

        {/* Category Tabs */}
        <section className="space-y-4">
          <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[
              { key: 'all', label: 'Tümü' },
              ...CATEGORY_GROUPS.map((g) => ({ key: g.key, label: g.shortLabel })),
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setGroupFilter(tab.key)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ease-brisk ${
                  groupFilter === tab.key
                    ? 'bg-emeraldBrand-600 text-white shadow-sm dark:bg-emerald-600'
                    : 'border border-zinc-200/90 bg-white text-zinc-600 hover:text-ink dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Categorized 2-Column Compact Course Grid */}
          {groupedSections.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 p-8 text-center text-sm text-zinc-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
              Bu kategoride henüz eklenmiş ders bulunmuyor.
            </div>
          ) : (
            <div className="space-y-4">
              {groupedSections.map((section) => {
                const isCollapsed = groupFilter === 'all' && Boolean(collapsed[section.key])
                return (
                  <div key={section.key} className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => groupFilter === 'all' && toggleCollapse(section.key)}
                      className="flex w-full items-center justify-between px-0.5 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-extrabold tracking-tight text-ink dark:text-white">
                          {section.label}
                        </h2>
                        <span className="rounded-md bg-zinc-200/75 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-slate-800 dark:text-slate-400">
                          {section.courses.length} ders · {section.totalQuestions} soru
                        </span>
                      </div>
                      {groupFilter === 'all' && (
                        <ChevronDown
                          className={`h-4 w-4 text-zinc-400 transition-transform duration-150 ${
                            isCollapsed ? '-rotate-90' : ''
                          }`}
                        />
                      )}
                    </button>

                    {!isCollapsed && (
                      <div className="grid grid-cols-2 gap-2.5">
                        {section.courses.map((course) => {
                          const prog = computeCourseProgress(
                            course.id,
                            course.questionCount,
                            appState.sessions,
                            perTest
                          )
                          return (
                            <button
                              key={course.id}
                              type="button"
                              onClick={() => onSelectCourse(course)}
                              className="group flex flex-col justify-between gap-2.5 rounded-2xl border border-zinc-200/90 bg-white p-3.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-transform duration-150 ease-brisk active:scale-[0.985] hover:border-emeraldBrand-500/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/40"
                            >
                              <div className="flex items-start justify-between gap-1.5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emeraldBrand-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                                  <BookOpen className="h-4 w-4" />
                                </div>
                                <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-emeraldBrand-600 dark:text-slate-600" />
                              </div>

                              <div>
                                <div className="line-clamp-2 text-[14px] font-bold leading-snug text-ink dark:text-white">
                                  {course.title}
                                </div>
                                <div className="mt-1 text-[11px] font-medium text-zinc-500 dark:text-slate-400">
                                  {course.questionCount} soru · {prog.testCount} test
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-zinc-500 dark:text-slate-400">
                                    {prog.completedTests}/{prog.testCount}
                                  </span>
                                  <span className="font-bold text-emeraldBrand-600 dark:text-emerald-400">
                                    %{prog.percent}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-slate-800">
                                  <div
                                    className="h-full rounded-full bg-emeraldBrand-600 transition-[width] duration-200 ease-brisk dark:bg-emerald-500"
                                    style={{ width: `${prog.percent}%` }}
                                  />
                                </div>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
