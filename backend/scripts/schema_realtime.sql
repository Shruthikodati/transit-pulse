CREATE TABLE IF NOT EXISTS vehicle_positions (
  id BIGSERIAL PRIMARY KEY,
  source TEXT NOT NULL,
  vehicle_id TEXT NOT NULL,
  route_id TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lon DOUBLE PRECISION NOT NULL,
  heading INT,
  destination TEXT,
  delayed BOOLEAN NOT NULL DEFAULT FALSE,
  source_ts TEXT,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_vp_route_time
ON vehicle_positions (route_id, fetched_at DESC);

CREATE INDEX IF NOT EXISTS idx_vp_vehicle_time
ON vehicle_positions (vehicle_id, fetched_at DESC);