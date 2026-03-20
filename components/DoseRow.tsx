'use client'

import { COMPOUND_MAP } from '@/lib/compounds'
import type { ScheduledDose } from '@/store/useStore'
import { hexToRgba } from '@/lib/utils'

interface DoseRowProps {
  dose: ScheduledDose
  completed: boolean
  onToggle: () => void
  showTime?: boolean
}

const TIME_ICONS: Record<string, string> = {
  Morning:   '🌅',
  Afternoon: '☀️',
  Evening:   '🌆',
  Bedtime:   '🌙',
}

export default function DoseRow({ dose, completed, onToggle, showTime = true }: DoseRowProps) {
  const compound = COMPOUND_MAP[dose.compoundName]
  const color = compound?.color ?? '#4F9CF9'

  return (
    <button
      onClick={onToggle}
      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-150 active:scale-[0.98] text-left"
      style={{
        background: completed ? hexToRgba(color, 0.12) : 'var(--s1)',
        border: `1px solid ${completed ? hexToRgba(color, 0.35) : 'var(--s2)'}`,
      }}
    >
      {/* Checkbox */}
      <div
        className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200"
        style={{
          background: completed ? color : 'transparent',
          border: `2px solid ${completed ? color : 'var(--t3)'}`,
        }}
      >
        {completed && (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <polyline points="2.5,7 5.5,10 11.5,4" stroke="#080B10" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>

      {/* Compound color dot + name */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: color }}
          />
          <span
            className="font-semibold text-sm truncate"
            style={{ color: completed ? color : 'var(--t1)', opacity: completed ? 1 : 0.9 }}
          >
            {dose.compoundName}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs" style={{ color: 'var(--t3)' }}>
            {dose.dose} {dose.unit}
          </span>
          {compound?.category && (
            <>
              <span style={{ color: 'var(--t3)' }} className="text-xs">·</span>
              <span className="text-xs" style={{ color: 'var(--t3)' }}>{compound.category}</span>
            </>
          )}
        </div>
      </div>

      {/* Time badge */}
      {showTime && (
        <div
          className="flex-shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg"
          style={{ background: 'var(--s2)' }}
        >
          <span className="text-xs">{TIME_ICONS[dose.time] ?? '💉'}</span>
          <span className="text-xs font-medium" style={{ color: 'var(--t3)' }}>
            {dose.time}
          </span>
        </div>
      )}
    </button>
  )
}
