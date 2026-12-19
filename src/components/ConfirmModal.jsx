import React, { useEffect, useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'

export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Onayla',
  cancelLabel = 'Vazgeç',
  danger = true,
  requireDoubleConfirm = false,
  doubleConfirmText = 'Bu işlemin geri alınamayacağını onaylıyorum.',
  showKeepFavoritesOption = false,
  onConfirm,
  onClose,
}) {
  const [checked, setChecked] = useState(false)
  const [keepFavorites, setKeepFavorites] = useState(true)

  useEffect(() => {
    if (open) {
      setChecked(false)
      setKeepFavorites(true)
    }
  }, [open])

  if (!open) return null

  const canConfirm = !requireDoubleConfirm || checked

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-[1px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-sm rounded-t-3xl bg-white p-5 shadow-2xl dark:border dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {danger && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
            )}
            <h3 className="text-base font-bold leading-snug text-ink dark:text-white">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-slate-300">
          {description}
        </p>

        {showKeepFavoritesOption && (
          <label className="mt-3.5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-medium text-zinc-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200">
            <input
              type="checkbox"
              checked={keepFavorites}
              onChange={(e) => setKeepFavorites(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 accent-emeraldBrand-600"
            />
            Favori sorularımı koru
          </label>
        )}

        {requireDoubleConfirm && (
          <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-rose-200/80 bg-rose-50/70 px-3 py-2.5 text-xs font-semibold text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-rose-300 accent-rose-600"
            />
            <span>{doubleConfirmText}</span>
          </label>
        )}

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-zinc-200 bg-white py-2.5 text-sm font-semibold text-zinc-700 transition-colors duration-150 ease-brisk hover:bg-zinc-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() => onConfirm({ keepFavorites })}
            className={`flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-colors duration-150 ease-brisk disabled:opacity-40 ${
              danger
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-emeraldBrand-600 hover:bg-emeraldBrand-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
