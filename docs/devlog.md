# Step 4: Realtime CTA Vehicle Poller
**Status:** Complete — Implementation, failure testing, and recovery testing passed.

## 1. Objective

Build a realtime polling service that collects live CTA bus and train vehicle positions and stores them in PostgreSQL and Redis.

The poller is designed to:

- Fetch live CTA bus and train positions.
- Run automatically at a 60-second polling interval.
- Store historical vehicle positions in PostgreSQL.
- Maintain the latest vehicle snapshot in Redis.
- Publish vehicle updates through Redis Pub/Sub for future frontend integration.
- Handle individual API failures without stopping the entire polling process.

## 2. Implementation

### Technologies Used

- Node.js
- TypeScript
- ioredis
- PostgreSQL
- PostGIS
- Redis
- CTA Bus Tracker API
- CTA Train Tracker API

### Files Created

The following files were added:

**backend/scripts/**

- `schema_realtime.sql` — Creates the `vehicle_positions` history table and indexes.

**backend/src/poller/**

- `types.ts` — Defines vehicle position and transit source interfaces.
- `http.ts` — Handles API requests with a 10-second timeout and one retry.
- `ctaBus.ts` — Fetches live bus positions using CTA Bus Tracker.
- `ctaTrain.ts` — Fetches live train positions using CTA Train Tracker.
- `store.ts` — Saves vehicle positions to PostgreSQL and updates Redis.
- `index.ts` — Coordinates the polling cycle and handles failures.

### Database Storage

Created the `vehicle_positions` table with the following fields:

- `id`
- `source`
- `vehicle_id`
- `route_id`
- `lat`
- `lon`
- `heading`
- `destination`
- `delayed`
- `source_ts`
- `fetched_at`

Added indexes for route-based and vehicle-based historical lookups.

### Redis Integration

The poller maintains:

- `vehicles:latest` — Latest vehicle snapshot, with a 180-second TTL.
- `vehicles:update` — Pub/Sub channel for broadcasting vehicle updates.

### Polling Configuration

Configured:

- `REDIS_URL=redis://localhost:6379`
- `POLL_INTERVAL_MS=60000`

Added the `npm run poller` command to the backend package scripts.

## 3. Normal Operation Test

Started the poller using:

```bash
npm run poller
```

Observed successful polling cycles, with approximately 1,300–1,400 vehicles collected per cycle during testing.

Example output:

- 1,369 vehicles saved.