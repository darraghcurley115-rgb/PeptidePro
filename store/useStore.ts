'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { uid, todayStr, dayOfWeek, tomorrowStr } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ScheduledDose {
  id: string
  compoundName: string
  dose: number
  unit: string
  time: string        // 'Morning' | 'Afternoon' | 'Evening' | 'Bedtime'
  days: number[]      // 0=Sun … 6=Sat
  notes?: string
}

export interface Cycle {
  id: string
  name: string
  goal?: string
  startDate: string   // YYYY-MM-DD
  endDate: string     // YYYY-MM-DD
  active: boolean
  scheduledDoses: ScheduledDose[]
}

export interface DoseLogEntry {
  id: string
  date: string          // YYYY-MM-DD
  compoundName: string
  dose: number
  unit: string
  time: string
  scheduledDoseId?: string
  cycleId?: string
  loggedAt: string      // ISO timestamp
  notes?: string
}

export type MoodType = 'great' | 'good' | 'tired' | 'off'

export interface MoodEntry {
  date: string
  mood: MoodType
}

export interface WeightEntry {
  date: string
  value: number         // kg
}

// ─── State ────────────────────────────────────────────────────────────────────

interface AppState {
  cycles: Cycle[]
  doseLog: DoseLogEntry[]
  /** date -> array of scheduledDose IDs that were checked off */
  completedMap: Record<string, string[]>
  moods: MoodEntry[]
  weights: WeightEntry[]
  onboardingDone: boolean

  // ── Cycle actions ──────────────────────────────────────────────────────────
  addCycle: (cycle: Omit<Cycle, 'id'>) => string
  updateCycle: (id: string, updates: Partial<Omit<Cycle, 'id'>>) => void
  deleteCycle: (id: string) => void
  setActiveCycle: (id: string) => void
  deactivateAllCycles: () => void

  // ── ScheduledDose actions ─────────────────────────────────────────────────
  addScheduledDose: (cycleId: string, dose: Omit<ScheduledDose, 'id'>) => void
  updateScheduledDose: (cycleId: string, doseId: string, updates: Partial<Omit<ScheduledDose, 'id'>>) => void
  removeScheduledDose: (cycleId: string, doseId: string) => void

  // ── Dose toggle ───────────────────────────────────────────────────────────
  toggleDose: (date: string, scheduledDose: ScheduledDose, cycleId: string) => void

  // ── Mood / weight ─────────────────────────────────────────────────────────
  setMood: (date: string, mood: MoodType) => void
  logWeight: (date: string, value: number) => void

  // ── Misc ──────────────────────────────────────────────────────────────────
  completeOnboarding: () => void

  // ── Selectors (pure) ──────────────────────────────────────────────────────
  getActiveCycle: () => Cycle | undefined
  getDosesForDate: (date: string) => ScheduledDose[]
  getCompletedForDate: (date: string) => string[]
  getMoodForDate: (date: string) => MoodType | undefined
  calculateStreak: () => number
  getAdherenceByDate: (days?: number) => { date: string; pct: number }[]
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      cycles: [],
      doseLog: [],
      completedMap: {},
      moods: [],
      weights: [],
      onboardingDone: false,

      // ── Cycle ──────────────────────────────────────────────────────────────
      addCycle: (cycle) => {
        const id = uid()
        set(s => ({
          cycles: [...s.cycles, { ...cycle, id }],
        }))
        return id
      },

      updateCycle: (id, updates) =>
        set(s => ({
          cycles: s.cycles.map(c => (c.id === id ? { ...c, ...updates } : c)),
        })),

      deleteCycle: (id) =>
        set(s => ({
          cycles: s.cycles.filter(c => c.id !== id),
          doseLog: s.doseLog.filter(d => d.cycleId !== id),
        })),

      setActiveCycle: (id) =>
        set(s => ({
          cycles: s.cycles.map(c => ({ ...c, active: c.id === id })),
        })),

      deactivateAllCycles: () =>
        set(s => ({ cycles: s.cycles.map(c => ({ ...c, active: false })) })),

      // ── ScheduledDose ──────────────────────────────────────────────────────
      addScheduledDose: (cycleId, dose) =>
        set(s => ({
          cycles: s.cycles.map(c =>
            c.id === cycleId
              ? { ...c, scheduledDoses: [...c.scheduledDoses, { ...dose, id: uid() }] }
              : c
          ),
        })),

