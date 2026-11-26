/**
 * components/ProjectOverview.jsx
 * Default Landing Showcase:
 * - High-impact cinematic visual hero with the rotatable 3D Sentiment Sphere
 * - Aurora ambient lighting with soft focal glow
 * - Accomplishment badges & empirical victory metrics over classical baselines (VADER)
 * - Three dedicated feature portal launchpad cards (Single Tweet Analyzer, Batch Analytics, Model Benchmark)
 * - End-to-end NLP architecture pipeline diagram
 * Strictly emoji-free, adhering to modern developer analytics standards.
 */

import {
  Sparkles,
  Layers,
  Search,
  ArrowRight,
  TrendingUp,
  Zap,
  BarChart3,
  ShieldCheck,
  Cpu,
  Database,
  CheckCircle2,
  Activity,
  Terminal,
  FileSpreadsheet,
  Target,
} from 'lucide-react'
import SentimentSphere3D from './SentimentSphere3D'

export default function ProjectOverview({ onNavigate }) {
  return (
    <div className="w-full space-y-12 animate-fade-in text-left pb-12">
      {/* ── SECTION 1: CINEMATIC HERO & 3D SPHERE ────────────────────────────── */}
      <section className="relative pt-4 pb-8 overflow-hidden">
        {/* Aurora Ambient Focal Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[440px] bg-gradient-to-tr from-brand-600/20 via-purple-600/20 to-cyan-500/15 rounded-full blur-3xl pointer-events-none -z-10 animate-aurora-glow" />

        {/* Engine Badge */}
        <div className="flex justify-center sm:justify-start">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-obsidian-900/90 border border-slate-200/80 dark:border-obsidian-750 shadow-sm text-xs font-semibold text-slate-700 dark:text-slate-300 mb-5 animate-fade-in backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-cyan-600 dark:text-cyan-400 font-mono text-[11px] uppercase tracking-wider font-bold">
              v2.0 NLP Engine
            </span>
            <span className="text-slate-300 dark:text-obsidian-700">|</span>
            <span>Twitter/X Semantic &amp; Sarcasm Intelligence</span>
          </div>
        </div>

        {/* 3D Sentiment Sphere & Typography Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Headline & Value Proposition (7 cols) */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.12]">
              Public Sentiment &amp;{' '}
              <span className="bg-gradient-to-r from-brand-500 via-purple-500 to-cyan-400 bg-clip-text text-transparent">
                Sarcasm Intelligence
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto lg:mx-0">
              A production-grade NLP platform classifying context-aware polarity distributions, isolating nuanced social media sarcasm, and providing explainable feature attribution across 1.6M corpus records and live Twitter/X streams.
            </p>

            {/* Core Capability Telemetry Badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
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
                <span className="font-mono font-bold">&lt; 2.5ms</span>
                <span className="text-slate-400 dark:text-slate-500">Latency / Tweet</span>
              </div>
            </div>

            {/* Quick Action Navigation Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-3">
              <button
                type="button"
                onClick={() => onNavigate('analyzer')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-cyan-600 hover:from-brand-500 hover:to-cyan-500 text-white text-xs font-semibold tracking-wide shadow-sm hover:shadow-glow-brand transition-all flex items-center gap-2 group cursor-pointer"
              >
                <Sparkles size={14} />
                <span>Launch Tweet Analyzer</span>
                <ArrowRight size={13} className="transform group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('search')}
                className="px-5 py-2.5 rounded-xl bg-white dark:bg-obsidian-900 hover:bg-slate-50 dark:hover:bg-obsidian-850 text-slate-800 dark:text-slate-200 text-xs font-semibold tracking-wide border border-slate-200 dark:border-obsidian-750 shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <Search size={14} className="text-brand-500 dark:text-cyan-400" />
                <span>Batch Analytics Engine</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('benchmark')}
                className="px-4 py-2.5 rounded-xl bg-white/60 dark:bg-obsidian-900/60 hover:bg-slate-50 dark:hover:bg-obsidian-850 text-slate-600 dark:text-slate-400 text-xs font-semibold tracking-wide border border-slate-200/60 dark:border-obsidian-800 shadow-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <Layers size={14} />
                <span>Model Benchmark</span>
              </button>
            </div>
          </div>

          {/* Right Column: 3D Interactive Sentiment Sphere (5 cols) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-brand-500/10 via-purple-500/10 to-cyan-500/10 rounded-full blur-2xl group-hover:blur-3xl transition-all pointer-events-none" />
              <SentimentSphere3D size={350} />
              <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mt-2 flex items-center justify-center gap-2 select-none">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span>Interactive 3D Sphere &bull; Drag to Rotate &bull; Just for Aesthetics</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: ACCOMPLISHMENTS & HEAD-TO-HEAD BENCHMARK ─────────────── */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 dark:border-obsidian-800 pb-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-cyan-400 mb-0.5">
              <Target size={13} />
              <span>Proven Breakthroughs</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              Empirical Accomplishments vs. Classical NLP Baselines
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
            N = 12,000 Real Held-Out Test Tweets
          </span>
        </div>

        {/* 4 Accomplishment KPI Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Tile 1: Accuracy Gain */}
          <div className="card space-y-2 border">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Model Accuracy
              </span>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                +27.95% Delta
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-950 dark:text-white font-mono">
                79.57%
              </span>
              <span className="text-xs text-slate-400 line-through font-mono">
                51.62% VADER
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Sublinear TF-IDF + Regularized Logistic Regression completely outperforms dictionary matching.
            </p>
          </div>

          {/* Tile 2: Macro F1 */}
          <div className="card space-y-2 border">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Macro-F1 Score
              </span>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                +0.284 F1
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-cyan-600 dark:text-cyan-400 font-mono">
                0.7957
              </span>
              <span className="text-xs text-slate-400 line-through font-mono">
                0.5114 VADER
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Equally balanced precision and recall across both Positive (0.795) and Negative (0.796) sentiment classes.
            </p>
          </div>

          {/* Tile 3: Sarcasm Detection */}
          <div className="card space-y-2 border">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Sarcasm Classification
              </span>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                Dedicated Head
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-purple-600 dark:text-purple-400 font-mono">
                94.32%
              </span>
              <span className="text-xs text-slate-500 font-mono">
                Test Acc
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Isolates lexical incongruity, hyperbolic praise, and contrastive markers without polarity bleed.
            </p>
          </div>

          {/* Tile 4: Inference Speed */}
          <div className="card space-y-2 border">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Inference Latency
              </span>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                Zero GPU Needed
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                &lt; 2.5ms
              </span>
              <span className="text-xs text-slate-400 font-mono">
                / tweet (CPU)
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Lightweight serialized artifact (&lt; 1MB) powers instantaneous batch queries of 500+ tweets simultaneously.
            </p>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: SEPARATE PAGES LAUNCHPAD ──────────────────────────────── */}
      <section className="space-y-4">
        <div className="border-b border-slate-200 dark:border-obsidian-800 pb-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-cyan-400 mb-0.5">
            <Layers size={13} />
            <span>Platform Modules</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight">
            Explore Dedicated Application Pages
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Each analytics workflow is cleanly separated into its own specialized workspace:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Tweet Analyzer & Ingestion */}
          <div
            onClick={() => onNavigate('analyzer')}
            className="card card-hover space-y-4 border cursor-pointer group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Sparkles size={20} />
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-brand-50 dark:bg-obsidian-800 text-brand-700 dark:text-cyan-300 border border-brand-200/60 dark:border-obsidian-750">
                  Interactive
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-950 dark:text-white group-hover:text-brand-600 dark:group-hover:text-cyan-400 transition-colors">
                Single Tweet Deep Analyzer
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Test arbitrary sentences, evaluate calibrated posterior probabilities, diagnose sarcasm, and inspect token-level feature attribution. Includes live tweet ingestion into the dataset.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-obsidian-800 flex items-center justify-between text-xs font-semibold text-brand-600 dark:text-cyan-400 group-hover:translate-x-0.5 transition-transform">
              <span>Open Tweet Analyzer</span>
              <ArrowRight size={14} />
            </div>
          </div>

          {/* Card 2: Batch Analytics */}
          <div
            onClick={() => onNavigate('search')}
            className="card card-hover space-y-4 border cursor-pointer group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Search size={20} />
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-cyan-50 dark:bg-obsidian-800 text-cyan-700 dark:text-cyan-300 border border-cyan-200/60 dark:border-obsidian-750">
                  1.6M Corpus &bull; Live X
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-950 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                Batch Opinion Analytics
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Query tweets by keyword, hashtag, or username across local or live streams. Generate continuous sentiment gauges, Recharts distributions, word clouds, and stream CSV exports.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-obsidian-800 flex items-center justify-between text-xs font-semibold text-cyan-600 dark:text-cyan-400 group-hover:translate-x-0.5 transition-transform">
              <span>Open Batch Analytics</span>
              <ArrowRight size={14} />
            </div>
          </div>

          {/* Card 3: Model Benchmark */}
          <div
            onClick={() => onNavigate('benchmark')}
            className="card card-hover space-y-4 border cursor-pointer group flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Layers size={20} />
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-purple-50 dark:bg-obsidian-800 text-purple-700 dark:text-purple-300 border border-purple-200/60 dark:border-obsidian-750">
                  Empirical Viva
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-950 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                Model Benchmark &amp; Telemetry
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Technical viva defense panel exposing empirical confusion matrices, per-class F1 metrics, side-by-side VADER comparison, and formal interview defense guidelines.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-obsidian-800 flex items-center justify-between text-xs font-semibold text-purple-600 dark:text-purple-400 group-hover:translate-x-0.5 transition-transform">
              <span>Open Model Benchmark</span>
              <ArrowRight size={14} />
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 4: ARCHITECTURE PIPELINE BREAKDOWN ──────────────────────── */}
      <section className="space-y-4">
        <div className="border-b border-slate-200 dark:border-obsidian-800 pb-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-cyan-400 mb-0.5">
            <Cpu size={13} />
            <span>Under The Hood</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight">
            Production NLP Inference Pipeline
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white/70 dark:bg-obsidian-900/70 border border-slate-200/70 dark:border-obsidian-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white font-mono">
              <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-600 dark:text-cyan-400 flex items-center justify-center text-[10px]">1</span>
              <span>Context Normalizer</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Expands contractions, preserves negation particles, cleans URLs/mentions, and normalizes social internet slang.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/70 dark:bg-obsidian-900/70 border border-slate-200/70 dark:border-obsidian-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white font-mono">
              <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center text-[10px]">2</span>
              <span>Sublinear TF-IDF</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Extracts unigrams &amp; bigrams using sublinear term-frequency scaling <span className="font-mono text-[10px] text-slate-400">1 + log(tf)</span> for robust sparse representation.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/70 dark:bg-obsidian-900/70 border border-slate-200/70 dark:border-obsidian-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white font-mono">
              <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center text-[10px]">3</span>
              <span>Dual ML Classifiers</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Parallel execution: Calibrated Logistic Regression (3-class sentiment) + Lexical Contrast Classifier (sarcasm).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/70 dark:bg-obsidian-900/70 border border-slate-200/70 dark:border-obsidian-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white font-mono">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[10px]">4</span>
              <span>Attribution Engine</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Computes token-level coefficient contribution weights, producing transparent, explainable feature badges.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
