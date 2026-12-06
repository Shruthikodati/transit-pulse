CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS routes (
  route_id TEXT PRIMARY KEY,
  route_short_name TEXT,
  route_long_name TEXT,
  route_type INT,
  route_color TEXT
);

CREATE TABLE IF NOT EXISTS stops (
  stop_id TEXT PRIMARY KEY,
  stop_name TEXT,
  geom geometry(Point, 4326)
);

CREATE TABLE IF NOT EXISTS shapes (
  shape_id TEXT,
  seq INT,
  geom geometry(Point, 4326),
  PRIMARY KEY (shape_id, seq)
);