      updateScheduledDose: (cycleId, doseId, updates) =>
        set(s => ({
          cycles: s.cycles.map(c =>
            c.id === cycleId
              ? {
                  ...c,
                  scheduledDoses: c.scheduledDoses.map(d =>
                    d.id === doseId ? { ...d, ...updates } : d
                  ),
                }
              : c
          ),
        })),

      removeScheduledDose: (cycleId, doseId) =>
        set(s => ({
          cycles: s.cycles.map(c =>
            c.id === cycleId
              ? { ...c, scheduledDoses: c.scheduledDoses.filter(d => d.id !== doseId) }
              : c
          ),
        })),

      // ── Toggle dose ────────────────────────────────────────────────────────
      toggleDose: (date, scheduledDose, cycleId) => {
        set(s => {
          const prev = s.completedMap[date] ?? []
          const isCompleted = prev.includes(scheduledDose.id)

          const completedMap = {
            ...s.completedMap,
            [date]: isCompleted
              ? prev.filter(id => id !== scheduledDose.id)
              : [...prev, scheduledDose.id],
          }

          // Add/remove log entry
          let doseLog = s.doseLog
          if (isCompleted) {
            doseLog = doseLog.filter(
              e => !(e.date === date && e.scheduledDoseId === scheduledDose.id)
            )
          } else {
            doseLog = [
              ...doseLog,
              {
                id: uid(),
                date,
                compoundName: scheduledDose.compoundName,
                dose: scheduledDose.dose,
                unit: scheduledDose.unit,
                time: scheduledDose.time,
                scheduledDoseId: scheduledDose.id,
                cycleId,
                loggedAt: new Date().toISOString(),
              },
            ]
          }

          return { completedMap, doseLog }
        })
      },

      // ── Mood / weight ──────────────────────────────────────────────────────
      setMood: (date, mood) =>
        set(s => ({
          moods: [
            ...s.moods.filter(m => m.date !== date),
            { date, mood },
          ],
        })),

      logWeight: (date, value) =>
        set(s => ({
          weights: [
            ...s.weights.filter(w => w.date !== date),
            { date, value },
          ],
        })),

      completeOnboarding: () => set({ onboardingDone: true }),

      // ── Selectors ──────────────────────────────────────────────────────────
      getActiveCycle: () => get().cycles.find(c => c.active),

      getDosesForDate: (date) => {
        const cycle = get().getActiveCycle()
        if (!cycle) return []
        const dow = dayOfWeek(date)
        return cycle.scheduledDoses.filter(d => d.days.includes(dow))
      },

      getCompletedForDate: (date) => get().completedMap[date] ?? [],

      getMoodForDate: (date) => get().moods.find(m => m.date === date)?.mood,

      calculateStreak: () => {
        const { completedMap, getActiveCycle, getDosesForDate } = get()
        let streak = 0
        const d = new Date()
        d.setDate(d.getDate() - 1) // start from yesterday

        while (true) {
          const dateKey = d.toISOString().slice(0, 10)
          const scheduled = getDosesForDate(dateKey)
          if (scheduled.length === 0) {
            d.setDate(d.getDate() - 1)
            if (streak === 0 && d < new Date('2000-01-01')) break
            // skip days with no doses scheduled
            continue
          }
          const completed = completedMap[dateKey] ?? []
          const allDone = scheduled.every(s => completed.includes(s.id))
          if (!allDone) break
          streak++
          d.setDate(d.getDate() - 1)
          if (streak > 365) break
        }

        // Also count today if all done
        const today = todayStr()
        const todayScheduled = getDosesForDate(today)
        if (todayScheduled.length > 0) {
          const todayCompleted = completedMap[today] ?? []
          if (todayScheduled.every(s => todayCompleted.includes(s.id))) {
            streak++
          }
        }

        return streak
      },

      getAdherenceByDate: (days = 30) => {
        const { completedMap, getDosesForDate } = get()
        const result: { date: string; pct: number }[] = []
        const d = new Date()
        for (let i = days - 1; i >= 0; i--) {
          const dd = new Date(d)
          dd.setDate(d.getDate() - i)
          const dateKey = dd.toISOString().slice(0, 10)
          const scheduled = getDosesForDate(dateKey)
          if (scheduled.length === 0) {
            result.push({ date: dateKey, pct: 0 })
            continue
          }
          const completed = completedMap[dateKey] ?? []
          const pct = Math.round((completed.length / scheduled.length) * 100)
          result.push({ date: dateKey, pct })
        }
        return result
      },
    }),
    {
      name: 'peptidepro-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
