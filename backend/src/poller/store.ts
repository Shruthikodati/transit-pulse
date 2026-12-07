import Redis from "ioredis";
import { pool } from "../db";
import type { VehiclePosition } from "./types";

export const redis = new Redis(
  process.env.REDIS_URL ?? "redis://localhost:6379",
  {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy(times) {
      return Math.min(times * 500, 5000);
    },
  }
);

// Handle Redis connection errors
redis.on("error", (err) => {
  console.error("[redis] connection error:", err.message);
});

export async function saveSnapshot(vehicles: VehiclePosition[]) {
  if (!vehicles.length) return;

  const col = <T>(f: (v: VehiclePosition) => T) => vehicles.map(f);

  // Save to PostgreSQL first
  await pool.query(
    `INSERT INTO vehicle_positions
       (source, vehicle_id, route_id, lat, lon, heading, destination, delayed, source_ts)
     SELECT * FROM unnest($1::text[], $2::text[], $3::text[], $4::float8[], $5::float8[],
                          $6::int[], $7::text[], $8::bool[], $9::text[])`,
    [
      col((v) => v.source),
      col((v) => v.vehicleId),
      col((v) => v.routeId),
      col((v) => v.lat),
      col((v) => v.lon),
      col((v) => v.heading),
      col((v) => v.destination),
      col((v) => v.delayed),
      col((v) => v.sourceTs),
    ]
  );

  const payload = JSON.stringify({
    at: new Date().toISOString(),
    vehicles,
  });

  // Redis is optional; PostgreSQL data remains saved if Redis fails
  try {
    await redis.set("vehicles:latest", payload, "EX", 180);
    await redis.publish("vehicles:update", payload);
  } catch (err) {
    console.error(
      "[redis] snapshot update failed; PostgreSQL data was saved:",
      (err as Error).message
    );
  }
}