/**
 * components/TweetList.jsx
 * Grid display of analyzed tweets with category filtering (All, Positive, Negative, Neutral, Sarcastic).
 * Houses 3D Flip Flash Cards.
 * Strictly emoji-free.
 */

import { useState } from 'react'
import TweetCard from './TweetCard'
import { Filter, Layers } from 'lucide-react'
import clsx from 'clsx'

const FILTERS = [
  { id: 'all', label: 'All Posts' },
  { id: 'positive', label: 'Positive' },
  { id: 'neutral', label: 'Neutral' },
  { id: 'negative', label: 'Negative' },
  { id: 'sarcastic', label: 'Sarcastic' },
]

export default function TweetList({ tweets }) {
  const [filter, setFilter] = useState('all')

  if (!tweets || tweets.length === 0) return null

  const visible = tweets.filter((t) => {
    if (filter === 'all') return true
    if (filter === 'sarcastic') {
      return (
        (typeof t.sarcasm === 'object' && t.sarcasm?.is_sarcastic) ||
        (typeof t.sarcasm === 'object' && t.sarcasm?.label === 'Likely Sarcastic')
      )
    }
    return t.sentiment === filter
  })

  return (
    <div className="space-y-4 animate-slide-up text-left">
      {/* Category filter tabs */}
      <div className="flex items-center justify-between flex-wrap gap-2.5">
        <div className="flex bg-slate-100/90 dark:bg-obsidian-900/90 p-1 rounded-xl border border-slate-200/80 dark:border-obsidian-800 backdrop-blur-md">
          {FILTERS.map((f) => {
            const isSelected = filter === f.id
            const count =
              f.id === 'all'
                ? tweets.length
                : f.id === 'sarcastic'
                ? tweets.filter(
                    (t) =>
                      t.sarcasm?.is_sarcastic || t.sarcasm?.label === 'Likely Sarcastic'
                  ).length
                : tweets.filter((t) => t.sentiment === f.id).length

            return (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 select-none',
                  isSelected
                    ? 'bg-white dark:bg-obsidian-800 text-slate-950 dark:text-white shadow-sm border border-slate-200/50 dark:border-obsidian-700'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                )}
              >
                <span>{f.label}</span>
                <span
                  className={clsx(
                    'text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold',
                    isSelected
                      ? 'bg-slate-100 dark:bg-obsidian-700 text-slate-900 dark:text-slate-200'
                      : 'text-slate-400 dark:text-slate-500'
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <Layers size={13} />
          <span>
            Displaying <strong className="text-slate-700 dark:text-slate-300">{visible.length}</strong> of {tweets.length} posts
          </span>
        </div>
      </div>

      {/* 3D Flip Tweet Cards Grid */}
      {visible.length === 0 ? (
        <div className="card text-center py-14 text-slate-400 text-xs border">
          No posts matching the selected category filter (<span className="font-semibold">{filter}</span>).
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visible.map((t, i) => (
            <TweetCard key={t.tweet_id ? `${t.tweet_id}_${i}` : i} tweet={t} />
          ))}
        </div>
      )}
    </div>
  )
}
