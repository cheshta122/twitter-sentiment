/**
 * components/SingleTweetAnalyzer.jsx
 * Dedicated workspace for deep individual tweet sentiment, sarcasm, and feature attribution analysis.
 * Features sample presets, probability distribution bars, sarcasm diagnostics, and model interpretation.
 * Strictly emoji-free.
 */

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import {
  Sparkles,
  Loader2,
  TrendingUp,
  TrendingDown,
  Minus,
  HelpCircle,
  AlertCircle,
  Info,
  Copy,
  Check,
  RotateCcw,
  Zap,
  Terminal,
  PlusCircle,
  Database,
  User,
  Heart,
  Repeat,
} from 'lucide-react'
import clsx from 'clsx'

const PRESETS = [
  {
    label: 'Clear Positive',
    desc: 'Enthusiastic endorsement & gratitude',
    text: 'I love this new update, the interface is breathtaking and works like a charm! #engineering',
  },
  {
    label: 'Subtle Negative',
    desc: 'Product disappointment & frustration',
    text: 'The battery life is terrible, won\'t even last 3 hours without dying. Very disappointed.',
  },
  {
    label: 'Sarcastic Praise',
    desc: 'Lexical incongruity & ironic reversal',
    text: 'Oh great, another flat tire on a Monday morning. Absolutely love my life.',
  },
  {
    label: 'Objective Report',
    desc: 'Factual neutral statement without emotion',
    text: 'The quarterly financial conference is scheduled for 3 PM tomorrow in hall B.',
  },
]

