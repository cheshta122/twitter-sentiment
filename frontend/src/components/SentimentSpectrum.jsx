/**
 * components/SentimentSpectrum.jsx
 * Continuous Sentiment Spectrum Gauge.
 * Visualizes mean polarity along a calibrated gradient track (-1.0 to +1.0)
 * with an animated position indicator and consensus interpretation.
 * Strictly emoji-free.
 */

import { Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import clsx from 'clsx'

export default function SentimentSpectrum({ avgScore, avgConfidence, totalCount }) {
  if (avgScore === undefined || avgScore === null || totalCount === 0) return null

  // Clamp avgScore to [-1.0, +1.0] and map to percentage [0%, 100%]
  const clampedScore = Math.max(-1.0, Math.min(1.0, avgScore))
  const positionPct = Math.round(((clampedScore + 1.0) / 2.0) * 100)

  // Determine consensus category
  let consensus = {
    label: 'Neutral / Balanced',
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800',
    icon: Minus,
    desc: 'Public sentiment is evenly balanced or expresses predominantly factual, objective statements.',
  }

  if (clampedScore > 0.4) {
    consensus = {
      label: 'Strongly Positive Consensus',
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800',
      icon: TrendingUp,
      desc: 'Significant favorable sentiment, praise, and enthusiastic public endorsement detected across posts.',
    }
  } else if (clampedScore > 0.15) {
    consensus = {
      label: 'Moderately Positive Consensus',
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800',
      icon: TrendingUp,
      desc: 'Generally favorable public disposition with constructive or supportive discourse.',
    }
  } else if (clampedScore < -0.4) {
    consensus = {
      label: 'Strongly Negative Consensus',
      color: 'text-rose-600 dark:text-rose-400',
      bgColor: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800',
      icon: TrendingDown,
      desc: 'High concentration of critical feedback, frustration, or negative controversy in public posts.',
    }
  } else if (clampedScore < -0.15) {
    consensus = {
      label: 'Moderately Negative Consensus',
      color: 'text-rose-600 dark:text-rose-400',
      bgColor: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800',
      icon: TrendingDown,
      desc: 'Leaning critical with moderate consumer or social dissatisfaction.',
    }
  }

  const ConsensusIcon = consensus.icon

  return (
    <div className="card space-y-4 animate-slide-up text-left border">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-obsidian-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-obsidian-800 text-brand-600 dark:text-cyan-400 flex items-center justify-center">
            <Activity size={15} />
          </div>
          <div>
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Discourse Sentiment Spectrum
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Mean Polarity Index mapped across continuous decision boundary
            </p>
          </div>
        </div>

        <div className={clsx('flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border', consensus.bgColor, consensus.color)}>
          <ConsensusIcon size={13} />
          <span>{consensus.label}</span>
        </div>
      </div>

      {/* Spectrum Bar & Animated Pointer */}
      <div className="space-y-2 py-2">
        <div className="relative pt-6 pb-2">
          {/* Animated Indicator Pin */}
          <div
            className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-700 ease-out"
            style={{ left: `${positionPct}%` }}
          >
            <div className="px-2 py-0.5 rounded bg-slate-950 dark:bg-white text-white dark:text-obsidian-950 text-[10px] font-mono font-bold shadow-md whitespace-nowrap">
              {clampedScore >= 0 ? `+${clampedScore.toFixed(2)}` : clampedScore.toFixed(2)}
            </div>
            <div className="w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-950 dark:border-t-white" />
          </div>

          {/* Continuous Gradient Bar */}
          <div className="h-3.5 w-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500 shadow-inner relative overflow-hidden">
            {/* Center tick indicator for Neutral (0.0) */}
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white/70 dark:bg-obsidian-950/70 -translate-x-1/2" />
          </div>
        </div>

        {/* Spectrum Scale Legend */}
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 dark:text-slate-500 px-1">
          <span className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
            -1.0 Strongly Negative
          </span>
          <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
            0.0 Neutral
          </span>
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
            +1.0 Strongly Positive
          </span>
        </div>
      </div>

      {/* Contextual Description */}
      <div className="p-3 rounded-xl bg-slate-50 dark:bg-obsidian-850 border border-slate-200/60 dark:border-obsidian-750 text-xs text-slate-600 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="leading-relaxed">
          {consensus.desc}
        </p>
        <span className="shrink-0 font-mono text-[11px] text-slate-400 dark:text-slate-500">
          Confidence: {avgConfidence ? `${(avgConfidence * 100).toFixed(1)}%` : 'N/A'}
        </span>
      </div>
    </div>
  )
}
