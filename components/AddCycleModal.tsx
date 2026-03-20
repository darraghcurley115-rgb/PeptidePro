'use client'

import { useState } from 'react'
import { useStore } from '@/store/useStore'
import { todayStr } from '@/lib/utils'

interface Props {
  onClose: () => void
}

export default function AddCycleModal({ onClose }: Props) {
  const addCycle = useStore(s => s.addCycle)
  const deactivateAllCycles = useStore(s => s.deactivateAllCycles)

  const today = todayStr()
  // Default end = 12 weeks from now
  const defaultEnd = (() => {
    const d = new Date()
    d.setDate(d.getDate() + 84)
    return d.toISOString().slice(0, 10)
  })()

  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(defaultEnd)
  const [makeActive, setMakeActive] = useState(true)

  function handleSave() {
    if (!name.trim()) return
    if (makeActive) deactivateAllCycles()
    addCycle({
      name: name.trim(),
      goal: goal.trim() || undefined,
      startDate,
      endDate,
      active: makeActive,
      scheduledDoses: [],
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(8,11,16,0.8)', backdropFilter: 'blur(4px)' }}>
      <div
        className="w-full max-w-app rounded-t-3xl p-5 pb-10 space-y-5"
        style={{ background: 'var(--s1)', border: '1px solid var(--s2)', borderBottom: 'none' }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold" style={{ color: 'var(--t1)' }}>New Cycle</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--s2)', color: 'var(--t3)' }}>
            ✕
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>
            Cycle Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full rounded-xl px-3 py-3 text-sm font-medium"
            style={{ background: 'var(--s2)', color: 'var(--t1)', border: '1px solid var(--s2)' }}
            placeholder="e.g. Spring Healing Stack"
            autoFocus
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>Goal</label>
          <input
            type="text"
            value={goal}
            onChange={e => setGoal(e.target.value)}
            className="w-full rounded-xl px-3 py-3 text-sm"
            style={{ background: 'var(--s2)', color: 'var(--t1)', border: '1px solid var(--s2)' }}
            placeholder="e.g. Tendon repair + GH pulse"
          />
        </div>

        <div className="flex gap-3">
          <div className="flex-1 space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>Start</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full rounded-xl px-3 py-3 text-sm"
              style={{ background: 'var(--s2)', color: 'var(--t1)', border: '1px solid var(--s2)', colorScheme: 'dark' }}
            />
          </div>
          <div className="flex-1 space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--t3)' }}>End</label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full rounded-xl px-3 py-3 text-sm"
              style={{ background: 'var(--s2)', color: 'var(--t1)', border: '1px solid var(--s2)', colorScheme: 'dark' }}
            />
          </div>
        </div>

        <button
          onClick={() => setMakeActive(!makeActive)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-xl"
          style={{ background: 'var(--s2)' }}
        >
          <span className="text-sm font-medium" style={{ color: 'var(--t1)' }}>Set as active cycle</span>
          <div
            className="w-11 h-6 rounded-full relative transition-all"
            style={{ background: makeActive ? 'var(--acc)' : 'var(--t3)' }}
          >
            <div
              className="absolute top-0.5 w-5 h-5 rounded-full transition-all"
              style={{ background: '#fff', left: makeActive ? '22px' : '2px' }}
            />
          </div>
        </button>

        <button
          onClick={handleSave}
          disabled={!name.trim()}
          className="w-full py-3.5 rounded-xl text-sm font-bold transition-all active:scale-[0.98]"
          style={{ background: 'var(--acc)', color: '#080B10', opacity: !name.trim() ? 0.4 : 1 }}
        >
          Create Cycle
        </button>
      </div>
    </div>
  )
}