export default function SingleTweetAnalyzer({ onAnalyze, onIngest, loading, result, error }) {
  const [mode, setMode] = useState('analyze') // 'analyze' | 'ingest'
  const [text, setText] = useState('')
  const [username, setUsername] = useState('user_ingested')
  const [likes, setLikes] = useState(25)
  const [retweets, setRetweets] = useState(5)
  const [ingestMeta, setIngestMeta] = useState(null)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()
    if (!text.trim() || loading) return

    setIngestMeta(null)
    if (mode === 'ingest' && onIngest) {
      try {
        const res = await onIngest({
          text: text.trim(),
          username: username.trim() || 'user_ingested',
          likes: Number(likes) || 0,
          retweets: Number(retweets) || 0,
        })
        setIngestMeta(res)
        toast.success(`Tweet ingested! Dataset size: ${res?.total_dataset_size?.toLocaleString() || 'updated'}`)
      } catch (err) {
        // error handled via prop
      }
    } else {
      onAnalyze(text.trim())
    }
  }

  const handlePreset = (presetText) => {
    setText(presetText)
    setIngestMeta(null)
    if (mode === 'ingest' && onIngest) {
      onIngest({
        text: presetText,
        username: username.trim() || 'user_ingested',
        likes: Number(likes) || 0,
        retweets: Number(retweets) || 0,
      }).then(res => setIngestMeta(res)).catch(() => {})
    } else {
      onAnalyze(presetText)
    }
  }

  const handleCopy = () => {
    if (!result) return
    navigator.clipboard.writeText(JSON.stringify(result, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const sentimentIcon = {
    positive: <TrendingUp size={18} className="text-emerald-500" />,
    negative: <TrendingDown size={18} className="text-rose-500" />,
    neutral: <Minus size={18} className="text-amber-500" />,
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in text-left">
      {/* Header section */}
      <div className="border-b border-slate-200 dark:border-obsidian-800 pb-4">
        <div className="flex items-center gap-2 text-brand-600 dark:text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
          <Sparkles size={14} />
          <span>Real-Time Inference Workspace</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
          Single Tweet Deep Analyzer
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
          Evaluate context-aware polarity, calibrated class posterior probabilities, sarcasm detection, and token attribution on any arbitrary sentence or tweet.
        </p>
      </div>

      {/* Input Console */}
      <div className="card space-y-4 border">
        {/* Preset Cards for 1-Click Evaluation */}
        <div className="space-y-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Interactive Test Presets:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {PRESETS.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handlePreset(p.text)}
                className="text-left p-2.5 rounded-xl bg-slate-50 dark:bg-obsidian-850 hover:bg-brand-50/70 dark:hover:bg-obsidian-800 border border-slate-200/80 dark:border-obsidian-750 hover:border-brand-300 dark:hover:border-cyan-700 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-brand-600 dark:group-hover:text-cyan-400">
                    {p.label}
                  </span>
                  <Zap size={11} className="text-slate-400 group-hover:text-brand-500 dark:group-hover:text-cyan-400" />
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {p.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-obsidian-800 pb-3">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Action Mode:</span>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-obsidian-850 p-1 rounded-xl border border-slate-200/70 dark:border-obsidian-750">
              <button
                type="button"
                onClick={() => setMode('analyze')}
                className={clsx(
                  'px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5',
                  mode === 'analyze'
                    ? 'bg-white dark:bg-obsidian-750 text-brand-600 dark:text-cyan-400 shadow-sm border border-slate-200/50 dark:border-obsidian-700'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                )}
              >
                <Sparkles size={13} />
                <span>Analyze Only</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('ingest')}
                className={clsx(
                  'px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5',
                  mode === 'ingest'
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                )}
              >
                <PlusCircle size={13} />
                <span>Ingest &amp; Analyze</span>
              </button>
            </div>
          </div>

          <span className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:inline font-mono">
            {mode === 'ingest' ? 'Appends tweet to active session dataset' : 'In-memory NLP evaluation'}
          </span>
        </div>

        {/* Ingest Metadata Input Fields */}
        {mode === 'ingest' && (
          <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/40 space-y-3 animate-fade-in">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              <Database size={13} />
              <span>Tweet Metadata Specs for Ingestion</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1 flex items-center gap-1">
                  <User size={11} /> Author Handle
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. tech_lead"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-obsidian-750 bg-white dark:bg-obsidian-900 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1 flex items-center gap-1">
                  <Heart size={11} /> Initial Likes
                </label>
                <input
                  type="number"
                  min="0"
                  value={likes}
                  onChange={(e) => setLikes(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-obsidian-750 bg-white dark:bg-obsidian-900 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1 flex items-center gap-1">
                  <Repeat size={11} /> Initial Retweets
                </label>
                <input
                  type="number"
                  min="0"
                  value={retweets}
                  onChange={(e) => setRetweets(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-obsidian-750 bg-white dark:bg-obsidian-900 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 pt-2">
          <div className="relative">
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={1000}
              placeholder={
                mode === 'ingest'
                  ? "Enter new tweet content to ingest into platform dataset... e.g. 'Just released v2.0 of our AI model! Performs amazingly well.'"
                  : "Paste or type tweet text here... e.g. 'Can't believe how smooth this deployment went, top-tier engineering!'"
              }
              className="w-full p-4 rounded-xl border border-slate-200 dark:border-obsidian-750
                         bg-slate-50/60 dark:bg-obsidian-950/60 text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500
                         focus:outline-none focus:ring-2 focus:ring-brand-500/40 dark:focus:ring-cyan-500/40 focus:border-brand-500 text-sm leading-relaxed transition-all resize-none font-sans"
              disabled={loading}
            />
            <div className="flex items-center justify-between mt-1 text-[11px] text-slate-400 px-1 font-mono">
              <span className="flex items-center gap-1">
                <Terminal size={11} /> Supports @mentions, #hashtags, contractions, and internet slang
              </span>
              <span>{text.length} / 1000</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-obsidian-800">
            {text ? (
              <button
                type="button"
                onClick={() => setText('')}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <RotateCcw size={12} /> Clear text
              </button>
            ) : <div />}

            <button
              type="submit"
              disabled={loading || !text.trim()}
              className={clsx(
                'px-6 py-2.5 text-white text-xs font-semibold tracking-wide rounded-xl shadow-sm transition-all flex items-center gap-2 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed',
                mode === 'ingest'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 hover:shadow-glow-emerald'
                  : 'bg-gradient-to-r from-brand-600 to-cyan-600 hover:from-brand-500 hover:to-cyan-500 hover:shadow-glow-brand'
              )}
            >
              {loading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : mode === 'ingest' ? (
                <PlusCircle size={14} />
              ) : (
                <Sparkles size={14} />
              )}
              <span>
                {loading
                  ? 'Processing...'
                  : mode === 'ingest'
                  ? 'Ingest & Analyze Tweet'
                  : 'Analyze Tweet'}
              </span>
            </button>
          </div>
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2 animate-slide-up">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Ingestion Success Banner */}
      {ingestMeta && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center justify-between text-xs animate-slide-up">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Check size={18} />
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white">
                Tweet Ingested into Platform Dataset
              </div>
              <div className="text-[11px] opacity-80 mt-0.5 font-mono">
                Tweet ID: <span className="font-bold">{ingestMeta.tweet?.tweet_id}</span> &bull; Stored Author: <span className="font-bold">@{ingestMeta.tweet?.username}</span>
              </div>
            </div>
          </div>
          <div className="text-right font-mono">
            <span className="text-[10px] uppercase text-emerald-600 dark:text-emerald-400 font-bold block">Total Dataset Size</span>
            <span className="text-sm font-extrabold text-emerald-800 dark:text-emerald-200">
              {ingestMeta.total_dataset_size?.toLocaleString()}
            </span>
          </div>
        </div>
      )}

      {/* Analysis Result Display */}
      {result && (
        <div className="card space-y-6 animate-slide-up border-brand-200/60 dark:border-obsidian-750">
          {/* Result Card Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-obsidian-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Inference Telemetry
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-obsidian-800 text-slate-500 border border-slate-200/60 dark:border-obsidian-700">
                Model: {result.model_version}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-obsidian-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors text-xs font-mono"
                title="Copy raw JSON payload"
              >
                {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                <span>{copied ? 'Copied' : 'JSON'}</span>
              </button>
            </div>
          </div>

          {/* Primary Metric Badges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Sentiment Metric */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-obsidian-850 border border-slate-200/70 dark:border-obsidian-750 space-y-1">
              <span className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
                Sentiment Class
              </span>
              <div className="flex items-center gap-2 pt-1">
                {sentimentIcon[result.sentiment] || <HelpCircle size={18} />}
                <span className="text-2xl font-bold uppercase tracking-tight text-slate-900 dark:text-white font-mono">
                  {result.sentiment}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                Polarity: <span className="font-bold">{result.score >= 0 ? '+' : ''}{result.score}</span>
              </p>
            </div>

            {/* 2. Model Confidence */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-obsidian-850 border border-slate-200/70 dark:border-obsidian-750 space-y-1">
              <span className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
                Model Confidence
              </span>
              <div className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white pt-1 font-mono">
                {(result.confidence * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calibrated posterior probability
              </p>
            </div>

            {/* 3. Sarcasm Detection */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-obsidian-850 border border-slate-200/70 dark:border-obsidian-750 space-y-1">
              <span className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
                Sarcasm Detection
              </span>
              <div className="flex items-center gap-2 pt-1">
                <span
                  className={clsx(
                    'px-2.5 py-0.5 rounded-full text-xs font-bold uppercase',
                    result.sarcasm.label === 'Likely Sarcastic'
                      ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                      : result.sarcasm.label === 'Possible Sarcasm'
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                      : 'bg-slate-100 dark:bg-obsidian-750 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-obsidian-700'
                  )}
                >
                  {result.sarcasm.label}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                Confidence: <span className="font-bold">{(result.sarcasm.confidence * 100).toFixed(0)}%</span>
              </p>
            </div>
          </div>

          {/* Probability Distribution Bar */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span>Calibrated Class Probability Distribution</span>
              <span className="text-[11px] font-mono text-slate-400">
                Pos: {(result.sentiment_scores.positive * 100).toFixed(0)}% &bull; Neu: {(result.sentiment_scores.neutral * 100).toFixed(0)}% &bull; Neg: {(result.sentiment_scores.negative * 100).toFixed(0)}%
              </span>
            </div>
            <div className="h-3 w-full bg-slate-100 dark:bg-obsidian-800 rounded-full overflow-hidden flex shadow-inner">
              <div
                style={{ width: `${result.sentiment_scores.positive * 100}%` }}
                className="bg-emerald-500 transition-all duration-500"
                title={`Positive: ${(result.sentiment_scores.positive * 100).toFixed(1)}%`}
              />
              <div
                style={{ width: `${result.sentiment_scores.neutral * 100}%` }}
                className="bg-amber-400 dark:bg-amber-500 transition-all duration-500"
                title={`Neutral: ${(result.sentiment_scores.neutral * 100).toFixed(1)}%`}
              />
              <div
                style={{ width: `${result.sentiment_scores.negative * 100}%` }}
                className="bg-rose-500 transition-all duration-500"
                title={`Negative: ${(result.sentiment_scores.negative * 100).toFixed(1)}%`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-0.5 font-mono">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Positive</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" /> Neutral</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" /> Negative</span>
            </div>
          </div>

          {/* Sarcasm Cues & Diagnostics */}
          {result.sarcasm.cues && result.sarcasm.cues.length > 0 && (
            <div className="p-3.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200/80 dark:border-purple-900/40 space-y-2">
              <span className="text-xs font-semibold text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
                <Info size={13} />
                Detected Linguistic Incongruity Signals
              </span>
              <ul className="list-disc list-inside text-xs text-purple-800 dark:text-purple-300/90 space-y-0.5">
                {result.sarcasm.cues.map((cue, idx) => (
                  <li key={idx}>{cue}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Model Interpretation Card */}
          {result.explanation && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-obsidian-850/60 border border-slate-200/70 dark:border-obsidian-750 space-y-2.5 text-left">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Feature Attribution &amp; Salient Tokens
                </span>
                <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">
                  Automated Interpretation
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {result.explanation.interpretation}
              </p>
              {result.explanation.influential_tokens && result.explanation.influential_tokens.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-slate-400">Salient tokens:</span>
                  {result.explanation.influential_tokens.map((token, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-white dark:bg-obsidian-800 border border-slate-200 dark:border-obsidian-700 text-xs font-mono font-medium text-slate-800 dark:text-slate-200 shadow-sm"
                    >
                      {token}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-[10px] text-slate-400 italic pt-1">
                {result.explanation.disclaimer}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
