

import { useState } from 'react'
import { useStore } from '@/store/useStore'
import { COMPOUND_MAP } from '@/lib/compounds'
import { formatDateShort, todayStr } from '@/lib/utils'
import AddCycleModal from '@/components/AddCycleModal'
import AddDoseModal from '@/components/AddDoseModal'

const DAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export default function CyclePage() {
  const cycles = useStore(s => s.cycles)
  const deleteCycle = useStore(s => s.deleteCycle)
  const setActiveCycle = useStore(s => s.setActiveCycle)
  const removeScheduledDose = useStore(s => s.removeScheduledDose)

  const [showAddCycle, setShowAddCycle] = useState(false)
  const [addDoseFor, setAddDoseFor] = useState<string | null>(null)
  const [expandedCycle, setExpandedCycle] = useState<string | null>(
    cycles.find(c => c.active)?.id ?? null
  )

  const activeCycle = cycles.find(c => c.active)

  const sorted = [...cycles].sort((a, b) => {
    if (a.active && !b.active) return -1
    if (!a.active && b.active) return 1
    return b.startDate.localeCompare(a.startDate)
  })

  // Cycle duration in days
  function cycleDuration(c: typeof cycles[0]) {
    const start = new Date(c.startDate + 'T00:00:00')
    const end = new Date(c.endDate + 'T00:00:00')
    return Math.round((end.getTime() - start.getTime()) / 86400000)
  }

  // Days elapsed
  function daysElapsed(c: typeof cycles[0]) {
    const start = new Date(c.startDate + 'T00:00:00')
    const now = new Date()
    return Math.max(0, Math.round((now.getTime() - start.getTime()) / 86400000))
  }

  return (
    <div className="flex flex-col min-h-full">
      <header
        className="sticky top-0 z-10 px-4 py-3 flex items-center justify-between"
        style={{ background: 'rgba(8,11,16,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--s2)' }}
      >
        <div>
          <h1 className="text-xl font-black" style={{ color: 'var(--t1)' }}>Cycles</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--t3)' }}>
            {cycles.length} cycle{cycles.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setShowAddCycle(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold"
          style={{ background: 'var(--acc)', color: '#080B10' }}
        >
          <span className="text-lg leading-none">+</span>
          New
        </button>
      </header>

      <div className="px-4 py-4 space-y-3">
        {cycles.length === 0 ? (
          <div
            className="rounded-2xl p-8 text-center space-y-3"
            style={{ background: 'var(--s1)', border: '1px dashed var(--s2)' }}
          >
            <span className="text-4xl block">🔬</span>
            <p className="text-sm font-medium" style={{ color: 'var(--t3)' }}>
              No cycles yet
            </p>
            <p className="text-xs" style={{ color: 'var(--t3)' }}>
              Create a cycle to start tracking your protocol
            </p>
            <button
              onClick={() => setShowAddCycle(true)}
              className="mt-2 px-5 py-2.5 rounded-xl text-sm font-bold"
              style={{ background: 'var(--acc)', color: '#080B10' }}
            >
              Create First Cycle
            </button>
          </div>
        ) : (
          sorted.map(cycle => {
            const isExpanded = expandedCycle === cycle.id
            const duration = cycleDuration(cycle)
            const elapsed = daysElapsed(cycle)
            const progress = Math.min(100, Math.round((elapsed / Math.max(1, duration)) * 100))

            return (
              <div
                key={cycle.id}
                className="rounded-2xl overflow-hidden"
                style={{ background: 'var(--s1)', border: `1px solid ${cycle.active ? 'rgba(79,156,249,0.4)' : 'var(--s2)'}` }}
              >
                {/* Cycle header */}
                <button
                  onClick={() => setExpandedCycle(isExpanded ? null : cycle.id)}
                  className="w-full px-4 py-4 text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {cycle.active && (
                          <span
                            className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(79,156,249,0.2)', color: 'var(--acc)' }}
                          >
                            Active
                          </span>
                        )}
                        <span className="text-sm font-bold truncate" style={{ color: 'var(--t1)' }}>
                          {cycle.name}
                        </span>
                      </div>
                      {cycle.goal && (
                        <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--t3)' }}>
                          {cycle.goal}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs" style={{ color: 'var(--t3)' }}>
                          {formatDateShort(cycle.startDate)} → {formatDateShort(cycle.endDate)}
                        </span>
                        <span className="text-xs font-medium" style={{ color: 'var(--t3)' }}>
                          {cycle.scheduledDoses.length} dose{cycle.scheduledDoses.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                    <svg
                      width="16" height="16" viewBox="0 0 16 16" fill="none"
                      style={{ color: 'var(--t3)', transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0, marginTop: 2 }}
                    >
                      <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>

                  {/* Progress bar */}
                  {cycle.active && (
                    <div className="mt-3">
                      <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--t3)' }}>
                        <span>Day {elapsed}</span>
                        <span>{progress}%</span>
                        <span>{duration - elapsed}d left</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--s2)' }}>
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${progress}%`, background: 'var(--acc)' }}
                        />
                      </div>
                    </div>
                  )}
                </button>

                {/* Expanded content */}
                {isExpanded && (
                  <div style={{ borderTop: '1px solid var(--s2)' }}>
                    {/* Scheduled doses */}
                    {cycle.scheduledDoses.length > 0 && (
                      <div className="px-4 py-3 space-y-2">
                        {cycle.scheduledDoses.map(dose => {
                          const compound = COMPOUND_MAP[dose.compoundName]
                          const color = compound?.color ?? '#4F9CF9'
                          return (
                            <div
                              key={dose.id}
                              className="flex items-center gap-3 p-3 rounded-xl"
                              style={{ background: 'var(--s2)' }}
                            >
                              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold" style={{ color: 'var(--t1)' }}>
                                  {dose.compoundName}
                                </p>
                                <p className="text-xs" style={{ color: 'var(--t3)' }}>
                                  {dose.dose} {dose.unit} · {dose.time}
                                </p>
                                <div className="flex gap-1 mt-1">
                                  {DAYS_SHORT.map((d, i) => (
                                    <span
                                      key={i}
                                      className="text-[9px] font-bold w-5 h-5 rounded-full flex items-center justify-center"
                                      style={{
                                        background: dose.days.includes(i) ? color : 'var(--s1)',
                                        color: dose.days.includes(i) ? '#080B10' : 'var(--t3)',
                                      }}
                                    >
                                      {d}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <button
                                onClick={() => removeScheduledDose(cycle.id, dose.id)}
                                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                                style={{ background: 'rgba(248,113,113,0.15)', color: '#F87171' }}
                              >
                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                  <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                                </svg>
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="px-4 py-3 flex items-center gap-2" style={{ borderTop: '1px solid var(--s2)' }}>
                      <button
                        onClick={() => setAddDoseFor(cycle.id)}
                        className="flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                        style={{ background: 'rgba(79,156,249,0.15)', color: 'var(--acc)' }}
                      >
                        <span>+</span> Add Dose
                      </button>
                      {!cycle.active && (
                        <button
                          onClick={() => setActiveCycle(cycle.id)}
                          className="flex-1 py-2.5 rounded-xl text-xs font-semibold"
                          style={{ background: 'rgba(37,194,110,0.15)', color: 'var(--g)' }}
                        >
                          Set Active
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (confirm('Delete this cycle?')) deleteCycle(cycle.id)
                        }}
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: 'rgba(248,113,113,0.1)', color: '#F87171' }}
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M1.5 3.5h11M5.5 3.5V2.5h3V3.5M3 3.5l.75 8h6.5l.75-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {showAddCycle && <AddCycleModal onClose={() => setShowAddCycle(false)} />}
      {addDoseFor && <AddDoseModal cycleId={addDoseFor} onClose={() => setAddDoseFor(null)} />}
    </div>
  )
}
