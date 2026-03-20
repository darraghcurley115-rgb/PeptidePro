import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { uid, todayStr, dayOfWeek } from '@/lib/utils'
import * as api from '@/lib/api'
import type { InitialData } from '@/lib/api'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ScheduledDose {
  id: string
  compoundName: string
  dose: number
  unit: string
  time: string
  days: number[]
  notes?: string
}

export interface Cycle {
  id: string
  name: string
  goal?: string
  startDate: string
  endDate: string
  active: boolean
  scheduledDoses: ScheduledDose[]
}

export interface DoseLogEntry {
  id: string
  date: string
  compoundName: string
  dose: number
  unit: string
  time: string
  scheduledDoseId?: string
  cycleId?: string
  loggedAt: string
  notes?: string
}

export type MoodType = 'great' | 'good' | 'tired' | 'off'

export interface MoodEntry {
  date: string
  mood: MoodType
}

export interface WeightEntry {
  date: string
  value: number
}

// ─── State interface ──────────────────────────────────────────────────────────

interface AppState {
  isLoaded: boolean
  cycles: Cycle[]
  doseLog: DoseLogEntry[]
  completedMap: Record<string, string[]>   // date → scheduledDose IDs
  moods: MoodEntry[]
  weights: WeightEntry[]

  // ── Hydration (called once on app boot from API) ───────────────────────────
  hydrate: (data: InitialData | null) => void

  // ── Cycle actions ──────────────────────────────────────────────────────────
  addCycle: (cycle: Omit<Cycle, 'id'>) => Promise<string>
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

  // ── Selectors ─────────────────────────────────────────────────────────────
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
      isLoaded: false,
      cycles: [],
      doseLog: [],
      completedMap: {},
      moods: [],
      weights: [],

      // ── Hydrate from API (null = API unavailable, fall back to localStorage) ─
      hydrate: (data) => {
        // Always mark loaded — even if API was unreachable
        if (!data) { set({ isLoaded: true }); return }

        const completedMap: Record<string, string[]> = {}
        // Rebuild completedMap from log entries + cycle scheduled dose IDs
        const { cycles } = get()
        const allCycles = data.cycles.length > 0 ? data.cycles : cycles

        for (const log of data.logs) {
          if (!log.scheduledDoseId) continue
          if (!completedMap[log.date]) completedMap[log.date] = []
          if (!completedMap[log.date].includes(log.scheduledDoseId)) {
            completedMap[log.date].push(log.scheduledDoseId)
          }
        }

        set({
          isLoaded: true,
          cycles:   allCycles,
          doseLog:  data.logs,
          moods:    data.moods as MoodEntry[],
          completedMap,
        })
      },

      // ── Cycles ─────────────────────────────────────────────────────────────
      addCycle: async (cycle) => {
        const tempId = uid()
        // Optimistic update
        set(s => ({
          cycles: [...s.cycles, { ...cycle, id: tempId }],
        }))
        try {
          const created = await api.createCycle({
            name:      cycle.name,
            goal:      cycle.goal,
            startDate: cycle.startDate,
            endDate:   cycle.endDate,
            active:    cycle.active,
          })
          // Replace temp with real
          set(s => ({
            cycles: s.cycles.map(c =>
              c.id === tempId ? { ...c, id: created.id } : c
            ),
          }))
          return created.id
        } catch {
          return tempId
        }
      },

      updateCycle: (id, updates) => {
        set(s => ({
          cycles: s.cycles.map(c => (c.id === id ? { ...c, ...updates } : c)),
        }))
        api.updateCycle(id, updates).catch(() => {})
      },

      deleteCycle: (id) => {
        set(s => ({
          cycles:  s.cycles.filter(c => c.id !== id),
          doseLog: s.doseLog.filter(d => d.cycleId !== id),
        }))
        api.deleteCycle(id).catch(() => {})
      },

      setActiveCycle: (id) => {
        set(s => ({
          cycles: s.cycles.map(c => ({ ...c, active: c.id === id })),
        }))
        api.updateCycle(id, { active: true }).catch(() => {})
      },

      deactivateAllCycles: () =>
        set(s => ({ cycles: s.cycles.map(c => ({ ...c, active: false })) })),

