CREATE TABLE IF NOT EXISTS health_checks (
  id BIGSERIAL PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('healthy', 'degraded')),
  database_latency_ms INTEGER NOT NULL CHECK (database_latency_ms >= 0),
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS health_checks_checked_at_idx
  ON health_checks (checked_at DESC);