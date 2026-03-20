import { Router } from 'express'
import { prisma } from '../prisma'

const router = Router()

// GET /api/cycles — all cycles with their scheduled doses
router.get('/', async (_req, res) => {
  try {
    const cycles = await prisma.cycle.findMany({
      include: { doses: true },
      orderBy: { createdAt: 'desc' },
    })
    // Deserialise days JSON string → number[]
    const out = cycles.map(c => ({
      ...c,
      startDate: c.startDate.toISOString().slice(0, 10),
      endDate:   c.endDate.toISOString().slice(0, 10),
      scheduledDoses: c.doses.map(d => ({
        id:           d.id,
        compoundName: d.compound,
        dose:         d.dose,
        unit:         d.unit,
        time:         d.timeOfDay,
        days:         JSON.parse(d.days) as number[],
      })),
    }))
    res.json(out)
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

// POST /api/cycles — create cycle
router.post('/', async (req, res) => {
  try {
    const { name, goal, startDate, endDate, active } = req.body
    if (active) {
      await prisma.cycle.updateMany({ data: { active: false } })
    }
    const cycle = await prisma.cycle.create({
      data: {
        name,
        goal,
        startDate: new Date(startDate),
        endDate:   new Date(endDate),
        active:    active ?? false,
      },
      include: { doses: true },
    })
    res.json({
      ...cycle,
      startDate:      cycle.startDate.toISOString().slice(0, 10),
      endDate:        cycle.endDate.toISOString().slice(0, 10),
      scheduledDoses: [],
    })
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

// PUT /api/cycles/:id — update cycle
router.put('/:id', async (req, res) => {
  try {
    const { name, goal, active, endDate } = req.body
    if (active) {
      await prisma.cycle.updateMany({ data: { active: false } })
    }
    const cycle = await prisma.cycle.update({
      where: { id: req.params.id },
      data: {
        ...(name     !== undefined && { name }),
        ...(goal     !== undefined && { goal }),
        ...(active   !== undefined && { active }),
        ...(endDate  !== undefined && { endDate: new Date(endDate) }),
      },
      include: { doses: true },
    })
    res.json({
      ...cycle,
      startDate:      cycle.startDate.toISOString().slice(0, 10),
      endDate:        cycle.endDate.toISOString().slice(0, 10),
      scheduledDoses: cycle.doses.map(d => ({
        id: d.id, compoundName: d.compound, dose: d.dose,
        unit: d.unit, time: d.timeOfDay, days: JSON.parse(d.days),
      })),
    })
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

// DELETE /api/cycles/:id
router.delete('/:id', async (req, res) => {
  try {
    await prisma.cycle.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

// POST /api/cycles/:id/doses — add scheduled dose
router.post('/:id/doses', async (req, res) => {
  try {
    const { compoundName, dose, unit, time, days, notes } = req.body
    const d = await prisma.scheduledDose.create({
      data: {
        cycleId:   req.params.id,
        compound:  compoundName,
        dose,
        unit,
        timeOfDay: time,
        days:      JSON.stringify(days),
      },
    })
    res.json({
      id: d.id, compoundName: d.compound, dose: d.dose,
      unit: d.unit, time: d.timeOfDay, days: JSON.parse(d.days),
      notes,
    })
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

// DELETE /api/cycles/:id/doses/:doseId
router.delete('/:id/doses/:doseId', async (req, res) => {
  try {
    await prisma.scheduledDose.delete({ where: { id: req.params.doseId } })
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ error: String(e) })
  }
})

export default router
