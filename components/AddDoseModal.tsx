'use client'

import { useState } from 'react'
import { useStore } from '@/store/useStore'
import { COMPOUNDS, UNITS, TIME_SLOTS, DAYS_SHORT } from '@/lib/compounds'

interface Props {
  cycleId: string
  onClose: () => void
}

export default function AddDoseModal({ cycleId, onClose }: Props) {
  const addScheduledDose = useStore(s => s.addScheduledDose)

  const [compound, setCompound] = useState(COMPOUNDS[0].name)
  const [dose, setDose] = useState(String(COMPOUNDS[0].defaultDose))
  const [unit, setUnit] = useState(COMPOUNDS[0].defaultUnit)
  const [time, setTime] = useState<string>('Morning')
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6])
  const [notes, setNotes] = useState('')

  const selected = COMPOUNDS.find(c => c.name === compound)!

  function handleCompoundChange(name: string) {
    const c = COMPOUNDS.find(x => x.name === name)!
    setCompound(name)
    setDose(String(c.defaultDose))
    setUnit(c.defaultUnit)
  }

  function toggleDay(d: number) {
    setDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])
  }

  function handleSave() {
    if (!dose || days.length === 0) return
    addScheduledDose(cycleId, {
      compoundName: compound,
      dose: parseFloat(dose),
      unit,
      time,
      days: [...days].sort(),
      notes: notes || undefined,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(8,11,16,0.8)', backdropFilter: 'blur(4px)' }}>
      <div
        className="w-full max-w-app rounded-t-3xl p-5 pb-10 space-y-5"
        style={{ background: 'var(--s1)', border: '1px solid var(--s2)', borderBottom: 'none' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold" style={{ color: 'var(--t1)' }}>Add Dose</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--s2)', color: 'var(--t3)' }}>
            ✕
          </button>
        </div>

        {/* Compound picker */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>
            Compound
          </label>
          <select
            value={compound}
            onChange={e => handleCompoundChange(e.target.value)}
            className="w-full rounded-xl px-3 py-3 text-sm font-medium appearance-none"
            style={{ background: 'var(--s2)', color: 'var(--t1)', border: '1px solid var(--s2)' }}
          >
            {COMPOUNDS.map(c => (
              <option key={c.name} value={c.name}>{c.name} — {c.category}</option>
            ))}
          </select>
        </div>

        {/* Dose + Unit */}
        <div className="flex gap-3">
          <div className="flex-1 space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>Dose</label>
            <input
              type="number"
              value={dose}
              onChange={e => setDose(e.target.value)}
              className="w-full rounded-xl px-3 py-3 text-sm font-medium"
              style={{ background: 'var(--s2)', color: 'var(--t1)', border: '1px solid var(--s2)' }}
              placeholder="0"
              step="any"
              min="0"
            />
          </div>
          <div className="w-28 space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>Unit</label>
            <select
              value={unit}
              onChange={e => setUnit(e.target.value)}
              className="w-full rounded-xl px-3 py-3 text-sm font-medium appearance-none"
              style={{ background: 'var(--s2)', color: 'var(--t1)', border: '1px solid var(--s2)' }}
            >
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>

        {/* Time slot */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>Time of Day</label>
          <div className="flex gap-2">
            {TIME_SLOTS.map(slot => (
              <button
                key={slot}
                onClick={() => setTime(slot)}
                className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
                style={{
                  background: time === slot ? 'var(--acc)' : 'var(--s2)',
                  color: time === slot ? '#080B10' : 'var(--t3)',
                }}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* Days */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>Days</label>
          <div className="flex gap-1.5">
            {DAYS_SHORT.map((label, idx) => (
              <button
                key={idx}
                onClick={() => toggleDay(idx)}
                className="flex-1 h-9 rounded-xl text-xs font-bold transition-all"
                style={{
                  background: days.includes(idx) ? 'var(--acc)' : 'var(--s2)',
                  color: days.includes(idx) ? '#080B10' : 'var(--t3)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>Notes (optional)</label>
          <input
            type="text"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="w-full rounded-xl px-3 py-3 text-sm"
            style={{ background: 'var(--s2)', color: 'var(--t1)', border: '1px solid var(--s2)' }}
            placeholder="e.g. Sub-Q injection, left side"
          />
        </div>

        {/* Save */}
        <button
          onClick={handleSave}
          disabled={!dose || days.length === 0}
          className="w-full py-3.5 rounded-xl text-sm font-bold transition-all active:scale-[0.98]"
          style={{ background: 'var(--acc)', color: '#080B10', opacity: (!dose || days.length === 0) ? 0.4 : 1 }}
        >
          Add to Schedule
        </button>
      </div>
    </div>
  )
}
