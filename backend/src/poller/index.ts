import fs from "fs";
import { pool } from "../db";
import { CtaBusSource } from "./ctaBus";
import { CtaTrainSource } from "./ctaTrain";
import { saveSnapshot, redis } from "./store";
import type { TransitSource, VehiclePosition } from "./types";

const INTERVAL = Number(process.env.POLL_INTERVAL_MS ?? 60000);
const sources: TransitSource[] = [new CtaBusSource(), new CtaTrainSource()];

async function cycle() {
  const started = Date.now();
  const results = await Promise.allSettled(sources.map((s) => s.getVehicles()));
  const vehicles: VehiclePosition[] = [];
  results.forEach((r, i) => {
  if (r.status === "fulfilled") {
    vehicles.push(...r.value);
  } else {
    const source = sources[i];
    console.error(
      `[${source?.name ?? `source-${i}`}] failed:`,
      (r.reason as Error).message
    );
  }
});
  await saveSnapshot(vehicles);
  console.log(`${new Date().toISOString()} saved ${vehicles.length} vehicles in ${Date.now() - started}ms`);
}

async function main() {
  await pool.query(fs.readFileSync("scripts/schema_realtime.sql", "utf8"));
  while (true) {
    const t = Date.now();
    try { await cycle(); } catch (e) { console.error("cycle error:", (e as Error).message); }
    await new Promise((r) => setTimeout(r, Math.max(0, INTERVAL - (Date.now() - t))));
  }
}

process.on("SIGINT", async () => {
  await pool.end();
  redis.disconnect();
  process.exit(0);
});

main();