      // ── ScheduledDoses ─────────────────────────────────────────────────────
      addScheduledDose: (cycleId, dose) => {
        const tempId = uid()
        set(s => ({
          cycles: s.cycles.map(c =>
            c.id === cycleId
              ? { ...c, scheduledDoses: [...c.scheduledDoses, { ...dose, id: tempId }] }
              : c
          ),
        }))
        api.addScheduledDose(cycleId, dose).then(created => {
          set(s => ({
            cycles: s.cycles.map(c =>
              c.id === cycleId
                ? {
                    ...c,
                    scheduledDoses: c.scheduledDoses.map(d =>
                      d.id === tempId ? { ...d, id: created.id } : d
                    ),
                  }
                : c
            ),
          }))
        }).catch(() => {})
      },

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

      removeScheduledDose: (cycleId, doseId) => {
        set(s => ({
          cycles: s.cycles.map(c =>
            c.id === cycleId
              ? { ...c, scheduledDoses: c.scheduledDoses.filter(d => d.id !== doseId) }
              : c
          ),
        }))
        api.removeScheduledDose(cycleId, doseId).catch(() => {})
      },

      // ── Dose toggle ────────────────────────────────────────────────────────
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

          let doseLog = s.doseLog
          if (isCompleted) {
            // Find the log entry to delete from API
            const entry = doseLog.find(
              e => e.date === date && e.scheduledDoseId === scheduledDose.id
            )
            if (entry) api.deleteLog(entry.id).catch(() => {})
            doseLog = doseLog.filter(
              e => !(e.date === date && e.scheduledDoseId === scheduledDose.id)
            )
          } else {
            const tempId = uid()
            const newEntry: DoseLogEntry = {
              id: tempId,
              date,
              compoundName: scheduledDose.compoundName,
              dose:         scheduledDose.dose,
              unit:         scheduledDose.unit,
              time:         scheduledDose.time,
              scheduledDoseId: scheduledDose.id,
              cycleId,
              loggedAt: new Date().toISOString(),
            }
            doseLog = [...doseLog, newEntry]
            // Persist to API; replace tempId with real ID
            api.createLog({
              date,
              compoundName:    scheduledDose.compoundName,
              dose:            scheduledDose.dose,
              unit:            scheduledDose.unit,
              time:            scheduledDose.time,
              scheduledDoseId: scheduledDose.id,
              cycleId,
            }).then(created => {
              set(s2 => ({
                doseLog: s2.doseLog.map(e => e.id === tempId ? { ...e, id: created.id } : e),
              }))
            }).catch(() => {})
          }

          return { completedMap, doseLog }
        })
      },

      // ── Mood / weight ──────────────────────────────────────────────────────
      setMood: (date, mood) => {
        set(s => ({
          moods: [...s.moods.filter(m => m.date !== date), { date, mood }],
        }))
        api.upsertMood(date, mood).catch(() => {})
      },

      logWeight: (date, value) =>
        set(s => ({
          weights: [...s.weights.filter(w => w.date !== date), { date, value }],
        })),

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
        const { completedMap, getDosesForDate } = get()
        let streak = 0
        const d = new Date()
        d.setDate(d.getDate() - 1)

        while (streak < 365) {
          const dateKey = d.toISOString().slice(0, 10)
          const scheduled = getDosesForDate(dateKey)
          if (scheduled.length === 0) { d.setDate(d.getDate() - 1); continue }
          const completed = completedMap[dateKey] ?? []
          if (!scheduled.every(s => completed.includes(s.id))) break
          streak++
          d.setDate(d.getDate() - 1)
        }

        const today = todayStr()
        const todayScheduled = getDosesForDate(today)
        if (
          todayScheduled.length > 0 &&
          todayScheduled.every(s => (completedMap[today] ?? []).includes(s.id))
        ) streak++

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
          if (scheduled.length === 0) { result.push({ date: dateKey, pct: 0 }); continue }
          const completed = completedMap[dateKey] ?? []
          result.push({ date: dateKey, pct: Math.round((completed.length / scheduled.length) * 100) })
        }
        return result
      },
    }),
    {
      name: 'peptidepro-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        cycles:       s.cycles,
        doseLog:      s.doseLog,
        completedMap: s.completedMap,
        moods:        s.moods,
        weights:      s.weights,
      }),
    }
  )
)
