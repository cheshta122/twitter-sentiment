/**
 * components/WordCloudPanel.jsx
 * Displays server-generated word cloud with loading state and zoom container.
 * Strictly emoji-free.
 */

import { Loader2, Cloud } from 'lucide-react'

export default function WordCloudPanel({ image, loading }) {
  return (
    <div className="card animate-slide-up text-left border">
      <div className="flex items-center justify-between gap-2 mb-3 border-b border-slate-100 dark:border-obsidian-800 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-indigo-50 dark:bg-obsidian-800 text-indigo-600 dark:text-cyan-400 flex items-center justify-center">
            <Cloud size={13} />
          </div>
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Lexical Word Cloud
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          TF-IDF Weighted
        </span>
      </div>

      <div className="relative rounded-xl overflow-hidden bg-slate-50/80 dark:bg-obsidian-950/60 min-h-[220px] flex items-center justify-center border border-slate-100 dark:border-obsidian-800/80 group">
        {loading && (
          <div className="flex flex-col items-center gap-2.5 text-slate-400 py-10">
            <Loader2 size={24} className="animate-spin text-brand-500 dark:text-cyan-400" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 font-mono">
              Generating lexical cloud...
            </span>
          </div>
        )}

        {!loading && image && (
          <div className="relative w-full overflow-hidden flex items-center justify-center p-2">
            <img
              src={image}
              alt="Lexical Word Cloud"
              className="w-full h-auto object-contain rounded-lg max-h-[240px] transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        )}

        {!loading && !image && (
          <div className="py-12 text-center text-slate-400 text-xs">
            No lexical visualization data available for this query.
          </div>
        )}
      </div>
    </div>
  )
}
