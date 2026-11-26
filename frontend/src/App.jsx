/**
 * App.jsx
 * Root application component for TweetSense.
 * Orchestrates multi-view analytics:
 * - High-impact Hero with 3D Sentiment Sphere & Aurora ambient lighting
 * - Live Sentiment Stream Marquee Ticker
 * - Interactive Analysis Console
 * - Clean, progressive metrics & charts
 * - 3D Flip Flash Cards for tweet feed
 * - Minimal, rigorous Model Benchmark & Viva telemetry
 * STRICTLY EMOJI-FREE.
 */

import { useState, useEffect } from 'react'
import { Toaster, toast } from 'react-hot-toast'
import { Download, Radio, Database, RefreshCw, BarChart2, Sparkles, Layers, Search, ArrowRight } from 'lucide-react'

const QUICK_QUERIES = [
  { label: 'AI & Automation', query: 'artificial intelligence', by: 'keyword' },
  { label: '#TechNews', query: 'technology', by: 'hashtag' },
  { label: '@elonmusk', query: 'elonmusk', by: 'username' },
  { label: 'Electric Vehicles', query: 'electric cars', by: 'keyword' },
  { label: 'Remote Work', query: 'remote work', by: 'keyword' },
]

import Navbar from './components/Navbar'
import ProjectOverview from './components/ProjectOverview'
import SentimentTicker from './components/SentimentTicker'
import SearchBar from './components/SearchBar'
import SentimentSpectrum from './components/SentimentSpectrum'
import SummaryCards from './components/SummaryCards'
import Charts from './components/Charts'
import WordCloudPanel from './components/WordCloudPanel'
import TrendingPanel from './components/TrendingPanel'
import TweetList from './components/TweetList'
import SingleTweetAnalyzer from './components/SingleTweetAnalyzer'
import ModelBenchmarkPanel from './components/ModelBenchmarkPanel'
import ConnectionBanner from './components/ConnectionBanner'
import { useSentiment } from './hooks/useSentiment'

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')

  // Theme persistence
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('tweetsense_dark')
    return saved ? saved === 'true' : window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('tweetsense_dark', dark)
  }, [dark])

  const {
    tweets,
    summary,
    keywords,
    hashtags,
    wordCloudImg,
    loading,
    wcLoading,
    error,
    errorDetail,
    history,
    search,
    exportUrl,
    query,
    searchBy,
    source,
    backendOnline,
    verifyHealth,
    // Single Tweet Analyzer
    singleResult,
    singleLoading,
    singleError,
    analyzeTweet,
    ingestNewTweet,
    // Model Benchmark
    modelInfo,
    modelLoading,
    fetchModelBenchmark,
  } = useSentiment()

  // Error toast notifications (for non-structural errors)
  useEffect(() => {
    if (error && (!errorDetail || errorDetail.code !== 'TOKEN_NOT_CONFIGURED')) {
      toast.error(error, { duration: 4000 })
    }
  }, [error, errorDetail])

  const hasResults = tweets.length > 0

  const handleQuickSearch = ({ query: q, by }) => {
    setActiveTab('search')
    search({ query: q, searchBy: by, limit: 100, source: 'local' })
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-obsidian-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 flex flex-col font-sans selection:bg-brand-500/25 selection:text-brand-600 dark:selection:text-brand-300">
      <Toaster position="top-right" />

      {/* Primary Header */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        dark={dark}
        toggleDark={() => setDark((d) => !d)}
        backendOnline={backendOnline}
      />

      {/* Live Sentiment Stream Marquee Ticker */}
      <SentimentTicker liveTweets={tweets} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-7">
        {/* Diagnostic Offline Banner */}
        {!backendOnline && <ConnectionBanner onRetry={verifyHealth} />}

        {/* ── VIEW 0: PROJECT OVERVIEW & ACCOMPLISHMENTS (DEFAULT SCREEN) ───── */}
        {activeTab === 'overview' && (
          <ProjectOverview onNavigate={setActiveTab} />
        )}

        {/* ── VIEW 1: BATCH SEARCH & ANALYTICS ───────────────────────────────── */}
        {activeTab === 'search' && (
          <div className="space-y-6 animate-fade-in text-left">
            {/* Header section for Batch Analytics */}
            <div className="border-b border-slate-200 dark:border-obsidian-800 pb-4">
              <div className="flex items-center gap-2 text-brand-600 dark:text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
                <Search size={14} />
                <span>Multi-Post Analysis Engine</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                Batch Sentiment &amp; Topic Analytics
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                Filter and analyze public posts by keyword, hashtag, or author across the 1.6M dataset records or the Live API.
              </p>
            </div>

            {/* Quick Demo Queries (Specific to Batch Analysis) */}
            <div className="flex flex-wrap items-center justify-start gap-2 p-3 rounded-2xl bg-white/70 dark:bg-obsidian-900/70 border border-slate-200/80 dark:border-obsidian-800 shadow-sm backdrop-blur-md">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider pl-1">
                Quick Demo:
              </span>
              {QUICK_QUERIES.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickSearch(q)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-50 dark:bg-obsidian-850 hover:bg-brand-50 dark:hover:bg-obsidian-800 text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-cyan-400 border border-slate-200/80 dark:border-obsidian-750 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>{q.label}</span>
                  <ArrowRight size={11} className="text-slate-400" />
                </button>
              ))}
            </div>

            {/* Interactive Search Console */}
            <div className="space-y-3">
              <SearchBar
                onSearch={search}
                loading={loading}
                history={history}
                errorDetail={errorDetail}
                onSwitchToLocal={() => {}}
              />
            </div>

            {/* Batch Analysis Results - Progressively cleaner & data-heavy */}
            {hasResults && (
              <div className="space-y-6 animate-fade-in">
                {/* Result metadata & action toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-obsidian-800 pb-3 pt-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400">Analysis results for:</span>
                    <span className="font-bold text-slate-950 dark:text-white text-sm">
                      "{query}"
                    </span>
                    <span className="text-slate-400 font-mono capitalize">
                      ({searchBy})
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-obsidian-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-obsidian-750 shadow-sm">
                      {source === 'live' ? (
                        <>
                          <Radio size={10} className="text-rose-500 animate-pulse" /> Live X Stream
                        </>
                      ) : source === 'bluesky' ? (
                        <>
                          <Radio size={10} className="text-sky-500" /> Live API Results
                        </>
                      ) : (
                        <>
                          <Database size={10} className="text-brand-500" /> 1.6M Dataset
                        </>
                      )}
                    </span>
                  </div>

                  {exportUrl && (
                    <a
                      href={exportUrl}
                      download
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold
                                 bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-obsidian-750
                                 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-obsidian-850 hover:text-brand-600 dark:hover:text-cyan-400
                                 transition-all shadow-sm active:scale-95"
                    >
                      <Download size={13} />
                      <span>Export CSV</span>
                    </a>
                  )}
                </div>

                {/* 1. Clean KPI Metric Cards (Progressive restraint) */}
                <SummaryCards summary={summary} />

                {/* 2. Continuous Sentiment Spectrum Gauge */}
                <SentimentSpectrum
                  avgScore={summary?.avg_score}
                  avgConfidence={summary?.avg_confidence}
                  totalCount={summary?.total}
                />

                {/* 3. Distribution Charts (Donut + Volume Bar) */}
                <Charts summary={summary} />

                {/* 4. Lexical Word Cloud & Trending Panels */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <WordCloudPanel image={wordCloudImg} loading={wcLoading} />
                  <TrendingPanel keywords={keywords} hashtags={hashtags} />
                </div>

                {/* 5. Interactive 3D Flip Flash Cards Tweet Feed */}
                <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-obsidian-800">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 text-left">
                      Sampled Tweet Stream ({tweets.length} Posts &bull; Click "Deep NLP" to 3D Flip)
                    </h3>
                  </div>
                  <TweetList tweets={tweets} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── VIEW 2: SINGLE TWEET DEEP ANALYZER & INGESTION ────────────────── */}
        {activeTab === 'analyzer' && (
          <div className="space-y-6 animate-fade-in text-left">
            <SingleTweetAnalyzer
              onAnalyze={analyzeTweet}
              onIngest={ingestNewTweet}
              loading={singleLoading}
              result={singleResult}
              error={singleError}
            />
          </div>
        )}

        {/* ── VIEW 3: MODEL BENCHMARK & TELEMETRY ────────────────────────────── */}
        {activeTab === 'benchmark' && (
          <ModelBenchmarkPanel
            modelInfo={modelInfo}
            loading={modelLoading}
            onFetchBenchmark={fetchModelBenchmark}
          />
        )}
      </main>

      {/* Enterprise Platform Footer */}
      <footer className="border-t border-slate-200 dark:border-obsidian-800 py-4 text-center text-xs text-slate-400 dark:text-slate-500 bg-white/50 dark:bg-obsidian-950/50 backdrop-blur-sm mt-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px]">
          <span>TweetSense Platform v2.0 &bull; NLP &amp; Sarcasm Classification</span>
          <span className="text-slate-500 dark:text-slate-400">
            Sentiment140 Benchmark (80/20 Stratified Split) &bull; Twitter API v2
          </span>
        </div>
      </footer>
    </div>
  )
}
