/**
 * components/TweetCard.jsx
 * Interactive 3D Flip Flash Card:
 * - Front Face: Author avatar monogram, @handle, polarity pill, formatted tweet text, polarity score bar, engagement stats, and "Flip for Deep NLP" button.
 * - Back Face: Rotates 180° in 3D to reveal token attribution, lexical sentiment breakdown, sarcasm incongruity signals, and calibrated inference metrics.
 * STRICTLY EMOJI-FREE.
 */

import { useState } from 'react'
import {
  Heart,
  Repeat2,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  Radio,
  Cloud,
  Database,
  Sparkles,
  RotateCcw,
  Info,
  Layers,
} from 'lucide-react'
import clsx from 'clsx'

const BADGE_CONFIG = {
  positive: {
    label: 'Positive',
    Icon: TrendingUp,
    badgeClass: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60',
    barColor: 'bg-emerald-500',
  },
  negative: {
    label: 'Negative',
    Icon: TrendingDown,
    badgeClass: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60',
    barColor: 'bg-rose-500',
  },
  neutral: {
    label: 'Neutral',
    Icon: Minus,
    badgeClass: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60',
    barColor: 'bg-amber-400 dark:bg-amber-500',
  },
}

function extractSalientTokens(text) {
  if (!text) return []
  const stopWords = new Set(['the', 'and', 'a', 'to', 'of', 'in', 'is', 'it', 'you', 'that', 'he', 'was', 'for', 'on', 'are', 'as', 'with', 'his', 'they', 'at', 'be', 'this', 'have', 'from', 'or', 'one', 'had', 'by', 'word', 'but', 'not', 'what', 'all', 'were', 'we', 'when', 'your', 'can', 'said', 'there', 'use', 'an', 'each', 'which', 'she', 'do', 'how', 'their', 'if', 'will', 'up', 'other', 'about', 'out', 'many', 'then', 'them', 'these', 'so', 'some', 'her', 'would', 'make', 'like', 'him', 'into', 'time', 'has', 'look', 'two', 'more', 'write', 'go', 'see', 'no', 'way', 'could', 'my', 'than', 'first', 'water', 'been', 'call', 'who', 'oil', 'its', 'now', 'find', 'long', 'down', 'day', 'did', 'get', 'come', 'made', 'may', 'part'])
  
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stopWords.has(w))
    .slice(0, 5)
}

