import { Router } from 'express'
import { prisma } from '../prisma'

const router = Router()

function dateStr(d: Date) { return d.toISOString().slice(0, 10) }
function dayOfWeek(ds: string) { return new Date(ds + 'T00:00:00').getDay() }

// GET /api/stats?days=30
router.get('/', async (req, res) => {
  try {
    const days = parseInt((req.query.days as string) ?? '30', 10)

    const activeCycle = await prisma.cycle.findFirst({
      where: { active: true },
      include: { doses: true },
    })

    if (!activeCycle) {
      return res.json({ streak: 0, adherence: [] })
    }

    // Build date range
    const today = new Date()
    const dates: string[] = []
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      dates.push(dateStr(d))
    }

    // Fetch all logs in range
    const logs = await prisma.doseLog.findMany({
      where: { date: { gte: dates[0] }, cycleId: activeCycle.id },
    })
    const logsByDate = new Map<string, number>()
    for (const l of logs) {
      logsByDate.set(l.date, (logsByDate.get(l.date) ?? 0) + 1)
    }

    // Adherence per day
    const adherence = dates.map(date => {
      const dow = dayOfWeek(date)
      const scheduled = activeCycle.doses.filter(d => {
        const dayArr = JSON.parse(d.days) as number[]
        return dayArr.includes(dow)
      })
      if (scheduled.length === 0) return { date, pct: 0 }
      const done = logsByDate.get(date) ?? 0
      return { date, pct: Math.min(100, Math.round((done / scheduled.length) * 100)) }
    })

    // Streak: consecutive days (going back from yesterday) where pct=100
    let streak = 0
    const todayStr = dateStr(today)

    // Check yesterday backwards
    for (let i = days - 2; i >= 0; i--) {
      const { date, pct } = adherence[i]
      const dow = dayOfWeek(date)
      const scheduled = activeCycle.doses.filter(d => {
        const dayArr = JSON.parse(d.days) as number[]
        return dayArr.includes(dow)
      })
      if (scheduled.length === 0) continue // skip unscheduled days
      if (pct < 100) break
      streak++
    }
    // Count today too if complete
    const todayEntry = adherence.find(a => a.date === todayStr)
    if (todayEntry && todayEntry.pct === 100) streak++

    res.json({ streak, adherence })
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

export default router
