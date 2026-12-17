import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpenText,
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  LayoutGrid,
  Star,
  Type,
  X,
  ZoomIn,
} from 'lucide-react'

const FONT_CLASSES = {
  sm: { stem: 'text-[15px] leading-relaxed', opt: 'text-sm' },
  md: { stem: 'text-[17px] leading-relaxed', opt: 'text-[15px]' },
  lg: { stem: 'text-[19px] leading-relaxed', opt: 'text-base' },
}

export default function QuizView({
  title,
  subtitle,
  questions,
  answers,
  currentIndex,
  mode,
  favorites,
  fontSize,
  onSelectAnswer,
  onChangeIndex,
  onChangeMode,
  onToggleFavorite,
  onCycleFontSize,
  onFinish,
  onBack,
}) {
  const [showMap, setShowMap] = useState(false)
  const [showAnalysis, setShowAnalysis] = useState(true)
  const [zoomedImage, setZoomedImage] = useState(null)
  const [showFinishConfirm, setShowFinishConfirm] = useState(false)
  const touchStartRef = useRef(null)

  const q = questions[currentIndex]

  useEffect(() => {
    setZoomedImage(null)
  }, [currentIndex])

  if (!q) return null

  const picked = answers[q.id]
  const isStudyRevealed = mode === 'study' && Boolean(picked)
  const isFav = Boolean(favorites[q.id])
  const fClass = FONT_CLASSES[fontSize] || FONT_CLASSES.md
  const optionEntries = Object.entries(q.options || {})
  const answeredCount = questions.filter((item) => answers[item.id]).length
  const unansweredCount = questions.length - answeredCount

  const requestFinish = () => {
    if (unansweredCount > 0) {
      setShowFinishConfirm(true)
    } else {
      onFinish()
    }
  }

  const handleTouchStart = (e) => {
    if (zoomedImage || showMap || showFinishConfirm) return
    const t = e.touches?.[0]
    if (!t) return
    touchStartRef.current = { x: t.clientX, y: t.clientY }
  }

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return
    const t = e.changedTouches?.[0]
    if (!t) return
    const dx = t.clientX - touchStartRef.current.x
    const dy = t.clientY - touchStartRef.current.y
    touchStartRef.current = null
    if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0 && currentIndex < questions.length - 1) {
        onChangeIndex(currentIndex + 1)
      } else if (dx > 0 && currentIndex > 0) {
        onChangeIndex(currentIndex - 1)
      }
    }
  }

  return (
    <div
      className="flex min-h-screen flex-col pb-24"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-paper/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-ink dark:text-white">
                {title}
              </div>
              <div className="truncate text-xs text-zinc-500 dark:text-slate-400">
                {subtitle} · {currentIndex + 1} / {questions.length}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeMode(mode === 'study' ? 'exam' : 'study')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 ease-brisk ${
                mode === 'study'
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
              }`}
              title="Çalışma modu anında doğru/yanlış ve analiz gösterir; Deneme modu test sonunda gösterir."
            >
              {mode === 'study' ? 'Çalışma' : 'Deneme'}
            </button>

            <button
              type="button"
              onClick={onCycleFontSize}
              title="Yazı Boyutu"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <Type className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(q)}
              title={isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors duration-150 ease-brisk ${
                isFav
                  ? 'border-amber-300 bg-amber-50 text-amber-500 dark:border-amber-800 dark:bg-amber-950/60'
                  : 'border-zinc-200 bg-white text-zinc-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'
              }`}
            >
              <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Progress hairline */}
        <div className="h-1 w-full bg-zinc-200/70 dark:bg-slate-800">
          <div
            className="h-full bg-emeraldBrand-600 transition-[width] duration-200 ease-brisk dark:bg-emerald-500"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </header>

      {/* Main Question Area */}
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-4 pt-5" lang="tr">
        {/* Topic & Year pill */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg bg-zinc-200/80 px-2.5 py-1 font-semibold text-zinc-700 dark:bg-slate-800 dark:text-slate-300">
            Soru {currentIndex + 1}
          </span>
          {q.topic && (
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              {q.topic}
            </span>
          )}
          {q.year && (
            <span className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 font-medium text-zinc-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              {q.year}
            </span>
          )}
        </div>

        {/* Question Stem & Optional Map/Graph Image */}
        <article className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-slate-800 dark:bg-slate-900">
          {q.image && (
            <div className="mb-4">
              <button
                type="button"
                onClick={() => setZoomedImage(q.image)}
                className="group relative flex w-full flex-col items-center overflow-hidden rounded-xl border border-zinc-200 bg-white p-2.5 transition-colors hover:border-emeraldBrand-600/60 dark:border-slate-700"
                title="Görseli büyüt"
              >
                <img
                  src={q.image}
                  alt={`Soru ${currentIndex + 1} görseli`}
                  loading="lazy"
                  className="max-h-72 w-auto max-w-full object-contain"
                />
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 group-hover:bg-emerald-50 group-hover:text-emerald-800">
                  <ZoomIn className="h-3 w-3" />
                  Büyütmek için dokun
                </span>
              </button>
            </div>
          )}
          <div
            className={`whitespace-pre-line text-justify hyphens-auto font-serif text-ink dark:text-slate-100 ${fClass.stem}`}
          >
            {q.stem}
          </div>
        </article>

        {/* Options */}
        <div className="space-y-2.5">
          {optionEntries.map(([letter, text]) => {
            const isSelected = picked === letter
            const isCorrectOpt = q.correct === letter

            let cardStyle =
              'border-zinc-200/90 bg-white text-ink hover:border-zinc-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-700'
            let badgeStyle =
              'bg-zinc-100 text-zinc-700 dark:bg-slate-800 dark:text-slate-300'

            if (isStudyRevealed) {
              if (isCorrectOpt) {
                cardStyle =
                  'border-emerald-500 bg-emerald-50/90 text-emerald-950 dark:border-emerald-500/80 dark:bg-emerald-950/50 dark:text-emerald-100'
                badgeStyle = 'bg-emerald-600 text-white'
              } else if (isSelected && !isCorrectOpt) {
                cardStyle =
                  'border-rose-500 bg-rose-50/90 text-rose-950 dark:border-rose-500/80 dark:bg-rose-950/50 dark:text-rose-100'
                badgeStyle = 'bg-rose-600 text-white'
              } else {
                cardStyle =
                  'border-zinc-200/60 bg-white/60 text-zinc-500 dark:border-slate-800/60 dark:bg-slate-900/50 dark:text-slate-400'
              }
            } else if (isSelected) {
              cardStyle =
                'border-emeraldBrand-600 bg-emerald-50/70 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100'
              badgeStyle = 'bg-emeraldBrand-600 text-white dark:bg-emerald-500'
            }

            return (
              <button
                key={letter}
                type="button"
                onClick={() => onSelectAnswer(q, letter)}
                className={`flex min-h-[54px] w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors duration-150 ease-brisk active:scale-[0.995] ${cardStyle}`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${badgeStyle}`}
                >
                  {isStudyRevealed && isCorrectOpt ? (
                    <Check className="h-4 w-4" />
                  ) : isStudyRevealed && isSelected && !isCorrectOpt ? (
                    <X className="h-4 w-4" />
                  ) : (
                    letter
                  )}
                </span>
                <span className={`flex-1 text-justify hyphens-auto leading-snug ${fClass.opt}`}>
                  {text}
                </span>
              </button>
            )
          })}
        </div>

        {/* Analysis Box (Study Mode after answering) */}
        {isStudyRevealed && q.analysis && (
          <section className="rounded-2xl border border-amber-200/90 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
            <button
              type="button"
              onClick={() => setShowAnalysis((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <BookOpenText className="h-4 w-4" />
                Çözüm ve Konu Analizi (Doğru: {q.correct})
              </span>
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                {showAnalysis ? 'Gizle' : 'Göster'}
              </span>
            </button>
            {showAnalysis && (
              <div className="mt-3 whitespace-pre-line text-justify hyphens-auto text-sm leading-relaxed text-zinc-800 dark:text-slate-200">
                {q.analysis}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Fixed Bottom Navigation */}
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200/90 bg-paper/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => onChangeIndex(currentIndex - 1)}
            className="flex h-11 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm font-semibold text-zinc-700 transition-colors duration-150 ease-brisk hover:bg-zinc-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ChevronLeft className="h-4 w-4" />
            Önceki
          </button>

          <button
            type="button"
            onClick={() => setShowMap(true)}
            className="flex h-11 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm font-semibold text-zinc-700 transition-colors duration-150 ease-brisk hover:bg-zinc-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <LayoutGrid className="h-4 w-4" />
            <span>
              {answeredCount}/{questions.length}
            </span>
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => onChangeIndex(currentIndex + 1)}
              className="flex h-11 items-center gap-1.5 rounded-xl bg-emeraldBrand-600 px-4 text-sm font-semibold text-white transition-colors duration-150 ease-brisk hover:bg-emeraldBrand-700"
            >
              Sonraki
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={requestFinish}
              className="flex h-11 items-center gap-1.5 rounded-xl bg-emeraldBrand-600 px-4 text-sm font-semibold text-white transition-colors duration-150 ease-brisk hover:bg-emeraldBrand-700"
            >
              <Flag className="h-4 w-4" />
              Testi Bitir
            </button>
          )}
        </div>
      </footer>

      {/* Unanswered Questions Confirm Modal */}
      {showFinishConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowFinishConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-ink dark:text-white">
              Testi bitirmek istiyor musun?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-slate-300">
              Bu testte henüz cevaplanmamış <strong>{unansweredCount} soru</strong> bulunuyor.
              Yine de bitirip sonucu görmek istiyor musun?
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowFinishConfirm(false)}
                className="flex-1 rounded-xl border border-zinc-200 bg-white py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Çözmeye Devam Et
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowFinishConfirm(false)
                  onFinish()
                }}
                className="flex-1 rounded-xl bg-emeraldBrand-600 py-2.5 text-sm font-semibold text-white hover:bg-emeraldBrand-700"
              >
                Evet, Bitir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Lightbox Modal */}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setZoomedImage(null)}
        >
          <button
            type="button"
            onClick={() => setZoomedImage(null)}
            aria-label="Görseli kapat"
            className="fixed right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-zinc-900 shadow-lg hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="max-h-[88vh] max-w-[94vw] overflow-auto rounded-2xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={zoomedImage}
              alt={`Soru ${currentIndex + 1} büyütülmüş görsel`}
              className="mx-auto max-h-[82vh] w-auto max-w-full object-contain"
            />
          </div>
        </div>
      )}

      {/* Question Map Drawer */}
      {showMap && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
          onClick={() => setShowMap(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl dark:bg-slate-900 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-ink dark:text-white">
                Soru Haritası
              </h3>
              <button
                type="button"
                onClick={() => setShowMap(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-slate-800 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((item, idx) => {
                const ans = answers[item.id]
                const isCurrent = idx === currentIndex
                let cls =
                  'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                if (ans) {
                  if (mode === 'study') {
                    cls =
                      ans === item.correct
                        ? 'border-emerald-500 bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                        : 'border-rose-500 bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200'
                  } else {
                    cls =
                      'border-emeraldBrand-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                  }
                }
                if (isCurrent) {
                  cls += ' ring-2 ring-emeraldBrand-600 ring-offset-1 dark:ring-emerald-400 dark:ring-offset-slate-900'
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChangeIndex(idx)
                      setShowMap(false)
                    }}
                    className={`flex h-11 items-center justify-center rounded-xl border text-sm font-bold ${cls}`}
                  >
                    {idx + 1}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowMap(false)
                requestFinish()
              }}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emeraldBrand-600 py-3 text-sm font-semibold text-white hover:bg-emeraldBrand-700"
            >
              <Flag className="h-4 w-4" />
              Testi Bitir ve Sonucu Gör
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
