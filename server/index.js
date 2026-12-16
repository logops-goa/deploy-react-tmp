import express from 'express'
import pg from 'pg'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { performance } from 'node:perf_hooks'

const { Pool } = pg
const app = express()
const pool = new Pool()
const schemaPath = new URL('../supabase/migrations/20261216000000_create_health_checks.sql', import.meta.url)
const port = Number(process.env.PORT || 3000)

app.get('/ready', async (_request, response) => {
  try {
    await pool.query('SELECT 1')
    response.json({ status: 'ready' })
  } catch {
    response.status(503).json({ status: 'not_ready' })
  }
})

app.get(['/health', '/api/health'], async (_request, response) => {
  const startedAt = performance.now()

  try {
    await pool.query('SELECT 1')
    const databaseLatencyMs = Math.max(0, Math.round(performance.now() - startedAt))
    const result = await pool.query(
      'INSERT INTO health_checks (status, database_latency_ms) VALUES ($1, $2) RETURNING checked_at',
      ['healthy', databaseLatencyMs],
    )

    response.json({
      status: 'healthy',
      database: 'healthy',
      databaseLatencyMs,
      checkedAt: result.rows[0].checked_at,
    })
  } catch {
    response.status(503).json({ status: 'degraded', database: 'unavailable' })
  }
})

app.get('/api/health-checks', async (request, response) => {
  const parsedLimit = Number.parseInt(request.query.limit, 10)
  const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 100) : 20

  try {
    const result = await pool.query(
      'SELECT id, status, database_latency_ms AS "databaseLatencyMs", checked_at AS "checkedAt" FROM health_checks ORDER BY checked_at DESC LIMIT $1',
      [limit],
    )
    response.json({ checks: result.rows })
  } catch {
    response.status(503).json({ error: 'Health check history is unavailable' })
  }
})

async function start() {
  const schema = await readFile(fileURLToPath(schemaPath), 'utf8')
  await pool.query(schema)
  app.listen(port, '0.0.0.0', () => {
    console.log(`API listening on port ${port}`)
  })
}

async function stop() {
  await pool.end()
  process.exit(0)
}

process.on('SIGINT', stop)
process.on('SIGTERM', stop)

start().catch(async (error) => {
  console.error('Unable to start API:', error.message)
  await pool.end()
  process.exit(1)
})