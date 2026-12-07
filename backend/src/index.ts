import express from "express";
import cors from "cors";
import { pool } from "./db";

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, message: "Database connected successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: "Database connection failed" });
  }
});

// Get all routes
app.get("/routes", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT route_id, route_short_name, route_long_name, route_type, route_color
       FROM routes
       ORDER BY route_id`
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch routes" });
  }
});

// Get all stops
app.get("/stops", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT stop_id, stop_name,
              ST_Y(geom) AS lat,
              ST_X(geom) AS lon
       FROM stops
       ORDER BY stop_id`
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch stops" });
  }
});

app.listen(PORT, () => {
  console.log(`TransitPulse API running at http://localhost:${PORT}`);
});