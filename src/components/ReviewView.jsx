import React, { useMemo, useState } from 'react'
import { BookOpen, Play, RotateCcw, Star, Trash2 } from 'lucide-react'
import ConfirmModal from './ConfirmModal'

export default function ReviewView({
  appState,
  initialSubTab = 'wrong',
  onStartPoolQuiz,
  onClearWrongPool,
  onClearFavorites,
}) {
  const [subTab, setSubTab] = useState(initialSubTab)
  const [confirmClear, setConfirmClear] = useState(false)

  const wrongItems = useMemo(
    () => Object.values(appState.wrongPool || {}),
    [appState.wrongPool]
  )
  const favItems = useMemo(
    () => Object.values(appState.favorites || {}),
    [appState.favorites]
  )

  const activeItems = subTab === 'wrong' ? wrongItems : favItems

  const groupedByCourse = useMemo(() => {
    const map = {}
    for (const item of activeItems) {
      const key = item.courseId || 'genel'
      if (!map[key]) {
        map[key] = {
          courseId: key,
          courseTitle: item.courseTitle || 'Genel',
          items: [],
        }
      }
      map[key].items.push(item)
    }
    return Object.values(map).sort((a, b) => b.items.length - a.items.length)
  }, [activeItems])

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-paper/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto max-w-2xl space-y-3 px-4 py-3.5">
          <div className="flex items-center justify-between">
            <h1 className="text-base font-bold text-ink dark:text-white">
              Tekrar Havuzu
            </h1>
            {activeItems.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Listeyi Temizle
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 rounded-xl bg-zinc-200/70 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setSubTab('wrong')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors duration-150 ease-brisk ${
                subTab === 'wrong'
                  ? 'bg-white text-rose-700 shadow-sm dark:bg-slate-900 dark:text-rose-400'
                  : 'text-zinc-600 dark:text-slate-400'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Yanlışlarım ({wrongItems.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('favorite')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors duration-150 ease-brisk ${
                subTab === 'favorite'
                  ? 'bg-white text-amber-700 shadow-sm dark:bg-slate-900 dark:text-amber-400'
                  : 'text-zinc-600 dark:text-slate-400'
              }`}
            >
              <Star className="h-3.5 w-3.5" />
              Favorilerim ({favItems.length})
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-5">
        {activeItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-slate-800">
              {subTab === 'wrong' ? (
                <RotateCcw className="h-6 w-6" />
              ) : (
                <Star className="h-6 w-6" />
              )}
            </div>
            <p className="mt-3 text-sm font-bold text-ink dark:text-white">
              {subTab === 'wrong'
                ? 'Yanlış havuzun tertemiz!'
                : 'Henüz favori soru eklemedin'}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-slate-400">
              {subTab === 'wrong'
                ? 'Testlerde yanlış yaptığın sorular otomatik buraya birikir, doğru çözdüğünde listeden düşer.'
                : 'Soru çözerken sağ üstteki yıldız simgesine dokunarak önemli soruları kaydedebilirsin.'}
            </p>
          </div>
        ) : (
          <>
            {/* Primary CTA: Solve All */}
            <button
              type="button"
              onClick={() =>
                onStartPoolQuiz(
                  subTab,
                  subTab === 'wrong' ? 'Yanlışlarım Tekrar Testi' : 'Favori Sorularım',
                  subTab === 'wrong'
                    ? `${activeItems.length} soru · Doğru çözülen havuzdan düşer`
                    : `${activeItems.length} kayıtlı soru`,
                  activeItems
                )
              }
              className={`flex w-full items-center justify-between gap-4 rounded-2xl p-4 text-left text-white shadow-sm transition-transform duration-150 ease-brisk active:scale-[0.99] ${
                subTab === 'wrong'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-white/80">
                  {subTab === 'wrong' ? 'Karma Tekrar' : 'Kayıtlı Sorular'}
                </div>
                <div className="mt-1 text-base font-bold">
                  {subTab === 'wrong'
                    ? `Tüm Yanlışları Çöz (${activeItems.length})`
                    : `Tüm Favorileri Çöz (${activeItems.length})`}
                </div>
                <div className="mt-0.5 text-xs text-white/85">
                  {subTab === 'wrong'
                    ? 'Doğru cevapladığın sorular havuzdan otomatik düşer'
                    : 'Kaydettiğin tüm soruları sırayla gözden geçir'}
                </div>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <Play className="h-5 w-5 fill-current" />
              </div>
            </button>

            {/* Course-by-course breakdown */}
            <section className="space-y-2.5">
              <h2 className="px-0.5 text-sm font-extrabold tracking-tight text-ink dark:text-white">
                Derslere Göre Dağılım
              </h2>
              <div className="space-y-2">
                {groupedByCourse.map((group) => (
                  <button
                    key={group.courseId}
                    type="button"
                    onClick={() =>
                      onStartPoolQuiz(
                        subTab,
                        `${group.courseTitle} · ${subTab === 'wrong' ? 'Yanlışlar' : 'Favoriler'}`,
                        `${group.items.length} soru`,
                        group.items
                      )
                    }
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white p-3.5 text-left transition-colors duration-150 ease-brisk hover:border-emeraldBrand-500/40 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          subTab === 'wrong'
                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                            : 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                        }`}
                      >
                        <BookOpen className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-ink dark:text-white">
                          {group.courseTitle}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-slate-400">
                          {group.items.length} soru tekrar bekliyor
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-zinc-100 px-3 py-1.5 text-xs font-bold text-zinc-700 dark:bg-slate-800 dark:text-slate-200">
                      <Play className="h-3 w-3 fill-current" />
                      Çöz
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <ConfirmModal
        open={confirmClear}
        title={subTab === 'wrong' ? 'Yanlış havuzunu temizle' : 'Favorileri temizle'}
        description={
          subTab === 'wrong'
            ? `Yanlış havuzundaki ${wrongItems.length} soru temizlenecek. Testlerdeki ilerlemen etkilenmez.`
            : `Kaydettiğin ${favItems.length} favori soru listeden kaldırılacak.`
        }
        confirmLabel="Evet, Temizle"
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          if (subTab === 'wrong') onClearWrongPool()
          else onClearFavorites()
          setConfirmClear(false)
        }}
      />
    </div>
  )
}
