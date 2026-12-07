import { pool } from "../db";
import { getJson } from "./http";
import type { TransitSource, VehiclePosition } from "./types";

const BASE = "http://www.ctabustracker.com/bustime/api/v2";

function chunk<T>(arr: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

export class CtaBusSource implements TransitSource {
  name = "cta-bus";
  private routes: string[] = [];

  async getVehicles(): Promise<VehiclePosition[]> {
    if (!this.routes.length) {
      const { rows } = await pool.query("SELECT route_id FROM routes WHERE route_type = 3");
      this.routes = rows.map((r) => r.route_id);
    }
    const out: VehiclePosition[] = [];
    for (const group of chunk(this.routes, 10)) {
      try {
        const url = `${BASE}/getvehicles?key=${process.env.CTA_BUS_API_KEY}&rt=${group.join(",")}&format=json`;
        const data = await getJson(url);
        const vehicles = data["bustime-response"]?.vehicle ?? [];
        for (const v of vehicles) {
          out.push({
            source: "cta-bus",
            vehicleId: String(v.vid),
            routeId: String(v.rt),
            lat: Number(v.lat),
            lon: Number(v.lon),
            heading: Number.isFinite(Number(v.hdg)) ? Number(v.hdg) : null,
            destination: v.des ?? null,
            delayed: v.dly === true || v.dly === "true",
            sourceTs: v.tmstmp ?? null,
          });
        }
      } catch (err) {
        console.error(`[cta-bus] batch ${group[0]}..${group[group.length - 1]}:`, (err as Error).message);
      }
    }
    return out;
  }
}