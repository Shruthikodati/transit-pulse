export interface VehiclePosition {
  source: "cta-bus" | "cta-train";
  vehicleId: string;
  routeId: string;
  lat: number;
  lon: number;
  heading: number | null;
  destination: string | null;
  delayed: boolean;
  sourceTs: string | null;
}

export interface TransitSource {
  name: string;
  getVehicles(): Promise<VehiclePosition[]>;
}