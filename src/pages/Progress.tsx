

import { useMemo, useState } from 'react'
import { useStore } from '@/store/useStore'
import { COMPOUND_MAP, COMPOUNDS } from '@/lib/compounds'
import { formatDateShort } from '@/lib/utils'

const MOOD_EMOJI: Record<string, string> = {
  great: '🤩',
  good:  '😊',
  tired: '😴',
  off:   '😔',
}

export default function ProgressPage() {
  const getAdherenceByDate = useStore(s => s.getAdherenceByDate)
  const doseLog = useStore(s => s.doseLog)
  const moods = useStore(s => s.moods)
  const calculateStreak = useStore(s => s.calculateStreak)
  const [range, setRange] = useState<7 | 14 | 30>(14)

  const adherence = useMemo(() => getAdherenceByDate(range), [range, getAdherenceByDate])
  const streak = calculateStreak()
  const avgAdherence = useMemo(() => {
    const nonZero = adherence.filter(d => d.pct > 0)
    if (nonZero.length === 0) return 0
    return Math.round(nonZero.reduce((a, b) => a + b.pct, 0) / nonZero.length)
  }, [adherence])

  // Compound breakdown (total doses by compound in range)
  const compoundBreakdown = useMemo(() => {
    const cutoff = adherence[0]?.date ?? ''
    const entries = doseLog.filter(d => d.date >= cutoff)
    const map = new Map<string, number>()
    for (const e of entries) {
      map.set(e.compoundName, (map.get(e.compoundName) ?? 0) + 1)
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
  }, [doseLog, adherence])

  const maxCount = compoundBreakdown.reduce((m, [, n]) => Math.max(m, n), 1)

  // Mood breakdown
  const moodBreakdown = useMemo(() => {
    const cutoff = adherence[0]?.date ?? ''
    return moods.filter(m => m.date >= cutoff)
  }, [moods, adherence])

  const moodCounts = useMemo(() => {
    const c: Record<string, number> = { great: 0, good: 0, tired: 0, off: 0 }
    moodBreakdown.forEach(m => { c[m.mood] = (c[m.mood] ?? 0) + 1 })
    return c
  }, [moodBreakdown])

  const maxBar = Math.max(...adherence.map(d => d.pct), 1)

  return (
    <div className="flex flex-col min-h-full">
      <header
        className="sticky top-0 z-10 px-4 py-3"
        style={{ background: 'rgba(8,11,16,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--s2)' }}
      >
        <h1 className="text-xl font-black" style={{ color: 'var(--t1)' }}>Progress</h1>
      </header>

      <div className="px-4 py-5 space-y-6">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Streak', value: `${streak}🔥`, sub: 'days' },
            { label: 'Adherence', value: `${avgAdherence}%`, sub: `last ${range}d avg` },
            { label: 'Logged', value: doseLog.length, sub: 'total doses' },
          ].map(({ label, value, sub }) => (
            <div key={label} className="rounded-2xl p-4 text-center" style={{ background: 'var(--s1)', border: '1px solid var(--s2)' }}>
              <p className="text-xl font-black" style={{ color: 'var(--t1)' }}>{value}</p>
              <p className="text-[10px] mt-0.5 font-semibold uppercase tracking-wide" style={{ color: 'var(--t3)' }}>{label}</p>
              <p className="text-[10px]" style={{ color: 'var(--t3)' }}>{sub}</p>
            </div>
          ))}
        </div>

        {/* Range selector */}
        <div className="flex gap-2">
          {([7, 14, 30] as const).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
              style={{
                background: range === r ? 'var(--acc)' : 'var(--s2)',
                color: range === r ? '#080B10' : 'var(--t3)',
              }}
            >
              {r} days
            </button>
          ))}
        </div>

        {/* Adherence bar chart */}
        <div className="rounded-2xl p-4" style={{ background: 'var(--s1)', border: '1px solid var(--s2)' }}>
          <h3 className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--t3)' }}>
            Daily Adherence
          </h3>
          <div className="flex items-end gap-0.5 h-20">
            {adherence.map(({ date, pct }) => {
              const height = Math.max(2, (pct / 100) * 80)
              const color = pct >= 80 ? 'var(--g)' : pct >= 50 ? 'var(--a)' : pct > 0 ? 'var(--acc)' : 'var(--s2)'
              return (
                <div key={date} className="flex-1 flex flex-col items-center justify-end gap-1" title={`${formatDateShort(date)}: ${pct}%`}>
                  <div
                    className="w-full rounded-t-sm transition-all"
                    style={{ height: `${height}px`, background: color, minHeight: '2px' }}
                  />
                </div>
              )
            })}
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-[10px]" style={{ color: 'var(--t3)' }}>
              {formatDateShort(adherence[0]?.date ?? '')}
            </span>
            <span className="text-[10px]" style={{ color: 'var(--t3)' }}>Today</span>
          </div>

          {/* Legend */}
          <div className="flex gap-4 mt-3">
            {[
              { color: 'var(--g)', label: '≥80%' },
              { color: 'var(--a)', label: '50–79%' },
              { color: 'var(--acc)', label: '<50%' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: color }} />
                <span className="text-[10px]" style={{ color: 'var(--t3)' }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Compound breakdown */}
        {compoundBreakdown.length > 0 && (
          <div className="rounded-2xl p-4" style={{ background: 'var(--s1)', border: '1px solid var(--s2)' }}>
            <h3 className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--t3)' }}>
              Compound Frequency
            </h3>
            <div className="space-y-2.5">
              {compoundBreakdown.map(([name, count]) => {
                const compound = COMPOUND_MAP[name]
                const color = compound?.color ?? '#4F9CF9'
                const pct = Math.round((count / maxCount) * 100)
                return (
                  <div key={name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                        <span className="text-xs font-medium" style={{ color: 'var(--t1)' }}>{name}</span>
                      </div>
                      <span className="text-xs font-semibold" style={{ color: 'var(--t3)' }}>{count}×</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--s2)' }}>
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, background: color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Mood breakdown */}
        {moodBreakdown.length > 0 && (
          <div className="rounded-2xl p-4" style={{ background: 'var(--s1)', border: '1px solid var(--s2)' }}>
            <h3 className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--t3)' }}>
              Mood Log
            </h3>
            <div className="flex gap-3">
              {Object.entries(moodCounts).map(([mood, count]) => (
                <div
                  key={mood}
                  className="flex-1 text-center rounded-xl py-3"
                  style={{ background: 'var(--s2)' }}
                >
                  <span className="text-2xl block">{MOOD_EMOJI[mood]}</span>
                  <span className="text-lg font-bold block mt-1" style={{ color: 'var(--t1)' }}>{count}</span>
                  <span className="text-[10px] capitalize" style={{ color: 'var(--t3)' }}>{mood}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {compoundBreakdown.length === 0 && (
          <div
            className="rounded-2xl p-8 text-center"
            style={{ background: 'var(--s1)', border: '1px dashed var(--s2)' }}
          >
            <span className="text-4xl block mb-2">📈</span>
            <p className="text-sm" style={{ color: 'var(--t3)' }}>
              No data yet — start logging doses!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
