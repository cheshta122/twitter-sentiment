/**
 * components/SummaryCards.jsx
 * Clean, premium KPI cards for batch analysis:
 * - Animated cubic ease-out numbers via useCountUp
 * - Clean proportion progress bars
 * - High-contrast readable typography
 * - Progressive information density
 * Strictly emoji-free.
 */

import {
  MessageSquare,
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  ShieldAlert,
} from 'lucide-react'
import clsx from 'clsx'
import { useCountUp } from '../hooks/useCountUp'

function MetricCard({ label, icon: Icon, color, borderColor, barColor, value, rawVal, isPct, sub, progressPct }) {
  const animatedNumber = useCountUp(rawVal, {
    duration: 850,
    decimals: isPct ? 1 : 0,
  })

  return (
    <div
      className={clsx(
        'card p-4 flex flex-col justify-between border transition-all duration-200 hover:shadow-md group relative overflow-hidden',
        borderColor
      )}
    >
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {label}
          </span>
          <div
            className={clsx(
              'w-7 h-7 rounded-lg flex items-center justify-center transition-transform group-hover:scale-105',
              color
            )}
          >
            <Icon size={14} />
          </div>
        </div>

        {/* Primary Value with animated CountUp */}
        <div className="mt-1">
          <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-mono flex items-baseline gap-0.5">
            {value !== undefined ? value : (
              <>
                <span>{animatedNumber}</span>
                {isPct && <span className="text-sm font-sans text-slate-500">%</span>}
              </>
            )}
          </p>
          {sub && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate font-medium">
              {sub}
            </p>
          )}
        </div>
      </div>

      {/* Clean Progress Indicator */}
      {progressPct !== undefined && (
        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-obsidian-800">
          <div className="h-1.5 w-full bg-slate-100 dark:bg-obsidian-800 rounded-full overflow-hidden">
            <div
              className={clsx('h-full rounded-full transition-all duration-700 ease-out', barColor)}
              style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default function SummaryCards({ summary }) {
  if (!summary || summary.total === 0) return null

  const animatedTotal = useCountUp(summary.total, { duration: 800 })
  const animatedScore = useCountUp(Math.abs(summary.avg_score), { duration: 800, decimals: 2 })

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 animate-slide-up text-left">
      {/* 1. Total Posts */}
      <MetricCard
        label="Total Posts"
        icon={MessageSquare}
        color="bg-blue-50 dark:bg-blue-950/40 text-brand-600 dark:text-cyan-400"
        borderColor="border-blue-100 dark:border-obsidian-800 hover:border-brand-300 dark:hover:border-obsidian-700"
        value={animatedTotal}
        sub={summary.source === 'live_x' ? 'Live X API' : summary.source === 'bluesky' ? 'Live API posts' : 'Local 1.6M dataset'}
        progressPct={100}
        barColor="bg-brand-500"
      />

      {/* 2. Positive */}
      <MetricCard
        label="Positive"
        icon={TrendingUp}
        color="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
        borderColor="border-emerald-100 dark:border-obsidian-800 hover:border-emerald-300 dark:hover:border-obsidian-700"
        rawVal={summary.pct_positive}
        isPct={true}
        sub={`${summary.positive.toLocaleString()} posts`}
        progressPct={summary.pct_positive}
        barColor="bg-emerald-500"
      />

      {/* 3. Negative */}
      <MetricCard
        label="Negative"
        icon={TrendingDown}
        color="bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400"
        borderColor="border-rose-100 dark:border-obsidian-800 hover:border-rose-300 dark:hover:border-obsidian-700"
        rawVal={summary.pct_negative}
        isPct={true}
        sub={`${summary.negative.toLocaleString()} posts`}
        progressPct={summary.pct_negative}
        barColor="bg-rose-500"
      />

      {/* 4. Neutral */}
      <MetricCard
        label="Neutral"
        icon={Minus}
        color="bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400"
        borderColor="border-amber-100 dark:border-obsidian-800 hover:border-amber-300 dark:hover:border-obsidian-700"
        rawVal={summary.pct_neutral}
        isPct={true}
        sub={`${summary.neutral.toLocaleString()} posts`}
        progressPct={summary.pct_neutral}
        barColor="bg-amber-500"
      />

      {/* 5. Mean Polarity */}
      <MetricCard
        label="Mean Polarity"
        icon={Activity}
        color="bg-slate-100 dark:bg-obsidian-800 text-slate-700 dark:text-slate-300"
        borderColor="border-slate-200 dark:border-obsidian-800 hover:border-slate-300 dark:hover:border-obsidian-700"
        value={`${summary.avg_score >= 0 ? '+' : '-'}${animatedScore}`}
        sub={`Confidence: ${(summary.avg_confidence * 100).toFixed(0)}%`}
        progressPct={((summary.avg_score + 1) / 2) * 100}
        barColor={summary.avg_score >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}
      />

      {/* 6. Sarcasm Rate */}
      <MetricCard
        label="Sarcasm Rate"
        icon={ShieldAlert}
        color="bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400"
        borderColor="border-purple-100 dark:border-obsidian-800 hover:border-purple-300 dark:hover:border-obsidian-700"
        rawVal={summary.sarcasm_rate_pct ?? 0}
        isPct={true}
        sub={`${(summary.sarcasm_count ?? 0).toLocaleString()} flagged`}
        progressPct={summary.sarcasm_rate_pct ?? 0}
        barColor="bg-purple-500"
      />
    </div>
  )
}
