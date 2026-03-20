// Typed fetch helpers — all relative to /api (proxied to :3001 in dev)

const BASE = '/api'

async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const r = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  if (!r.ok) throw new Error(`API ${path} → ${r.status}`)
  return r.json()
}

// ── Types mirroring the store ─────────────────────────────────────────────────

export interface ApiScheduledDose {
  id: string
  compoundName: string
  dose: number
  unit: string
  time: string
  days: number[]
  notes?: string
}

export interface ApiCycle {
  id: string
  name: string
  goal?: string
  startDate: string
  endDate: string
  active: boolean
  scheduledDoses: ApiScheduledDose[]
}

export interface ApiLogEntry {
  id: string
  date: string
  compoundName: string
  dose: number
  unit: string
  time: string
  cycleId?: string
  scheduledDoseId?: string
  loggedAt: string
  notes?: string
}

export interface ApiMood {
  date: string
  mood: string
}

export interface ApiStats {
  streak: number
  adherence: { date: string; pct: number }[]
}

export interface InitialData {
  cycles: ApiCycle[]
  logs: ApiLogEntry[]
  moods: ApiMood[]
  stats: ApiStats
}

// ── Fetch all data on app load ────────────────────────────────────────────────

export async function fetchInitialData(): Promise<InitialData | null> {
  try {
    const [cycles, logs, moods, stats] = await Promise.all([
      req<ApiCycle[]>('/cycles'),
      req<ApiLogEntry[]>('/logs'),
      req<ApiMood[]>('/moods'),
      req<ApiStats>('/stats?days=30'),
    ])
    return { cycles, logs, moods, stats }
  } catch {
    return null  // fallback to localStorage state
  }
}

// ── Cycles ────────────────────────────────────────────────────────────────────

export const getCycles = () => req<ApiCycle[]>('/cycles')

export const createCycle = (body: Omit<ApiCycle, 'id' | 'scheduledDoses'>) =>
  req<ApiCycle>('/cycles', { method: 'POST', body: JSON.stringify(body) })

export const updateCycle = (id: string, body: Partial<ApiCycle>) =>
  req<ApiCycle>(`/cycles/${id}`, { method: 'PUT', body: JSON.stringify(body) })

export const deleteCycle = (id: string) =>
  req<{ ok: boolean }>(`/cycles/${id}`, { method: 'DELETE' })

export const addScheduledDose = (cycleId: string, body: Omit<ApiScheduledDose, 'id'>) =>
  req<ApiScheduledDose>(`/cycles/${cycleId}/doses`, { method: 'POST', body: JSON.stringify(body) })

export const removeScheduledDose = (cycleId: string, doseId: string) =>
  req<{ ok: boolean }>(`/cycles/${cycleId}/doses/${doseId}`, { method: 'DELETE' })

// ── Logs ──────────────────────────────────────────────────────────────────────

export const getLogs = (from?: string) =>
  req<ApiLogEntry[]>(`/logs${from ? `?from=${from}` : ''}`)

export const createLog = (body: Omit<ApiLogEntry, 'id' | 'loggedAt'>) =>
  req<ApiLogEntry>('/logs', { method: 'POST', body: JSON.stringify(body) })

export const deleteLog = (id: string) =>
  req<{ ok: boolean }>(`/logs/${id}`, { method: 'DELETE' })

// ── Moods ─────────────────────────────────────────────────────────────────────

export const upsertMood = (date: string, mood: string) =>
  req<ApiMood>('/moods', { method: 'POST', body: JSON.stringify({ date, mood }) })

// ── Stats ─────────────────────────────────────────────────────────────────────

export const getStats = (days = 30) =>
  req<ApiStats>(`/stats?days=${days}`)
