import React, { useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  CircleDashed,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import { computeSessionStats } from '../utils/storage'
import ConfirmModal from './ConfirmModal'

export default function ResultView({
  title,
  subtitle,
  questions,
  answers,
  onBack,
  onRetryAll,
  onRetryWrongs,
}) {
  const [filter, setFilter] = useState('all')
  const [confirmRetry, setConfirmRetry] = useState(false)
  const stats = computeSessionStats(questions, answers)
  const wrongQuestions = questions.filter(
    (q) => answers[q.id] && answers[q.id] !== q.correct
  )

  const displayed = questions.filter((q) => {
    const pick = answers[q.id]
    if (filter === 'wrong') return pick && pick !== q.correct
    if (filter === 'blank') return !pick
    return true
  })

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-paper/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3.5">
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
              {title} — Sonuç
            </h1>
            <p className="text-xs text-zinc-500 dark:text-slate-400">{subtitle}</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 pt-5">
        {/* Summary Card */}
        <section className="rounded-3xl bg-emeraldBrand-600 p-5 text-white shadow-sm">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Test Özeti
              </div>
              <div className="mt-1 text-3xl font-extrabold">{stats.net} Net</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold">%{stats.accuracy}</div>
              <div className="text-xs text-emerald-100">Başarı Oranı</div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/10 p-3 text-center">
            <div>
              <div className="text-lg font-bold">{stats.correct}</div>
              <div className="text-[11px] text-emerald-100">Doğru</div>
            </div>
            <div>
              <div className="text-lg font-bold">{stats.wrong}</div>
              <div className="text-[11px] text-emerald-100">Yanlış</div>
            </div>
            <div>
              <div className="text-lg font-bold">{stats.blank}</div>
              <div className="text-[11px] text-emerald-100">Boş</div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            {wrongQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => onRetryWrongs(wrongQuestions)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-emeraldBrand-700 hover:bg-emerald-50"
              >
                <RotateCcw className="h-4 w-4" />
                Yanlışları Tekrar Et ({wrongQuestions.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirmRetry(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25"
            >
              Testi Sıfırla ve Baştan Çöz
            </button>
          </div>
        </section>

        {/* Review Filter */}
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-ink dark:text-white">
            Soru İnceleme
          </h2>
          <div className="flex rounded-xl bg-zinc-200/70 p-1 text-xs font-semibold dark:bg-slate-800">
            {[
              { key: 'all', label: `Tümü (${questions.length})` },
              { key: 'wrong', label: `Yanlış (${stats.wrong})` },
              { key: 'blank', label: `Boş (${stats.blank})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-lg px-2.5 py-1 transition-colors duration-150 ease-brisk ${
                  filter === tab.key
                    ? 'bg-white text-ink shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-zinc-600 dark:text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Review List */}
        <div className="space-y-3">
          {displayed.map((q) => {
            const pick = answers[q.id]
            const isCorrect = pick === q.correct
            const isBlank = !pick
            return (
              <article
                key={q.id}
                className="rounded-2xl border border-zinc-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-zinc-600 dark:text-slate-300">
                    {q.topic} {q.year ? `· ${q.year}` : ''}
                  </span>
                  {isBlank ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-zinc-500">
                      <CircleDashed className="h-3.5 w-3.5" /> Boş (Doğru: {q.correct})
                    </span>
                  ) : isCorrect ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Doğru ({pick})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                      <XCircle className="h-3.5 w-3.5" /> Senin: {pick} · Doğru: {q.correct}
                    </span>
                  )}
                </div>

                <p className="whitespace-pre-line text-justify hyphens-auto font-serif text-sm leading-relaxed text-ink dark:text-slate-100">
                  {q.stem}
                </p>

                <div className="mt-2.5 rounded-xl bg-emerald-50/70 px-3 py-2 text-xs font-medium text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                  <strong>{q.correct})</strong> {q.options[q.correct]}
                </div>

                {q.analysis && (
                  <details className="mt-2.5 rounded-xl border border-amber-200/70 bg-amber-50/50 px-3 py-2 text-xs dark:border-amber-900/40 dark:bg-amber-950/20">
                    <summary className="cursor-pointer font-semibold text-amber-900 dark:text-amber-300">
                      Çözüm ve Konu Analizini Gör
                    </summary>
                    <p className="mt-2 whitespace-pre-line text-justify hyphens-auto leading-relaxed text-zinc-700 dark:text-slate-300">
                      {q.analysis}
                    </p>
                  </details>
                )}
              </article>
            )
          })}
        </div>
      </main>

      <ConfirmModal
        open={confirmRetry}
        title="Testi baştan çöz"
        description="Bu testteki mevcut cevapların sıfırlanacak ve 1. sorudan yeniden başlayacaksın. Devam etmek istiyor musun?"
        confirmLabel="Sıfırla ve Başla"
        danger={false}
        onClose={() => setConfirmRetry(false)}
        onConfirm={() => {
          setConfirmRetry(false)
          onRetryAll()
        }}
      />
    </div>
  )
}
