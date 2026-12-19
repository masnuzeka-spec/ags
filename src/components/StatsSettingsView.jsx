import React, { useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ChevronRight,
  Download,
  Moon,
  RotateCcw,
  Sun,
  Type,
  Upload,
} from 'lucide-react'
import {
  computeCourseProgress,
  computeOverallProgress,
  exportStateAsJson,
} from '../utils/storage'
import ConfirmModal from './ConfirmModal'

export default function StatsSettingsView({
  manifest,
  appState,
  onSelectCourse,
  onToggleDark,
  onSetFontSize,
  onImportState,
  onResetAll,
}) {
  const [importMsg, setImportMsg] = useState(null)
  const [showResetAllModal, setShowResetAllModal] = useState(false)
  const fileInputRef = useRef(null)

  const courses = manifest?.courses || []
  const perTest = manifest?.questionsPerTest || 20

  const overall = useMemo(
    () => computeOverallProgress(courses, appState.sessions, perTest),
    [courses, appState.sessions, perTest]
  )

  const startedCourseRows = useMemo(() => {
    return courses
      .map((c) => ({
        course: c,
        prog: computeCourseProgress(c.id, c.questionCount, appState.sessions, perTest),
      }))
      .filter((x) => x.prog.answered > 0)
      .sort((a, b) => b.prog.percent - a.prog.percent)
  }, [courses, appState.sessions, perTest])

  const wrongCount = Object.keys(appState.wrongPool || {}).length
  const favCount = Object.keys(appState.favorites || {}).length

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
        setImportMsg({ ok: true, text: 'İlerleme yedeği başarıyla yüklendi.' })
        setTimeout(() => setImportMsg(null), 3500)
      } catch {
        setImportMsg({ ok: false, text: 'Geçersiz yedek dosyası.' })
        setTimeout(() => setImportMsg(null), 3500)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-paper/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3.5">
          <h1 className="text-base font-bold text-ink dark:text-white">
            İstatistik & Ayarlar
          </h1>
          <span className="text-xs font-semibold text-emeraldBrand-600 dark:text-emerald-400">
            Genel %{overall.percent}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 pt-5">
        {importMsg && (
          <div
            className={`rounded-xl border px-4 py-2.5 text-sm font-medium ${
              importMsg.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/60 dark:text-emerald-200'
                : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/60 dark:text-rose-200'
            }`}
          >
            {importMsg.text}
          </div>
        )}

        {/* Overall Progress Hero Card */}
        <section className="rounded-3xl bg-emeraldBrand-600 p-5 text-white shadow-sm">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Genel İlerleme
              </div>
              <div className="mt-1 text-3xl font-extrabold">%{overall.percent}</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold">
                {overall.totalAnswered.toLocaleString('tr-TR')} /{' '}
                {overall.totalQuestions.toLocaleString('tr-TR')}
              </div>
              <div className="text-xs text-emerald-100">Çözülen Soru</div>
            </div>
          </div>

          <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-white transition-[width] duration-200 ease-brisk"
              style={{ width: `${overall.percent}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/10 p-3 text-center">
            <div>
              <div className="text-base font-bold">
                {overall.completedTests}/{overall.totalTests}
              </div>
              <div className="text-[11px] text-emerald-100">Biten Test</div>
            </div>
            <div>
              <div className="text-base font-bold">{wrongCount}</div>
              <div className="text-[11px] text-emerald-100">Yanlış Havuzu</div>
            </div>
            <div>
              <div className="text-base font-bold">{favCount}</div>
              <div className="text-[11px] text-emerald-100">Favori</div>
            </div>
          </div>
        </section>

        {/* Course Progress Breakdown */}
        {startedCourseRows.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="px-0.5 text-sm font-extrabold tracking-tight text-ink dark:text-white">
              Başlanan Dersler ({startedCourseRows.length}/{courses.length})
            </h2>
            <div className="divide-y divide-zinc-100 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {startedCourseRows.map(({ course, prog }) => (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => onSelectCourse(course)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-slate-800/60"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-ink dark:text-white">
                        {course.title}
                      </span>
                      <span className="shrink-0 text-xs font-bold text-emeraldBrand-600 dark:text-emerald-400">
                        %{prog.percent}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emeraldBrand-600 dark:bg-emerald-500"
                        style={{ width: `${prog.percent}%` }}
                      />
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-zinc-300 dark:text-slate-600" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Preferences */}
        <section className="space-y-2.5">
          <h2 className="px-0.5 text-sm font-extrabold tracking-tight text-ink dark:text-white">
            Görünüm ve Tercihler
          </h2>
          <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200/90 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 dark:bg-slate-800 dark:text-slate-300">
                  {appState.settings.darkMode ? (
                    <Sun className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-bold text-ink dark:text-white">
                    Gece Modu
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-slate-400">
                    Karanlık ortamlarda göz yormayan tema
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={appState.settings.darkMode}
                onClick={onToggleDark}
                className={`relative h-6 w-11 rounded-full transition-colors duration-150 ${
                  appState.settings.darkMode
                    ? 'bg-emeraldBrand-600 dark:bg-emerald-500'
                    : 'bg-zinc-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform duration-150 ${
                    appState.settings.darkMode ? 'translate-x-[22px]' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 dark:bg-slate-800 dark:text-slate-300">
                  <Type className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-ink dark:text-white">
                    Soru Yazı Boyutu
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-slate-400">
                    Okuma rahatlığına göre ayarla
                  </div>
                </div>
              </div>
              <div className="flex rounded-xl bg-zinc-100 p-1 text-xs font-bold dark:bg-slate-800">
                {[
                  { key: 'sm', label: 'Küçük' },
                  { key: 'md', label: 'Orta' },
                  { key: 'lg', label: 'Büyük' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onSetFontSize(opt.key)}
                    className={`rounded-lg px-2.5 py-1 transition-colors ${
                      (appState.settings.fontSize || 'md') === opt.key
                        ? 'bg-white text-emeraldBrand-600 shadow-sm dark:bg-slate-900 dark:text-emerald-400'
                        : 'text-zinc-500 dark:text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Backup & Restore */}
        <section className="space-y-2.5">
          <h2 className="px-0.5 text-sm font-extrabold tracking-tight text-ink dark:text-white">
            Yedekleme
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => exportStateAsJson(appState)}
              className="flex items-center justify-center gap-2 rounded-2xl border border-zinc-200/90 bg-white px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-zinc-50 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4 text-emeraldBrand-600 dark:text-emerald-400" />
              Yedeği İndir
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-2xl border border-zinc-200/90 bg-white px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-zinc-50 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
            >
              <Upload className="h-4 w-4 text-emeraldBrand-600 dark:text-emerald-400" />
              Yedekten Yükle
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleFileImport}
              className="hidden"
            />
          </div>
        </section>

        {/* Danger Zone: Full Progress Reset */}
        <section className="rounded-2xl border border-rose-200/90 bg-rose-50/60 p-4 dark:border-rose-900/50 dark:bg-rose-950/25">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-rose-950 dark:text-rose-100">
                Tüm İlerlemeyi Sıfırla
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-rose-800/80 dark:text-rose-200/80">
                Çözdüğün tüm test kayıtlarını ve yanlış havuzunu kalıcı olarak temizler. Başlamadan önce yedek almanı öneririz.
              </p>
              <button
                type="button"
                disabled={overall.totalAnswered === 0 && wrongCount === 0 && favCount === 0}
                onClick={() => setShowResetAllModal(true)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-700 disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Tüm İlerlemeyi Sıfırla
              </button>
            </div>
          </div>
        </section>
      </main>

      <ConfirmModal
        open={showResetAllModal}
        title="Tüm ilerlemen silinecek"
        description={`Şu ana kadar çözdüğün ${overall.totalAnswered} soru, tamamlanan testler ve yanlış havuzun sıfırlanacak. Emin misin?`}
        confirmLabel="Kalıcı Olarak Sıfırla"
        requireDoubleConfirm={true}
        doubleConfirmText="Tüm ilerlememin silineceğini biliyorum ve onaylıyorum."
        showKeepFavoritesOption={favCount > 0}
        onClose={() => setShowResetAllModal(false)}
        onConfirm={({ keepFavorites }) => {
          onResetAll({ keepFavorites })
          setShowResetAllModal(false)
        }}
      />
    </div>
  )
}