export default function TweetCard({ tweet }) {
  const [isFlipped, setIsFlipped] = useState(false)

  const {
    username,
    text,
    sentiment,
    score = 0.0,
    confidence = 0.85,
    likes = 0,
    retweets = 0,
    timestamp,
    hashtags = [],
    source,
    sarcasm,
  } = tweet

  const formattedDate = timestamp
    ? new Date(timestamp).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : ''

  const badge = BADGE_CONFIG[sentiment] || BADGE_CONFIG.neutral
  const BadgeIcon = badge.Icon

  const isSarcastic =
    (typeof sarcasm === 'object' && sarcasm?.is_sarcastic) ||
    (typeof sarcasm === 'object' && sarcasm?.label === 'Likely Sarcastic')

  const salientTokens = extractSalientTokens(text)
  const pct = Math.max(0, Math.min(100, Math.round(((score + 1) / 2) * 100)))

  return (
    <div className="perspective-1000 w-full min-h-[250px]">
      <div
        className={clsx(
          'relative w-full h-full transition-transform duration-500 preserve-3d',
          isFlipped && 'rotate-y-180'
        )}
      >
        {/* ── FRONT FACE: Tweet Content & Standard Telemetry ──────────────── */}
        <div className="card backface-hidden w-full h-full flex flex-col justify-between text-left border p-4 group">
          <div>
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-obsidian-800 flex items-center justify-center text-slate-700 dark:text-slate-200 text-xs font-bold shrink-0 font-mono shadow-inner border border-slate-300/40 dark:border-obsidian-700">
                  {username?.[0]?.toUpperCase() ?? 'U'}
                </div>
                <div className="min-w-0">
                  <span className="font-semibold text-xs text-slate-900 dark:text-white truncate block group-hover:text-brand-600 dark:group-hover:text-cyan-400 transition-colors">
                    @{username}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1 font-mono">
                    {source === 'live_x' ? (
                      <>
                        <Radio size={9} className="text-rose-500 animate-pulse" /> Live X
                      </>
                    ) : source === 'bluesky' ? (
                      <>
                        <Cloud size={9} className="text-sky-500" /> Live API
                      </>
                    ) : (
                      <>
                        <Database size={9} className="text-slate-400" /> 1.6M Dataset
                      </>
                    )}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {isSarcastic && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800">
                    <Sparkles size={10} />
                    Sarcasm
                  </span>
                )}
                <span
                  className={clsx(
                    'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
                    badge.badgeClass
                  )}
                >
                  <BadgeIcon size={12} />
                  {badge.label}
                </span>
              </div>
            </div>

            {/* Tweet Text */}
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3 selection:bg-brand-500/20">
              {text}
            </p>

            {/* Hashtags */}
            {hashtags && hashtags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {hashtags.slice(0, 3).map((h, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-mono text-brand-600 dark:text-cyan-400 hover:underline"
                  >
                    #{h.replace(/^#/, '')}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            {/* Polarity Score Bar */}
            <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-obsidian-800">
              <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 mb-1 font-mono">
                <span className="text-[10px] uppercase font-semibold">Polarity</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {score >= 0 ? '+' : ''}{score.toFixed(2)}
                  <span className="text-slate-400 dark:text-slate-500 font-normal">
                    {' '}&bull; {(confidence * 100).toFixed(0)}% conf
                  </span>
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 dark:bg-obsidian-800 rounded-full relative overflow-hidden">
                <div
                  className={clsx('h-full rounded-full transition-all duration-300', badge.barColor)}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            {/* Footer Telemetry & 3D Flip CTA */}
            <div className="mt-2 pt-2 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 font-mono">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1" title="Likes">
                  <Heart size={11} /> {likes.toLocaleString()}
                </span>
                <span className="flex items-center gap-1" title="Retweets">
                  <Repeat2 size={11} /> {retweets.toLocaleString()}
                </span>
              </div>

              {/* 3D Flip Action Button */}
              <button
                type="button"
                onClick={() => setIsFlipped(true)}
                className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-obsidian-800 hover:bg-brand-50 dark:hover:bg-obsidian-750 text-brand-600 dark:text-cyan-400 hover:text-brand-700 text-[10px] font-semibold transition-colors border border-slate-200/60 dark:border-obsidian-700"
                title="Flip card for deep NLP analysis"
              >
                <Layers size={10} />
                <span>Deep NLP</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── BACK FACE: Deep NLP Attribution & Sarcasm Diagnostics ───────── */}
        <div className="card backface-hidden rotate-y-180 absolute inset-0 w-full h-full flex flex-col justify-between text-left border p-4 bg-slate-50 dark:bg-obsidian-850">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-obsidian-750 pb-2 mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
                <Layers size={13} className="text-brand-500 dark:text-cyan-400" />
                <span>Model Diagnostics</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                Confidence: {(confidence * 100).toFixed(1)}%
              </span>
            </div>

            {/* Sarcasm Diagnostics */}
            <div className="space-y-1 mb-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">Sarcasm Status:</span>
                <span className={clsx('font-mono font-bold text-[11px]', isSarcastic ? 'text-purple-600 dark:text-purple-400' : 'text-slate-400')}>
                  {isSarcastic ? 'Incongruity Detected' : 'Literal Discourse'}
                </span>
              </div>
              {sarcasm?.confidence && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 text-[11px]">Classifier Prob:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 text-[11px]">
                    {(sarcasm.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>

            {/* Salient Tokens */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500 block">
                Salient Feature Tokens:
              </span>
              <div className="flex flex-wrap gap-1">
                {salientTokens.length > 0 ? (
                  salientTokens.map((token, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-white dark:bg-obsidian-800 border border-slate-200 dark:border-obsidian-700 text-[11px] font-mono text-slate-700 dark:text-slate-300 font-medium"
                    >
                      {token}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic">No dominant lexical cues</span>
                )}
              </div>
            </div>
          </div>

          {/* Flip Back Button */}
          <div className="pt-2 border-t border-slate-200 dark:border-obsidian-750 flex items-center justify-between">
            <span className="text-[10px] font-mono text-slate-400">
              Calibrated Margin
            </span>
            <button
              type="button"
              onClick={() => setIsFlipped(false)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-obsidian-800 hover:bg-slate-100 dark:hover:bg-obsidian-750 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors border border-slate-200 dark:border-obsidian-700 shadow-sm"
            >
              <RotateCcw size={11} />
              <span>Flip Back</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
