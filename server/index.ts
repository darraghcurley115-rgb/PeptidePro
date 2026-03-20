import express from 'express'
import cors from 'cors'
import path from 'path'
import cyclesRouter from './routes/cycles'
import logsRouter   from './routes/logs'
import moodsRouter  from './routes/moods'
import statsRouter  from './routes/stats'

const app  = express()
const PORT = process.env.PORT ?? 3001

app.use(cors())
app.use(express.json())

// API routes
app.use('/api/cycles', cyclesRouter)
app.use('/api/logs',   logsRouter)
app.use('/api/moods',  moodsRouter)
app.use('/api/stats',  statsRouter)

// Serve built frontend in production
if (process.env.NODE_ENV === 'production') {
  const dist = path.join(__dirname, '..', 'dist')
  app.use(express.static(dist))
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
}

app.listen(PORT, () => {
  console.log(`PeptidePro API running on http://localhost:${PORT}`)
})
