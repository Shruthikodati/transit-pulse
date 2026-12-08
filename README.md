# TransitPulse

An open-source, full-stack Chicago CTA transit tracking platform built with React, TypeScript, Node.js, PostgreSQL, PostGIS, and Redis.

TransitPulse collects real-time CTA bus and train data, processes vehicle positions, and provides an interactive map for exploring Chicago's public transportation network.

Currently under active development.

**Tech Stack:** React, TypeScript, Node.js, Express, PostgreSQL, PostGIS, Redis, WebSockets, Docker, and MapLibre GL JS.

---

## Project Overview

TransitPulse is a full-stack transit tracking application designed to help users monitor Chicago CTA buses and trains through an interactive map.

The application uses CTA transit data and GTFS static data to provide transit information. Its backend collects real-time vehicle positions, stores historical snapshots in PostgreSQL/PostGIS, and publishes the latest vehicle data through Redis.

The long-term goal is to provide a unified platform for tracking vehicles, searching routes and stops, monitoring delays, and receiving service alerts.

---

## Features

### Implemented

- Interactive map using React and MapLibre GL JS.
- Chicago CTA stops displayed using actual GTFS data.
- PostgreSQL database with PostGIS support.
- Backend REST API built with Node.js, Express, and TypeScript.
- Real-time CTA bus and train data collection.
- Automated vehicle polling at configurable intervals.
- Vehicle position storage in PostgreSQL.
- Latest vehicle snapshot storage in Redis.
- Redis Pub/Sub channel for vehicle updates.
- Error handling for API failures and network interruptions.
- Independent PostgreSQL storage when Redis is unavailable.

### Planned

- Live vehicle updates on the frontend using WebSockets.
- Clickable vehicle markers with detailed information.
- Route and stop search.
- User accounts and saved stops.
- Delay prediction.
- Service alerts and notifications.

---

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React, TypeScript |
| Map | MapLibre GL JS |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Geospatial | PostGIS |
| Caching and Messaging | Redis |
| Real-time Communication | WebSockets |
| Containerization | Docker, Docker Compose |
| Transit Data | Chicago Transit Authority API, GTFS |

---

## Architecture

TransitPulse follows a full-stack architecture with separate frontend, backend, database, and caching components.

```text
                  Chicago CTA APIs
                  /             \
             Bus API          Train API
                  \             /
                   Realtime Poller
                   (Node.js + TS)
                         |
                +--------+--------+
                |                 |
           PostgreSQL           Redis
             + PostGIS       Latest Snapshot
                |             Pub/Sub
                |                 |
                +--------+--------+
                         |
                   Backend API
                         |
                  WebSocket Server(planned)
                         |
                   React Frontend
                         |
                 MapLibre Interactive Map
```

### Data Flow

1. The realtime poller requests vehicle positions from the CTA Bus and Train APIs.
2. The backend processes and normalizes the incoming vehicle information.
3. Vehicle snapshots are saved in PostgreSQL.
4. The latest vehicle snapshot is stored in Redis with a 180-second expiration.
5. Redis publishes vehicle updates through the `vehicles:update` channel.
6. The frontend will receive live updates through WebSockets in a later development step.

---

## Project Structure

```text
transit-pulse/
│
├── backend/
│   ├── scripts/
│   │   ├── schema.sql
│   │   ├── schema_realtime.sql
│   │   └── load_gtfs.py
│   │
│   ├── src/
│   │   ├── db.ts
│   │   ├── index.ts
│   │   │
│   │   └── poller/
│   │       ├── types.ts
│   │       ├── http.ts
│   │       ├── ctaBus.ts
│   │       ├── ctaTrain.ts
│   │       ├── store.ts
│   │       └── index.ts
│   │
│   ├── package.json
│   └── tsconfig.json
│
├── data/
│   └── raw/
│       └── cta_gtfs/
│
├── docs/
│   ├── samples/
│   │   ├── bus_response.json
│   │   └── train_response.json
│   └── devlog.md
│
├── frontend/
│
├── .env.example
├── .gitignore
├── docker-compose.yml
├── README.md
└── techstack.md
```

---

## Prerequisites

Make sure the following tools are installed:

- Node.js and npm
- Docker Desktop
- Git
- Python (for GTFS data loading)

---

## Environment Variables

Create a `.env` file in the project root.

Use `.env.example` as a reference:

```env
CTA_BUS_API_KEY=
CTA_TRAIN_API_KEY=

POSTGRES_USER=transit
POSTGRES_PASSWORD=
POSTGRES_DB=transitpulse

REDIS_URL=redis://localhost:6379
POLL_INTERVAL_MS=60000
```

Add your own CTA API keys and database password to the root `.env` file.

