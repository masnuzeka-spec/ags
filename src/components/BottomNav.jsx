import React from 'react'
import { BarChart3, Home, LayoutGrid, RotateCcw } from 'lucide-react'

const TABS = [
  { key: 'home', label: 'Ana Sayfa', icon: Home },
  { key: 'categories', label: 'Kategoriler', icon: LayoutGrid },
  { key: 'review', label: 'Tekrar', icon: RotateCcw },
  { key: 'stats', label: 'İstatistik', icon: BarChart3 },
]

export default function BottomNav({ activeTab, onSelectTab, wrongCount = 0 }) {
  return (
    <nav
      aria-label="Ana gezinme"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200/90 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-4 px-2 py-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          const showBadge = tab.key === 'review' && wrongCount > 0

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectTab(tab.key)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-colors duration-150 ease-brisk ${
                isActive
                  ? 'text-emeraldBrand-600 dark:text-emerald-400'
                  : 'text-zinc-500 hover:text-ink dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span
                className={`relative flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-150 ease-brisk ${
                  isActive
                    ? 'bg-emerald-100/90 dark:bg-emerald-950/80'
                    : 'bg-transparent'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.3 : 1.9} />
                {showBadge && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white">
                    {wrongCount > 99 ? '99+' : wrongCount}
                  </span>
                )}
              </span>
              <span className={`text-[11px] leading-tight ${isActive ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
