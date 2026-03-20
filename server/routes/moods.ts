import { Router } from 'express'
import { prisma } from '../prisma'

const router = Router()

// GET /api/moods
router.get('/', async (_req, res) => {
  try {
    const checks = await prisma.dailyCheck.findMany({ orderBy: { date: 'desc' } })
    res.json(checks.filter(c => c.mood).map(c => ({ date: c.date, mood: c.mood! })))
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

// POST /api/moods — upsert mood for a date
router.post('/', async (req, res) => {
  try {
    const { date, mood } = req.body
    const check = await prisma.dailyCheck.upsert({
      where:  { date },
      create: { date, mood },
      update: { mood },
    })
    res.json({ date: check.date, mood: check.mood })
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

export default router
