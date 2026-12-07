import { getJson } from "./http";
import type { TransitSource, VehiclePosition } from "./types";

const BASE = "http://lapi.transitchicago.com/api/1.0/ttpositions.aspx";
const LINES = ["red", "blue", "brn", "g", "org", "p", "pink", "y"];

export class CtaTrainSource implements TransitSource {
  name = "cta-train";

  async getVehicles(): Promise<VehiclePosition[]> {
    const url = `${BASE}?key=${process.env.CTA_TRAIN_API_KEY}&rt=${LINES.join(",")}&outputType=JSON`;

    const data = await getJson(url);
    const response = data.ctatt;

    // Check whether CTA returned an API error
    if (!response || response.errCd !== "0") {
      throw new Error(
        `CTA Train API error (${response?.errCd ?? "unknown"}): ${
          response?.errNm ?? "Invalid or unexpected API response"
        }`
      );
    }

    const ts = response.tmst ?? null;
    const routes = [].concat(response.route ?? []) as any[];
    const out: VehiclePosition[] = [];

    for (const route of routes) {
      const trains = [].concat(route.train ?? []) as any[];

      for (const t of trains) {
        out.push({
          source: "cta-train",
          vehicleId: String(t.rn),
          routeId: String(route["@name"]),
          lat: Number(t.lat),
          lon: Number(t.lon),
          heading: Number.isFinite(Number(t.heading))
            ? Number(t.heading)
            : null,
          destination: t.destNm ?? null,
          delayed: t.isDly === "1" || t.isDly === 1,
          sourceTs: ts,
        });
      }
    }

    return out;
  }
}