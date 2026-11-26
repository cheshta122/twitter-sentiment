/**
 * components/Navbar.jsx
 * Top navigation bar with branding, segmented navigation tabs, system health telemetry, and theme toggle.
 * Strictly emoji-free, adhering to serious modern developer analytics standards.
 */

import { Sun, Moon, BarChart3, Search, Layers, Compass, MessageSquare } from 'lucide-react'
import clsx from 'clsx'

const NAV_TABS = [
  { id: 'overview', label: 'Overview', Icon: Compass },
  { id: 'analyzer', label: 'Tweet Analyzer', Icon: MessageSquare },
  { id: 'search', label: 'Batch Analytics', Icon: Search },
  { id: 'benchmark', label: 'Model Benchmark', Icon: Layers },
]

export default function Navbar({ activeTab, onTabChange, dark, toggleDark, backendOnline }) {
  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-obsidian-950/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-obsidian-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand identity */}
        <div className="flex items-center gap-6">
          <div
            className="flex items-center gap-2.5 cursor-pointer group select-none"
            onClick={() => onTabChange('overview')}
          >
            {/* Geometric brand mark */}
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-sm group-hover:shadow-glow-brand transition-all">
              <BarChart3 size={18} className="transform group-hover:scale-105 transition-transform" />
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cyan-400 border-2 border-white dark:border-obsidian-950" />
            </div>

            <div className="flex flex-col text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight leading-none text-slate-950 dark:text-white">
                  Tweet<span className="text-brand-600 dark:text-cyan-400">Sense</span>
                </span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold uppercase bg-brand-50 dark:bg-obsidian-850 text-brand-700 dark:text-cyan-300 border border-brand-200/80 dark:border-obsidian-750">
                  AI
                </span>
              </div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 mt-0.5">
                Public Sentiment &amp; Sarcasm
              </span>
            </div>
          </div>

          {/* Navigation view switcher (Desktop) */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 dark:bg-obsidian-900/80 p-1 rounded-xl border border-slate-200/70 dark:border-obsidian-800 backdrop-blur-md">
            {NAV_TABS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  className={clsx(
                    'relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 select-none',
                    isActive
                      ? 'bg-white dark:bg-obsidian-800 text-slate-950 dark:text-white shadow-sm border border-slate-200/50 dark:border-obsidian-700'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  )}
                >
                  <Icon
                    size={14}
                    className={clsx(
                      'transition-colors',
                      isActive ? 'text-brand-600 dark:text-cyan-400' : 'text-slate-400'
                    )}
                  />
                  <span>{label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Right side telemetry & controls */}
        <div className="flex items-center gap-3">
          {/* Backend Status indicator */}
          <div
            className={clsx(
              'hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium border select-none transition-colors',
              backendOnline
                ? 'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                : 'bg-rose-50/80 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60'
            )}
            title={backendOnline ? 'FastAPI Backend Online at localhost:8000' : 'Backend Disconnected'}
          >
            <span
              className={clsx(
                'w-2 h-2 rounded-full',
                backendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
              )}
            />
            <span className="font-mono text-[11px] font-semibold">
              {backendOnline ? 'Engine Online' : 'Offline'}
            </span>
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleDark}
            aria-label="Toggle theme"
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-slate-100 dark:bg-obsidian-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-obsidian-800 border border-slate-200/80 dark:border-obsidian-800 transition-all hover:scale-105 active:scale-95"
            title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </div>

      {/* Mobile subnav */}
      <div className="md:hidden flex border-t border-slate-200 dark:border-obsidian-800 bg-slate-50/70 dark:bg-obsidian-900/70 px-4 py-2 gap-1.5 overflow-x-auto">
        {NAV_TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all select-none',
                isActive
                  ? 'bg-white dark:bg-obsidian-800 text-slate-950 dark:text-white shadow-sm border border-slate-200 dark:border-obsidian-700'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              )}
            >
              <Icon
                size={13}
                className={isActive ? 'text-brand-600 dark:text-cyan-400' : 'text-slate-400'}
              />
              {label}
            </button>
          )
        })}
      </div>
    </header>
  )
}
