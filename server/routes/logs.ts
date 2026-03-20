import { Router } from 'express'
import { prisma } from '../prisma'

const router = Router()

// GET /api/logs?from=YYYY-MM-DD
router.get('/', async (req, res) => {
  try {
    const from = (req.query.from as string) ?? '2000-01-01'
    const logs = await prisma.doseLog.findMany({
      where: { date: { gte: from } },
      orderBy: { loggedAt: 'desc' },
    })
    res.json(logs.map(l => ({
      id:           l.id,
      date:         l.date,
      compoundName: l.compound,
      dose:         l.dose,
      unit:         l.unit,
      time:         l.timeOfDay,
      cycleId:      l.cycleId ?? undefined,
      loggedAt:     l.loggedAt.toISOString(),
      notes:        l.notes ?? undefined,
    })))
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

// POST /api/logs — log a completed dose
router.post('/', async (req, res) => {
  try {
    const { date, compoundName, dose, unit, time, cycleId, scheduledDoseId, notes } = req.body
    const log = await prisma.doseLog.create({
      data: {
        date,
        compound:  compoundName,
        dose,
        unit,
        timeOfDay: time,
        cycleId:   cycleId ?? null,
        completed: true,
        notes:     notes ?? null,
      },
    })
    res.json({
      id:           log.id,
      date:         log.date,
      compoundName: log.compound,
      dose:         log.dose,
      unit:         log.unit,
      time:         log.timeOfDay,
      cycleId:      log.cycleId ?? undefined,
      scheduledDoseId,
      loggedAt:     log.loggedAt.toISOString(),
    })
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

// DELETE /api/logs/:id — uncheck a dose
router.delete('/:id', async (req, res) => {
  try {
    await prisma.doseLog.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

export default router
