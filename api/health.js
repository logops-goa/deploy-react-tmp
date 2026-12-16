import { performance } from 'node:perf_hooks'
import { pool } from '../lib/db.js'

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return response.status(405).json({ error: 'Method not allowed' })
  }

  const startedAt = performance.now()

  try {
    await pool.query('SELECT 1')
    const databaseLatencyMs = Math.max(0, Math.round(performance.now() - startedAt))
    const result = await pool.query(
      'INSERT INTO health_checks (status, database_latency_ms) VALUES ($1, $2) RETURNING checked_at',
      ['healthy', databaseLatencyMs],
    )

    return response.status(200).json({
      status: 'healthy',
      database: 'healthy',
      databaseLatencyMs,
      checkedAt: result.rows[0].checked_at,
    })
  } catch (error) {
    console.error('Health check failed:', error.message)
    return response.status(503).json({ status: 'degraded', database: 'unavailable' })
  }
}