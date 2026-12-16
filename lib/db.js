import pg from 'pg'

const { Pool } = pg
const configuredConnectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL
const connectionString = configuredConnectionString
  ? normalizeSslMode(configuredConnectionString)
  : undefined

function normalizeSslMode(value) {
  const parsed = new URL(value)
  const sslMode = parsed.searchParams.get('sslmode')

  if (['prefer', 'require', 'verify-ca'].includes(sslMode)) {
    parsed.searchParams.set('sslmode', 'verify-full')
  }

  return parsed.toString()
}

export const pool = new Pool({
  connectionString,
  max: 1,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
})