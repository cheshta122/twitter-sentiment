/**
 * components/TrendingPanel.jsx
 * Displays top keywords and hashtags side-by-side with ranked frequency indicators.
 * Strictly emoji-free.
 */

import { TrendingUp, Hash } from 'lucide-react'
import clsx from 'clsx'

function TagList({ items, labelKey, countKey, barColor }) {
  if (!items || items.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-xs text-slate-400">No frequency signals identified in this batch.</p>
      </div>
    )
  }

  const max = items[0]?.[countKey] || 1

  return (
    <ul className="space-y-3">
      {items.slice(0, 8).map((item, i) => (
        <li key={i} className="flex items-center gap-2.5 group">
          {/* Rank Badge */}
          <span
            className={clsx(
              'text-[10px] font-mono w-5 h-5 rounded-md flex items-center justify-center shrink-0 font-bold',
              i === 0
                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                : i === 1
                ? 'bg-slate-200 dark:bg-obsidian-800 text-slate-700 dark:text-slate-300'
                : i === 2
                ? 'bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300'
                : 'text-slate-400 dark:text-slate-500'
            )}
          >
            {i + 1}
          </span>

          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200 truncate group-hover:text-brand-600 dark:group-hover:text-cyan-400 transition-colors">
                {item[labelKey]}
              </span>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 ml-2 shrink-0 font-medium">
                {item[countKey]} {item[countKey] === 1 ? 'hit' : 'hits'}
              </span>
            </div>
            <div className="h-1.5 bg-slate-100 dark:bg-obsidian-800 rounded-full overflow-hidden">
              <div
                className={clsx('h-full rounded-full transition-all duration-500 ease-out', barColor)}
                style={{ width: `${(item[countKey] / max) * 100}%` }}
              />
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function TrendingPanel({ keywords, hashtags }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up text-left">
      {/* Keywords */}
      <div className="card border">
        <div className="flex items-center gap-2 mb-3.5 border-b border-slate-100 dark:border-obsidian-800 pb-2.5">
          <div className="w-6 h-6 rounded-md bg-blue-50 dark:bg-obsidian-800 text-brand-600 dark:text-cyan-400 flex items-center justify-center">
            <TrendingUp size={13} />
          </div>
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Top Keywords &amp; Tokens
          </h3>
        </div>
        <TagList
          items={keywords}
          labelKey="word"
          countKey="count"
          barColor="bg-brand-500"
        />
      </div>

      {/* Hashtags */}
      <div className="card border">
        <div className="flex items-center gap-2 mb-3.5 border-b border-slate-100 dark:border-obsidian-800 pb-2.5">
          <div className="w-6 h-6 rounded-md bg-purple-50 dark:bg-obsidian-800 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Hash size={13} />
          </div>
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Top Hashtags
          </h3>
        </div>
        <TagList
          items={hashtags}
          labelKey="tag"
          countKey="count"
          barColor="bg-purple-500"
        />
      </div>
    </div>
  )
}
