

import { useState, useMemo } from 'react'
import { useStore } from '@/store/useStore'
import { COMPOUND_MAP, COMPOUNDS } from '@/lib/compounds'
import { formatDateShort, todayStr } from '@/lib/utils'

export default function LogPage() {
  const doseLog = useStore(s => s.doseLog)
  const [filterCompound, setFilterCompound] = useState<string>('all')
  const [filterDays, setFilterDays] = useState<number>(30)

  const usedCompounds = useMemo(() => {
    const names = new Set(doseLog.map(d => d.compoundName))
    return COMPOUNDS.filter(c => names.has(c.name))
  }, [doseLog])

  const cutoff = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() - filterDays)
    return d.toISOString().slice(0, 10)
  }, [filterDays])

  const filtered = useMemo(() => {
    return doseLog
      .filter(d => d.date >= cutoff)
      .filter(d => filterCompound === 'all' || d.compoundName === filterCompound)
      .sort((a, b) => b.loggedAt.localeCompare(a.loggedAt))
  }, [doseLog, filterCompound, cutoff])

  // Group by date
  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    for (const entry of filtered) {
      if (!map.has(entry.date)) map.set(entry.date, [])
      map.get(entry.date)!.push(entry)
    }
    return [...map.entries()].sort(([a], [b]) => b.localeCompare(a))
  }, [filtered])

  const today = todayStr()

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header
        className="sticky top-0 z-10 px-4 py-3"
        style={{ background: 'rgba(8,11,16,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--s2)' }}
      >
        <h1 className="text-xl font-black" style={{ color: 'var(--t1)' }}>Dose Log</h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--t3)' }}>
          {filtered.length} entries
        </p>
      </header>

      <div className="px-4 py-4 space-y-4">
        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {/* Days filter */}
          {[7, 14, 30, 90].map(d => (
            <button
              key={d}
              onClick={() => setFilterDays(d)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
              style={{
                background: filterDays === d ? 'var(--acc)' : 'var(--s2)',
                color: filterDays === d ? '#080B10' : 'var(--t3)',
              }}
            >
              {d}d
            </button>
          ))}
          <div className="w-px flex-shrink-0" style={{ background: 'var(--s2)' }} />
          {/* Compound filter */}
          <button
            onClick={() => setFilterCompound('all')}
            className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
            style={{
              background: filterCompound === 'all' ? 'var(--acc2)' : 'var(--s2)',
              color: filterCompound === 'all' ? '#080B10' : 'var(--t3)',
            }}
          >
            All
          </button>
          {usedCompounds.map(c => (
            <button
              key={c.name}
              onClick={() => setFilterCompound(filterCompound === c.name ? 'all' : c.name)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
              style={{
                background: filterCompound === c.name ? c.color : 'var(--s2)',
                color: filterCompound === c.name ? '#080B10' : 'var(--t3)',
              }}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Log entries */}
        {grouped.length === 0 ? (
          <div
            className="rounded-2xl p-8 text-center"
            style={{ background: 'var(--s1)', border: '1px dashed var(--s2)' }}
          >
            <span className="text-4xl block mb-2">📋</span>
            <p className="text-sm" style={{ color: 'var(--t3)' }}>
              No doses logged yet
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--t3)' }}>
              Check off your doses on the Today tab
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {grouped.map(([date, entries]) => (
              <div key={date}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold" style={{ color: date === today ? 'var(--acc)' : 'var(--t3)' }}>
                    {date === today ? 'Today' : formatDateShort(date)}
                  </span>
                  <div className="flex-1 h-px" style={{ background: 'var(--s2)' }} />
                  <span className="text-xs" style={{ color: 'var(--t3)' }}>{entries.length}</span>
                </div>
                <div className="space-y-1.5">
                  {entries.map(entry => {
                    const compound = COMPOUND_MAP[entry.compoundName]
                    const color = compound?.color ?? '#4F9CF9'
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl"
                        style={{ background: 'var(--s1)', border: '1px solid var(--s2)' }}
                      >
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ background: color }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: 'var(--t1)' }}>
                            {entry.compoundName}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--t3)' }}>
                            {entry.dose} {entry.unit}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-xs font-medium" style={{ color: 'var(--t3)' }}>
                            {entry.time}
                          </p>
                          <p className="text-xs" style={{ color: 'var(--t3)' }}>
                            {new Date(entry.loggedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
