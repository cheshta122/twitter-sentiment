/**
 * components/SentimentTicker.jsx
 * Moving live sentiment stream marquee ribbon.
 * Renders an animated continuous conveyor of real-time tweet telemetry and polarity signals.
 * Pauses smoothly on hover.
 * Strictly emoji-free.
 */

import { TrendingUp, TrendingDown, Minus, Sparkles, Activity } from 'lucide-react'
import clsx from 'clsx'

const SAMPLE_PULSES = [
  { sentiment: 'positive', score: '+0.88', tag: 'POSITIVE', handle: '@technologist', text: 'Stunning inference performance on modern NLP architecture' },
  { sentiment: 'sarcasm', score: '-0.71', tag: 'SARCASM FLAGGED', handle: '@mondaygrind', text: 'Another endless sync call, absolutely thrilled' },
  { sentiment: 'neutral', score: '0.00', tag: 'OBJECTIVE', handle: '@datapulse', text: 'Federal Open Market Committee releases monetary policy notes' },
  { sentiment: 'positive', score: '+0.92', tag: 'POSITIVE', handle: '@cloudarchitect', text: 'Deployment completed in under 4 seconds with zero downtime' },
  { sentiment: 'negative', score: '-0.81', tag: 'NEGATIVE', handle: '@consumertech', text: 'App crashing on launch after recent release, very frustrating' },
  { sentiment: 'sarcasm', score: '-0.65', tag: 'SARCASM FLAGGED', handle: '@devhumor', text: 'Nothing like a Friday 6 PM production release to start the weekend' },
  { sentiment: 'positive', score: '+0.76', tag: 'POSITIVE', handle: '@deeplearning', text: 'Groundbreaking accuracy jump using calibrated n-gram sublinear features' },
]

export default function SentimentTicker({ liveTweets }) {
  // Use real tweets if available, otherwise use curated sample pulses
  const items = liveTweets && liveTweets.length >= 4
    ? liveTweets.slice(0, 10).map((t) => ({
        sentiment: t.sentiment,
        score: t.score >= 0 ? `+${t.score.toFixed(2)}` : t.score.toFixed(2),
        tag: t.sarcasm?.is_sarcastic ? 'SARCASM' : t.sentiment.toUpperCase(),
        handle: `@${t.username}`,
        text: t.text,
      }))
    : SAMPLE_PULSES

  // Double the array for seamless infinite marquee loop
  const displayItems = [...items, ...items]

  return (
    <div className="w-full overflow-hidden border-y border-slate-200/60 dark:border-obsidian-800 bg-white/40 dark:bg-obsidian-900/40 backdrop-blur-md py-2 select-none group">
      <div className="flex items-center gap-3">
        {/* Fixed Left Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 shrink-0 z-10 border-r border-slate-200 dark:border-obsidian-800 bg-slate-50/80 dark:bg-obsidian-900/80 text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-bold">
          <Activity size={12} className="text-brand-500 animate-pulse" />
          <span>Live Pulse</span>
        </div>

        {/* Scrolling Conveyor */}
        <div className="flex gap-4 animate-ticker group-hover:[animation-play-state:paused] whitespace-nowrap">
          {displayItems.map((item, idx) => {
            const isPos = item.sentiment === 'positive'
            const isNeg = item.sentiment === 'negative'
            const isSarcasm = item.tag.includes('SARCASM')

            return (
              <div
                key={idx}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/80 dark:bg-obsidian-850/80 border border-slate-200/60 dark:border-obsidian-750 text-xs shadow-sm shrink-0 font-sans"
              >
                {/* Polarity Tag */}
                <span
                  className={clsx(
                    'inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase',
                    isSarcasm
                      ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                      : isPos
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : isNeg
                      ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                      : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                  )}
                >
                  {isSarcasm ? <Sparkles size={8} /> : isPos ? <TrendingUp size={8} /> : isNeg ? <TrendingDown size={8} /> : <Minus size={8} />}
                  <span>{item.score}</span>
                </span>

                <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                  {item.handle}:
                </span>

                <span className="text-slate-700 dark:text-slate-300 text-xs max-w-[280px] truncate">
                  "{item.text}"
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
