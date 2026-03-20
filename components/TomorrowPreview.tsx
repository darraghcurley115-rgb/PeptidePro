'use client'

import { useStore } from '@/store/useStore'
import { tomorrowStr } from '@/lib/utils'
import { COMPOUND_MAP } from '@/lib/compounds'

export default function TomorrowPreview() {
  const getDosesForDate = useStore(s => s.getDosesForDate)
  const tomorrow = tomorrowStr()
  const doses = getDosesForDate(tomorrow)

  if (doses.length === 0) return null

  return (
    <div className="rounded-xl overflow-hidden" style={{ background: 'var(--s1)', border: '1px solid var(--s2)' }}>
      <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: '1px solid var(--s2)' }}>
        <span className="text-base">🔭</span>
        <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--t3)' }}>
          Tomorrow
        </span>
        <span
          className="ml-auto text-xs font-semibold rounded-full px-2 py-0.5"
          style={{ background: 'var(--s2)', color: 'var(--t3)' }}
        >
          {doses.length} dose{doses.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="divide-y" style={{ divideColor: 'var(--s2)' }}>
        {doses.map(dose => {
          const compound = COMPOUND_MAP[dose.compoundName]
          const color = compound?.color ?? '#4F9CF9'
          return (
            <div key={dose.id} className="flex items-center gap-3 px-4 py-2.5">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: color }}
              />
              <span className="text-sm font-medium flex-1" style={{ color: 'var(--t1)' }}>
                {dose.compoundName}
              </span>
              <span className="text-xs" style={{ color: 'var(--t3)' }}>
                {dose.dose} {dose.unit}
              </span>
              <span className="text-xs ml-2" style={{ color: 'var(--t3)' }}>
                {dose.time}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