**Important:** Never commit `.env` or expose your API keys. Use `.env.example` to document the required environment variables.

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Shruthikodati/transit-pulse.git
cd transit-pulse
```

### 2. Configure Environment Variables

Create your root `.env` file using `.env.example` and add the required API keys and database configuration.

### 3. Start Docker Services

Start PostgreSQL/PostGIS and Redis using Docker Compose:

```bash
docker compose up -d
```

Verify that the containers are running:

```bash
docker ps
```

### 4. Install Backend Dependencies

```bash
cd backend
npm install
```

### 5. Build the Backend

```bash
npm run build
```

### 6. Start the Backend

```bash
npm run dev
```

### 7. Run the Realtime Poller

Open another terminal in the backend directory:

```bash
npm run poller
```

The poller retrieves vehicle positions from the CTA Bus and Train APIs and saves the results to PostgreSQL and Redis.

The polling interval can be configured through `POLL_INTERVAL_MS`.

---

## Realtime Poller

The realtime poller collects vehicle positions from two CTA data sources.

### CTA Bus

- Retrieves bus route information from PostgreSQL.
- Requests vehicle positions in batches.
- Processes vehicle IDs, route IDs, coordinates, headings, destinations, and delay status.

### CTA Train

- Retrieves train positions for the CTA rail lines.
- Processes train IDs, route names, coordinates, headings, destinations, and delay status.
- Validates the CTA API response and reports API errors.

### Storage

Each polling cycle saves vehicle snapshots to PostgreSQL.

The latest vehicle snapshot is also stored in Redis:

- Redis key: `vehicles:latest`
- Expiration: 180 seconds
- Pub/Sub channel: `vehicles:update`

### Reliability and Error Handling

The poller includes:

- Request timeouts and retry handling.
- API response validation.
- Independent handling of bus and train API failures.
- Recovery after temporary network interruptions.
- PostgreSQL persistence when Redis is unavailable.
- Redis reconnection and recovery handling.

---

## Database

TransitPulse uses PostgreSQL with PostGIS for storing transit and geospatial information.

### Static Transit Data

The static GTFS dataset is loaded into PostgreSQL and includes:

- Routes
- Stops
- Shapes

### Realtime Vehicle Data

The `vehicle_positions` table stores:

- Vehicle ID
- Data source
- Route ID
- Latitude and longitude
- Heading
- Destination
- Delay status
- Source timestamp
- Fetch timestamp

Indexes support queries by route and vehicle over time.

---

## Development Roadmap

The project is organized into eight development steps.

### Step 1: Pick the Feed and Set Up the Repository

✅ Select the Chicago CTA transit data source.

✅ Obtain CTA Bus and Train API keys.

✅ Set up the GitHub repository.

✅ Configure environment variables.

✅ Save sample API responses.

### Step 2: Run the Stack Locally with Docker Compose

✅ Configure Docker Compose.

✅ Start PostgreSQL with PostGIS.

✅ Start Redis.

✅ Verify that both services are accessible.

### Step 3: Load Static Data and Draw the Map

✅ Download and process CTA GTFS data.

✅ Load routes, stops, and shapes into PostgreSQL.

✅ Build backend REST API endpoints.

✅ Set up the React frontend.

✅ Integrate MapLibre GL JS.

✅ Display 11,107 CTA stop markers on the interactive map.

### Step 4: Build the Realtime Poller

✅ Install and configure ioredis.

✅ Create the realtime vehicle positions database table.

✅ Implement CTA Bus vehicle polling.

✅ Implement CTA Train vehicle polling.

✅ Normalize vehicle data.

✅ Save vehicle snapshots to PostgreSQL.

✅ Store the latest vehicle snapshot in Redis.

✅ Implement Redis Pub/Sub updates.

✅ Configure automated polling intervals.

✅ Validate the actual CTA API response structures.

✅ Test invalid train API key handling.

✅ Verify that bus polling continues when the train API fails.

✅ Test Wi-Fi disconnection and automatic recovery.

✅ Test Redis outage handling.

✅ Verify PostgreSQL persistence during Redis downtime.

✅ Verify Redis recovery after restarting the service.

### Step 5: Stream Live Vehicles to the Browser

⏳ Implement WebSocket communication.

⏳ Connect Redis Pub/Sub to the WebSocket server.

⏳ Stream live vehicle positions to the frontend.

⏳ Update vehicle markers without refreshing the page.

⏳ Display vehicle details on the interactive map.

### Step 6: Stop Pages, Search, and User Accounts

⏳ Implement route search.

⏳ Implement stop search.

⏳ Create individual stop pages.

⏳ Add user authentication.

⏳ Allow users to save favorite stops.

### Step 7: Delay Prediction and Alerts

⏳ Analyze historical vehicle positions.

⏳ Implement delay prediction logic.

⏳ Identify delayed vehicles and routes.

⏳ Add service alerts.

⏳ Implement user notifications.

### Step 8: Test, Deploy, and Document

⏳ Test frontend and backend functionality.

⏳ Perform integration testing.

⏳ Optimize database queries and application performance.

⏳ Deploy the application.

⏳ Complete project documentation.

---

## Documentation

Additional development information is available in:

- `docs/devlog.md` — Development progress, implementation details, and testing results.
- `docs/samples/` — Sample CTA Bus and Train API responses.
- `techstack.md` — Technology stack and project decisions.

---

## Project Status

**Current Progress: Step 4 of 8 completed.**

The application currently supports static CTA transit data, an interactive stop map, and a working realtime vehicle polling pipeline with PostgreSQL and Redis storage.

The next milestone is streaming live vehicle positions to the frontend.