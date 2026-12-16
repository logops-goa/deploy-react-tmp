import { pool } from '../lib/db.js'

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return response.status(405).json({ error: 'Method not allowed' })
  }

  const parsedLimit = Number.parseInt(request.query.limit, 10)
  const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 100) : 20

  try {
    const result = await pool.query(
      'SELECT id, status, database_latency_ms AS "databaseLatencyMs", checked_at AS "checkedAt" FROM health_checks ORDER BY checked_at DESC LIMIT $1',
      [limit],
    )
    return response.status(200).json({ checks: result.rows })
  } catch (error) {
    console.error('Unable to fetch health check history:', error.message)
    return response.status(503).json({ error: 'Health check history is unavailable' })
  }
}