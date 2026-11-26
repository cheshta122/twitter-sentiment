/**
 * components/HeroSection.jsx
 * High-impact cinematic visual hero:
 * - 3D Interactive Sentiment Sphere / Constellation
 * - Aurora ambient lighting with soft focal glow
 * - High-clarity animated typography
 * - Architecture capability pills (1.6M records, 79.57% accuracy, <3ms latency)
 * - 1-Click quick query chips for instant demonstration
 * Strictly emoji-free.
 */

import { BarChart3, TrendingUp, Zap } from 'lucide-react'
import SentimentSphere3D from './SentimentSphere3D'

export default function HeroSection() {
  return (
    <section className="relative pt-6 pb-6 text-center overflow-hidden">
      {/* Aurora Ambient Focal Glow - High impact, contained to hero */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[380px] bg-gradient-to-tr from-brand-600/20 via-purple-600/20 to-cyan-500/15 rounded-full blur-3xl pointer-events-none -z-10 animate-aurora-glow" />

      {/* Top Engine Pill */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-obsidian-900/90 border border-slate-200/80 dark:border-obsidian-750 shadow-sm text-xs font-semibold text-slate-700 dark:text-slate-300 mb-4 animate-fade-in backdrop-blur-md">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
        <span className="text-cyan-600 dark:text-cyan-400 font-mono text-[11px] uppercase tracking-wider font-bold">
          v2.0 NLP Engine
        </span>
        <span className="text-slate-300 dark:text-obsidian-700">|</span>
        <span>Twitter/X Semantic &amp; Sarcasm Intelligence</span>
      </div>

      {/* 3D Sentiment Sphere & Typography Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center max-w-5xl mx-auto px-4">
        {/* Left Column: Headline & Value Proposition (7 cols) */}
        <div className="lg:col-span-7 text-center lg:text-left space-y-4">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.12]">
            Public Sentiment &amp;{' '}
            <span className="bg-gradient-to-r from-brand-500 via-purple-500 to-cyan-400 bg-clip-text text-transparent">
              Sarcasm Intelligence
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto lg:mx-0">
            Classify context-aware polarity distributions, isolate nuanced sarcasm, and evaluate empirical performance against classical NLP baselines across 1.6M dataset records or live Twitter/X streams.
          </p>

          {/* Architectural Telemetry Badges */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-obsidian-850/90 border border-slate-200/80 dark:border-obsidian-750 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-sm backdrop-blur-md">
              <BarChart3 size={13} className="text-brand-500" />
              <span className="font-mono font-bold">1,600,000</span>
              <span className="text-slate-400 dark:text-slate-500">Trained Records</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-obsidian-850/90 border border-slate-200/80 dark:border-obsidian-750 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-sm backdrop-blur-md">
              <TrendingUp size={13} className="text-emerald-500" />
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">79.57%</span>
              <span className="text-slate-400 dark:text-slate-500">ML (+27.95% vs VADER)</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-obsidian-850/90 border border-slate-200/80 dark:border-obsidian-750 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-sm backdrop-blur-md">
              <Zap size={13} className="text-amber-500" />
              <span className="font-mono font-bold">&lt; 3ms</span>
              <span className="text-slate-400 dark:text-slate-500">Latency</span>
            </div>
          </div>
        </div>

        {/* Right Column: 3D Interactive Sentiment Sphere (5 cols) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
          <div className="relative">
            <SentimentSphere3D size={300} />
            <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mt-1 flex items-center justify-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>Interactive 3D Sphere &bull; Drag to Rotate</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
