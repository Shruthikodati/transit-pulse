import { useEffect, useRef } from "react";
import { Map, NavigationControl, setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

import "maplibre-gl/dist/maplibre-gl.css";
import "./App.css";

setWorkerUrl(workerUrl);

interface Stop {
  stop_id: string;
  stop_name: string;
  lat: number;
  lon: number;
}

function App() {
  const mapContainer = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    const map = new Map({
      container: mapContainer.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [-87.6298, 41.8781],
      zoom: 12,
      minZoom: 9,
      maxZoom: 18,
    });

    map.addControl(new NavigationControl(), "top-right");

    map.on("load", async () => {
      try {
        const response = await fetch("http://localhost:4000/stops");

        if (!response.ok) {
          throw new Error("Failed to fetch CTA stops");
        }

        const stops: Stop[] = await response.json();

        const geojson = {
          type: "FeatureCollection" as const,
          features: stops.map((stop) => ({
            type: "Feature" as const,
            properties: {
              stop_id: stop.stop_id,
              stop_name: stop.stop_name,
            },
            geometry: {
              type: "Point" as const,
              coordinates: [Number(stop.lon), Number(stop.lat)] as [number, number],
            },
          })),
        };

        map.addSource("cta-stops", {
          type: "geojson",
          data: geojson,
        });

        map.addLayer({
          id: "cta-stops-layer",
          type: "circle",
          source: "cta-stops",
          paint: {
            "circle-radius": 4,
            "circle-color": "#2563eb",
            "circle-stroke-width": 1,
            "circle-stroke-color": "#ffffff",
          },
        });

        console.log(`Successfully loaded ${stops.length} CTA stops!`);
      } catch (error) {
        console.error("Error loading CTA stops:", error);
      }
    });

    return () => {
      map.remove();
    };
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>TransitPulse</h1>
        <p>Chicago Transit Tracker</p>
      </header>

      <div ref={mapContainer} className="map-container" />
    </div>
  );
}

export default App;