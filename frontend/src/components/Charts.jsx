/**
 * components/Charts.jsx
 * Visualizations using Recharts:
 * 1. Donut chart for sentiment distribution with center metric summary
 * 2. Bar chart for volume counts by polarity class
 * Strictly emoji-free, adhering to developer analytics aesthetics.
 */

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { PieChart as PieIcon, BarChart2 } from 'lucide-react'

const COLORS = {
  positive: '#10b981', // emerald-500
  negative: '#f43f5e', // rose-500
  neutral:  '#f59e0b', // amber-500
}

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0]
    return (
      <div className="bg-slate-950/95 dark:bg-obsidian-950/95 text-white p-2.5 rounded-xl text-xs shadow-2xl border border-slate-800 dark:border-obsidian-750 font-mono backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: data.payload.color || data.payload.fill }} />
          <span className="font-semibold text-slate-200 capitalize">{data.name}:</span>
          <span className="font-bold text-white">{data.value.toLocaleString()}</span>
        </div>
        {data.payload.percent !== undefined && (
          <div className="text-[11px] text-slate-400 mt-1 pl-4">
            {(data.payload.percent * 100).toFixed(1)}% of sampled batch
          </div>
        )}
      </div>
    )
  }
  return null
}

export default function Charts({ summary }) {
  if (!summary || summary.total === 0) return null

  const pieData = [
    { name: 'Positive', value: summary.positive, color: COLORS.positive, percent: summary.pct_positive / 100 },
    { name: 'Neutral',  value: summary.neutral,  color: COLORS.neutral,  percent: summary.pct_neutral / 100  },
    { name: 'Negative', value: summary.negative, color: COLORS.negative, percent: summary.pct_negative / 100 },
  ].filter((d) => d.value > 0)

  const barData = [
    { name: 'Positive', count: summary.positive, fill: COLORS.positive },
    { name: 'Neutral',  count: summary.neutral,  fill: COLORS.neutral  },
    { name: 'Negative', count: summary.negative, fill: COLORS.negative },
  ]

  // Top consensus class
  const dominantClass =
    summary.positive >= summary.negative && summary.positive >= summary.neutral
      ? 'Positive'
      : summary.negative >= summary.positive && summary.negative >= summary.neutral
      ? 'Negative'
      : 'Neutral'

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up text-left">
      {/* Donut Distribution */}
      <div className="card border">
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-obsidian-800 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-blue-50 dark:bg-obsidian-800 text-brand-600 dark:text-cyan-400 flex items-center justify-center">
              <PieIcon size={13} />
            </div>
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Sentiment Distribution
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            N = {summary.total.toLocaleString()}
          </span>
        </div>

        <div className="relative">
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={88}
                innerRadius={60}
                paddingAngle={3}
                dataKey="value"
                stroke="transparent"
              >
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          {/* Center Info in Donut Hole */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Dominant
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white capitalize">
              {dominantClass}
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {dominantClass === 'Positive'
                ? `${summary.pct_positive}%`
                : dominantClass === 'Negative'
                ? `${summary.pct_negative}%`
                : `${summary.pct_neutral}%`}
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 text-xs pt-2 border-t border-slate-100 dark:border-obsidian-800/80">
          {pieData.map((d, i) => (
            <div key={i} className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
              <span>{d.name}</span>
              <span className="text-slate-400 font-mono text-[11px] font-semibold">
                {((d.value / summary.total) * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bar Counts */}
      <div className="card border">
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-obsidian-800 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-emerald-50 dark:bg-obsidian-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <BarChart2 size={13} />
            </div>
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Post Volume by Class
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">Raw Post Counts</span>
        </div>

        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={barData} barSize={44} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(150,150,150,0.12)" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#888" tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} allowDecimals={false} stroke="#888" tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(150,150,150,0.06)' }} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {barData.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Legend and total counts */}
        <div className="flex items-center justify-center gap-4 text-xs pt-2 border-t border-slate-100 dark:border-obsidian-800/80">
          {barData.map((d, i) => (
            <div key={i} className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
              <span className="text-slate-400">{d.name}:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                {d.count.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
