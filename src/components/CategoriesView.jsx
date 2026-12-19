import React, { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  MoreVertical,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import {
  CATEGORY_GROUPS,
  computeCourseProgress,
  resolveGroupKey,
} from '../utils/storage'
import ConfirmModal from './ConfirmModal'

export default function CategoriesView({
  manifest,
  appState,
  initialGroup = 'all',
  onChangeGroup,
  onSelectCourse,
  onResetCourse,
}) {
  const [search, setSearch] = useState('')
  const [collapsed, setCollapsed] = useState({})
  const [openMenuId, setOpenMenuId] = useState(null)
  const [resetTarget, setResetTarget] = useState(null)

  const groupFilter = initialGroup || 'all'
  const courses = manifest?.courses || []
  const perTest = manifest?.questionsPerTest || 20

  // Close open ⋮ dropdown on outside click
  useEffect(() => {
    if (!openMenuId) return
    const close = () => setOpenMenuId(null)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [openMenuId])

  const groupedSections = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR')
    const map = {}
    for (const c of courses) {
      if (q && !c.title.toLocaleLowerCase('tr-TR').includes(q)) continue
      const gKey = resolveGroupKey(c)
      if (!map[gKey]) map[gKey] = []
      map[gKey].push(c)
    }
    return CATEGORY_GROUPS.filter((g) => (map[g.key]?.length || 0) > 0)
      .filter((g) => groupFilter === 'all' || g.key === groupFilter)
      .map((g) => ({
        ...g,
        courses: map[g.key],
        totalQuestions: map[g.key].reduce((s, c) => s + (c.questionCount || 0), 0),
      }))
  }, [courses, groupFilter, search])

  const toggleCollapse = (gKey) => {
    setCollapsed((prev) => ({ ...prev, [gKey]: !prev[gKey] }))
  }

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-paper/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto max-w-2xl space-y-3 px-4 py-3.5">
          <div className="flex items-center justify-between">
            <h1 className="text-base font-bold text-ink dark:text-white">
              Kategoriler & Dersler
            </h1>
            <span className="text-xs font-medium text-zinc-500 dark:text-slate-400">
              {courses.length} ders
            </span>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ders ara (ör. Tefsir, Coğrafya, Tarih...)"
              className="w-full rounded-xl border border-zinc-200/90 bg-white py-2 pl-9 pr-9 text-sm text-ink placeholder:text-zinc-400 focus:border-emeraldBrand-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Aramayı temizle"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category filter pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[
              { key: 'all', label: 'Tümü' },
              ...CATEGORY_GROUPS.map((g) => ({ key: g.key, label: g.shortLabel })),
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => onChangeGroup(tab.key)}
                className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ease-brisk ${
                  groupFilter === tab.key
                    ? 'bg-emeraldBrand-600 text-white shadow-sm dark:bg-emerald-600'
                    : 'border border-zinc-200/90 bg-white text-zinc-600 hover:text-ink dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 pt-5">
        {groupedSections.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 p-8 text-center text-sm text-zinc-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
            Aramana uygun ders bulunamadı.
          </div>
        ) : (
          groupedSections.map((section) => {
            const isCollapsed =
              !search.trim() && groupFilter === 'all' && Boolean(collapsed[section.key])

            return (
              <section key={section.key} className="space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    !search.trim() && groupFilter === 'all' && toggleCollapse(section.key)
                  }
                  className="flex w-full items-center justify-between px-0.5 text-left"
                >
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-extrabold tracking-tight text-ink dark:text-white">
                      {section.label}
                    </h2>
                    <span className="rounded-md bg-zinc-200/75 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-slate-800 dark:text-slate-400">
                      {section.courses.length} ders · {section.totalQuestions.toLocaleString('tr-TR')} soru
                    </span>
                  </div>
                  {!search.trim() && groupFilter === 'all' && (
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
                      const isMenuOpen = openMenuId === course.id

                      return (
                        <div
                          key={course.id}
                          className="relative flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors duration-150 ease-brisk hover:border-emeraldBrand-500/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/40"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectCourse(course)}
                            className="group flex flex-1 flex-col justify-between gap-2.5 p-3.5 text-left"
                          >
                            <div className="flex items-start justify-between gap-1.5 pr-6">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emeraldBrand-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                                <BookOpen className="h-4 w-4" />
                              </div>
                              {prog.answered === 0 && (
                                <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-300 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-emeraldBrand-600 dark:text-slate-600" />
                              )}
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
                                  {prog.completedTests}/{prog.testCount} test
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

                          {/* Per-course ⋮ menu (only when course has progress) */}
                          {prog.answered > 0 && (
                            <div
                              className="absolute right-2 top-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                aria-label={`${course.title} seçenekleri`}
                                onClick={() => setOpenMenuId(isMenuOpen ? null : course.id)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </button>

                              {isMenuOpen && (
                                <div className="absolute right-0 top-8 z-30 w-40 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenMenuId(null)
                                      setResetTarget(course)
                                    }}
                                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                                  >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    Bu dersi sıfırla
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            )
          })
        )}
      </main>

      <ConfirmModal
        open={Boolean(resetTarget)}
        title={`${resetTarget?.title || 'Dersi'} sıfırla`}
        description="Bu derste çözdüğün tüm testler ve bu derse ait yanlış kayıtları temizlenecek. Favori soruların korunur."
        confirmLabel="Evet, Sıfırla"
        onClose={() => setResetTarget(null)}
        onConfirm={() => {
          if (resetTarget) onResetCourse(resetTarget.id)
          setResetTarget(null)
        }}
      />
    </div>
  )
}
