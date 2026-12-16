import pg from 'pg'

const { Pool } = pg
const configuredConnectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL
const connectionConfig = getConnectionConfig(configuredConnectionString)

function getConnectionConfig(value) {
  if (!value) return {}

  const parsed = new URL(value)
  parsed.searchParams.set('sslmode', 'require')
  parsed.searchParams.set('uselibpqcompat', 'true')

  return { connectionString: parsed.toString() }
}

export const pool = new Pool({
  ...connectionConfig,
  max: 1,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
})