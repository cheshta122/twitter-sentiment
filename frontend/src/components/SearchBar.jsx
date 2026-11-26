/**
 * components/SearchBar.jsx
 * Interactive Analysis Console:
 * - Morphing search mode pill tabs
 * - Live radio indicator for public social posts
 * - Sample count selector
 * - Clean, responsive controls with keyboard shortcuts
 * Strictly emoji-free.
 */

import { useState } from 'react'
import {
  Search,
  Hash,
  User,
  AlignLeft,
  Loader2,
  Database,
  Cloud,
  AlertTriangle,
  ArrowRight,
  X,
  Clock,
  CornerDownLeft,
} from 'lucide-react'
import clsx from 'clsx'

const SEARCH_TABS = [
  { value: 'keyword', label: 'Keyword', Icon: AlignLeft },
  { value: 'hashtag', label: 'Hashtag', Icon: Hash },
  { value: 'username', label: 'Username', Icon: User },
]

const LIMIT_OPTIONS = [25, 50, 100, 200, 500]

export default function SearchBar({
  onSearch,
  loading,
  history,
  errorDetail,
  onSwitchToLocal,
}) {
  const [query, setQuery] = useState('')
  const [searchBy, setSearchBy] = useState('keyword')
  const [source, setSource] = useState('local')
  const [limit, setLimit] = useState(100)
  const [showHistory, setShowHistory] = useState(false)

  const handleSubmit = (e) => {
    if (e) e.preventDefault()
    if (!query.trim() || loading) return
    setShowHistory(false)
    onSearch({ query: query.trim(), searchBy, limit, source })
  }

  const handleHistorySelect = (h) => {
    const historySource = h.source === 'live' ? 'bluesky' : (h.source || 'local')
    setQuery(h.query)
    setSearchBy(h.searchBy || 'keyword')
    setSource(historySource)
    if (historySource === 'bluesky') setLimit(current => Math.min(current, 100))
    setShowHistory(false)
    onSearch({
      query: h.query,
      searchBy: h.searchBy || 'keyword',
      limit,
      source: historySource,
    })
  }

  const handleSwitchToLocal = () => {
    setSource('local')
    if (onSwitchToLocal) onSwitchToLocal()
    if (query.trim()) {
      onSearch({ query: query.trim(), searchBy, limit, source: 'local' })
    }
  }

  const handleSelectSource = (nextSource) => {
    setSource(nextSource)
    if (nextSource === 'bluesky') setLimit(current => Math.min(current, 100))
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-3.5">
      {/* Top Controls: Morphing Search Mode & Source Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Search Mode Tabs */}
        <div className="flex bg-slate-100/90 dark:bg-obsidian-900/90 p-1 rounded-xl border border-slate-200/80 dark:border-obsidian-800 backdrop-blur-md">
          {SEARCH_TABS.map(({ value, label, Icon }) => {
            const isSelected = searchBy === value
            return (
              <button
                key={value}
                type="button"
                onClick={() => setSearchBy(value)}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 select-none',
                  isSelected
                    ? 'bg-white dark:bg-obsidian-800 text-slate-950 dark:text-white shadow-sm border border-slate-200/50 dark:border-obsidian-700'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                )}
              >
                <Icon
                  size={13}
                  className={isSelected ? 'text-brand-600 dark:text-cyan-400' : 'text-slate-400'}
                />
                {label}
              </button>
            )
          })}
        </div>

        {/* Data Source Switcher with Live Radio Indicator */}
        <div className="flex bg-slate-100/90 dark:bg-obsidian-900/90 p-1 rounded-xl border border-slate-200/80 dark:border-obsidian-800 backdrop-blur-md">
          <button
            type="button"
            onClick={() => handleSelectSource('local')}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 select-none',
              source === 'local'
                ? 'bg-white dark:bg-obsidian-800 text-slate-950 dark:text-white shadow-sm border border-slate-200/50 dark:border-obsidian-700'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            )}
          >
            <Database
              size={13}
              className={source === 'local' ? 'text-brand-600 dark:text-cyan-400' : 'text-slate-400'}
            />
            <span>Local 1.6M</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectSource('bluesky')}
            className={clsx(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 select-none',
              source === 'bluesky'
                ? 'bg-white dark:bg-obsidian-800 text-slate-950 dark:text-white shadow-sm border border-slate-200/50 dark:border-obsidian-700'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            )}
          >
            <Cloud size={13} className={source === 'bluesky' ? 'text-sky-500' : 'text-slate-400'} />
            <span>Live API</span>
          </button>
        </div>
      </div>

      {/* Main Input Box & Action Row */}
      <form onSubmit={handleSubmit} className="relative flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1 group">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 dark:group-focus-within:text-cyan-400 transition-colors"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowHistory(true)}
            onBlur={() => setTimeout(() => setShowHistory(false), 220)}
            placeholder={
              searchBy === 'hashtag'
                ? 'Search hashtag without # (e.g. ai, tech, climate)'
                : searchBy === 'username'
                ? 'Search user handle (e.g. elonmusk, openai)'
                : 'Search keywords (e.g. artificial intelligence, ev cars)'
            }
            className="w-full pl-10 pr-20 py-3.5 rounded-xl border border-slate-200 dark:border-obsidian-750
                       bg-white dark:bg-obsidian-900 text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500
                       focus:outline-none focus:ring-2 focus:ring-brand-500/40 dark:focus:ring-cyan-500/40 focus:border-brand-500 dark:focus:border-cyan-500 text-sm shadow-sm transition-all font-sans"
            disabled={loading}
          />

          {/* Right controls inside input */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                title="Clear input"
              >
                <X size={13} />
              </button>
            )}
            <span className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-obsidian-800 text-slate-400 dark:text-slate-500 border border-slate-200/60 dark:border-obsidian-700 select-none">
              <CornerDownLeft size={9} /> Enter
            </span>
          </div>

          {/* Autocomplete recent searches dropdown */}
          {showHistory && history && history.length > 0 && (
            <ul className="absolute z-50 top-full mt-1.5 w-full bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-obsidian-750 rounded-xl shadow-2xl overflow-hidden py-1.5 text-left animate-fade-in backdrop-blur-xl">
              <li className="px-3.5 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Clock size={12} />
                <span>Recent Inquiries</span>
              </li>
              {history.map((h, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onMouseDown={() => handleHistorySelect(h)}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50 dark:hover:bg-obsidian-800 flex items-center justify-between gap-2 transition-colors group/item"
                  >
                    <span className="font-medium truncate text-slate-800 dark:text-slate-200 group-hover/item:text-brand-600 dark:group-hover/item:text-cyan-400">
                      {h.query}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-mono text-slate-400">
                      <span className="capitalize">{h.searchBy}</span>
                      <span>&bull;</span>
                      <span className="uppercase">{h.source === 'bluesky' ? 'Live API' : h.source === 'live' ? 'Live X' : h.source || 'local'}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Limit Selector & CTA */}
        <div className="flex gap-2">
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="px-3.5 py-3.5 rounded-xl border border-slate-200 dark:border-obsidian-750
                       bg-white dark:bg-obsidian-900 text-xs font-semibold text-slate-700 dark:text-slate-300
                       focus:outline-none focus:ring-2 focus:ring-brand-500/40 dark:focus:ring-cyan-500/40 cursor-pointer shadow-sm"
            disabled={loading}
          >
            {LIMIT_OPTIONS.filter((n) => source !== 'bluesky' || n <= 100).map((n) => (
              <option key={n} value={n}>
                {n} posts
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-6 py-3.5 bg-gradient-to-r from-brand-600 via-indigo-600 to-cyan-600 hover:from-brand-500 hover:via-indigo-500 hover:to-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed
                       text-white text-xs font-semibold tracking-wide rounded-xl shadow-sm hover:shadow-glow-brand transition-all duration-200
                       flex items-center justify-center gap-2 whitespace-nowrap min-w-[130px]"
          >
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
            <span>{loading ? 'Analyzing...' : 'Run Analysis'}</span>
          </button>
        </div>
      </form>

      {/* Live stream status or warning */}
      {source === 'bluesky' && !errorDetail && (
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500 px-1 text-left font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
          <span>Live API uses Bluesky public-post search; X posts require X API credits.</span>
        </div>
      )}

      {errorDetail && errorDetail.code === 'TOKEN_NOT_CONFIGURED' && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-start justify-between gap-3 text-left animate-slide-up">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={16} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Live Twitter/X API Credentials Not Configured</p>
              <p className="text-amber-700 dark:text-amber-300 mt-0.5">
                {errorDetail.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSwitchToLocal}
            className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-200/80 dark:bg-amber-900/60 hover:bg-amber-300 dark:hover:bg-amber-800 text-amber-950 dark:text-amber-100 font-semibold transition-colors text-xs"
          >
            <span>Use Local Dataset</span>
            <ArrowRight size={12} />
          </button>
        </div>
      )}
    </div>
  )
}
