'use client'

import { useStore, MoodType } from '@/store/useStore'
import { todayStr } from '@/lib/utils'

const MOODS: { type: MoodType; emoji: string; label: string }[] = [
  { type: 'great', emoji: '🤩', label: 'Great' },
  { type: 'good',  emoji: '😊', label: 'Good'  },
  { type: 'tired', emoji: '😴', label: 'Tired' },
  { type: 'off',   emoji: '😔', label: 'Off'   },
]

export default function MoodCheck() {
  const setMood = useStore(s => s.setMood)
  const getMoodForDate = useStore(s => s.getMoodForDate)
  const today = todayStr()
  const current = getMoodForDate(today)

  return (
    <div className="flex items-center justify-around gap-2">
      {MOODS.map(({ type, emoji, label }) => {
        const active = current === type
        return (
          <button
            key={type}
            onClick={() => setMood(today, active ? undefined as any : type)}
            className="flex flex-col items-center gap-1 flex-1 py-2.5 rounded-xl transition-all duration-150 active:scale-95"
            style={{
              background: active ? 'rgba(79,156,249,0.18)' : 'var(--s2)',
              border: `1.5px solid ${active ? 'var(--acc)' : 'transparent'}`,
            }}
          >
            <span className="text-2xl leading-none">{emoji}</span>
            <span
              className="text-[10px] font-medium"
              style={{ color: active ? 'var(--acc)' : 'var(--t3)' }}
            >
              {label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
