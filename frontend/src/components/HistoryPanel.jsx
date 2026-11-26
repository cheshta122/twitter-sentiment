/**
 * components/HistoryPanel.jsx
 * Collapsible panel showing past searches.
 */

import { History, X, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

export default function HistoryPanel({ history, onSelect, onClear }) {
  const [open, setOpen] = useState(false)

  if (!history || history.length === 0) return null

  return (
    <div className="card animate-fade-in">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between text-sm font-semibold
                   text-gray-600 dark:text-gray-400"
      >
        <span className="flex items-center gap-2">
          <History size={14} />
          Recent Searches ({history.length})
        </span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {open && (
        <div className="mt-3 space-y-1">
          {history.map((h, i) => (
            <button
              key={i}
              onClick={() => onSelect(h)}
              className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-gray-50
                         dark:hover:bg-gray-800 flex items-center gap-3 transition-colors"
            >
              <span className="flex-1 font-medium">{h.query}</span>
              <span className="text-xs text-gray-400 capitalize">{h.searchBy}</span>
            </button>
          ))}
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-xs text-rose-500 hover:text-rose-600
                       mt-2 ml-1 transition-colors"
          >
            <X size={11} /> Clear history
          </button>
        </div>
      )}
    </div>
  )
}
