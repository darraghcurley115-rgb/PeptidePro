

import { useState } from 'react'
import { useStore } from '@/store/useStore'
import { COMPOUNDS } from '@/lib/compounds'
import { todayStr } from '@/lib/utils'

const APP_VERSION = '1.0.0'

export default function ProfilePage() {
  const doseLog = useStore(s => s.doseLog)
  const cycles = useStore(s => s.cycles)
  const moods = useStore(s => s.moods)
  const logWeight = useStore(s => s.logWeight)
  const weights = useStore(s => s.weights)

  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg')
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const latestWeight = [...weights].sort((a, b) => b.date.localeCompare(a.date))[0]

  function handleLogWeight() {
    const val = parseFloat(weight)
    if (isNaN(val) || val <= 0) return
    const inKg = weightUnit === 'lbs' ? val / 2.2046 : val
    logWeight(todayStr(), Math.round(inKg * 10) / 10)
    setWeight('')
  }

  function handleClearData() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('peptidepro-store')
      window.location.reload()
    }
  }

  const totalDays = cycles.length > 0
    ? Math.round(
        cycles.reduce((sum, c) => {
          const s = new Date(c.startDate + 'T00:00:00')
          const e = new Date(c.endDate + 'T00:00:00')
          return sum + (e.getTime() - s.getTime()) / 86400000
        }, 0)
      )
    : 0

  return (
    <div className="flex flex-col min-h-full">
      <header
        className="sticky top-0 z-10 px-4 py-3"
        style={{ background: 'rgba(8,11,16,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--s2)' }}
      >
        <h1 className="text-xl font-black" style={{ color: 'var(--t1)' }}>Profile</h1>
      </header>

      <div className="px-4 py-5 space-y-6">
        {/* Avatar + stats */}
        <div className="rounded-2xl p-5" style={{ background: 'var(--s1)', border: '1px solid var(--s2)' }}>
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
              style={{ background: 'var(--s2)' }}
            >
              💉
            </div>
            <div>
              <p className="text-lg font-bold" style={{ color: 'var(--t1)' }}>Your Protocol</p>
              <p className="text-xs" style={{ color: 'var(--t3)' }}>PeptidePro v{APP_VERSION}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            {[
              { label: 'Cycles', value: cycles.length },
              { label: 'Doses Logged', value: doseLog.length },
              { label: 'Mood Entries', value: moods.length },
            ].map(({ label, value }) => (
              <div key={label} className="text-center py-3 rounded-xl" style={{ background: 'var(--s2)' }}>
                <p className="text-xl font-black" style={{ color: 'var(--t1)' }}>{value}</p>
                <p className="text-[10px] mt-0.5" style={{ color: 'var(--t3)' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Weight tracker */}
        <div className="rounded-2xl p-4" style={{ background: 'var(--s1)', border: '1px solid var(--s2)' }}>
          <h3 className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--t3)' }}>
            Weight
          </h3>
          {latestWeight && (
            <p className="text-sm mb-3" style={{ color: 'var(--t3)' }}>
              Last logged: <span style={{ color: 'var(--t1)', fontWeight: 600 }}>{latestWeight.value} kg</span>
              <span className="ml-2 text-xs">{latestWeight.date}</span>
            </p>
          )}
          <div className="flex gap-2">
            <input
              type="number"
              value={weight}
              onChange={e => setWeight(e.target.value)}
              placeholder={`Weight in ${weightUnit}`}
              className="flex-1 rounded-xl px-3 py-2.5 text-sm"
              style={{ background: 'var(--s2)', color: 'var(--t1)', border: '1px solid var(--s2)' }}
              step="0.1"
              min="0"
            />
            <button
              onClick={() => setWeightUnit(u => u === 'kg' ? 'lbs' : 'kg')}
              className="px-3 py-2.5 rounded-xl text-xs font-semibold"
              style={{ background: 'var(--s2)', color: 'var(--t3)' }}
            >
              {weightUnit}
            </button>
            <button
              onClick={handleLogWeight}
              className="px-4 py-2.5 rounded-xl text-xs font-bold"
              style={{ background: 'var(--acc)', color: '#080B10' }}
            >
              Log
            </button>
          </div>
        </div>

        {/* Compound reference */}
        <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--s1)', border: '1px solid var(--s2)' }}>
          <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--s2)' }}>
            <h3 className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>
              Compound Reference ({COMPOUNDS.length})
            </h3>
          </div>
          <div className="divide-y" style={{ borderColor: 'var(--s2)' }}>
            {COMPOUNDS.map(c => (
              <div key={c.name} className="flex items-center gap-3 px-4 py-3">
                <div
                  className="w-8 h-8 rounded-xl flex-shrink-0"
                  style={{ background: `${c.color}22`, border: `1.5px solid ${c.color}55` }}
                >
                  <div
                    className="w-full h-full rounded-xl flex items-center justify-center"
                  >
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }} />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate" style={{ color: 'var(--t1)' }}>
                    {c.name}
                  </p>
                  <p className="text-xs truncate" style={{ color: 'var(--t3)' }}>
                    {c.description}
                  </p>
                </div>
                <div className="flex-shrink-0 text-right">
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: `${c.color}22`, color: c.color }}
                  >
                    {c.category}
                  </span>
                  <p className="text-[10px] mt-1" style={{ color: 'var(--t3)' }}>
                    {c.defaultDose} {c.defaultUnit}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Danger zone */}
        <div className="rounded-2xl p-4" style={{ background: 'var(--s1)', border: '1px solid rgba(248,113,113,0.2)' }}>
          <h3 className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#F87171' }}>
            Data Management
          </h3>
          {!showClearConfirm ? (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="w-full py-2.5 rounded-xl text-xs font-semibold"
              style={{ background: 'rgba(248,113,113,0.1)', color: '#F87171', border: '1px solid rgba(248,113,113,0.25)' }}
            >
              Reset All Data
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-center" style={{ color: '#F87171' }}>
                This will permanently erase all your data. Are you sure?
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl text-xs font-semibold"
                  style={{ background: 'var(--s2)', color: 'var(--t3)' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearData}
                  className="flex-1 py-2.5 rounded-xl text-xs font-bold"
                  style={{ background: '#F87171', color: '#080B10' }}
                >
                  Yes, Reset
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="text-center pb-4">
          <p className="text-[10px]" style={{ color: 'var(--t3)' }}>
            PeptidePro v{APP_VERSION} · Not medical advice
          </p>
        </div>
      </div>
    </div>
  )
}
