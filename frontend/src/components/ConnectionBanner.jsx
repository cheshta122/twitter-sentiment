/**
 * components/ConnectionBanner.jsx
 * Diagnostic banner displayed when the FastAPI backend is offline or Vite proxy reports ECONNREFUSED.
 * Provides actionable startup commands and an instant reconnect button.
 * Strictly emoji-free.
 */

import { AlertCircle, RefreshCw, Terminal, CheckCircle2 } from 'lucide-react'

export default function ConnectionBanner({ onRetry }) {
  return (
    <div className="rounded-2xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/80 p-4 text-rose-900 dark:text-rose-200 text-xs text-left space-y-2.5 shadow-sm animate-fade-in backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertCircle size={18} className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm text-rose-950 dark:text-rose-100">
              TweetSense Intelligence Engine Disconnected
            </p>
            <p className="text-rose-700 dark:text-rose-300 mt-0.5 leading-relaxed">
              Unable to reach the FastAPI analytics server at <code className="font-mono bg-rose-100 dark:bg-rose-900/60 px-1.5 py-0.5 rounded text-[11px] font-semibold">http://localhost:8000</code>.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold transition-all shadow-sm active:scale-95 text-xs"
        >
          <RefreshCw size={12} />
          <span>Retry Connection</span>
        </button>
      </div>

      <div className="pt-2.5 border-t border-rose-200/60 dark:border-rose-900/60 flex items-center gap-2 text-rose-800 dark:text-rose-300">
        <Terminal size={13} className="shrink-0" />
        <span className="text-[11px] font-mono">
          Startup Command: <span className="bg-rose-100/80 dark:bg-rose-900/50 px-2 py-0.5 rounded font-bold">cd backend &amp;&amp; venv\Scripts\activate &amp;&amp; python main.py</span>
        </span>
      </div>
    </div>
  )
}
