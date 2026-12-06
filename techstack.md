This is the exact stack, with one choice made for each layer.

Frontend

React 18 with TypeScript, built with Vite
MapLibre GL JS for the map (free, no billing)
TanStack Query for API data, and the browser's native WebSocket client for live updates
Tailwind CSS for styling

Backend API

Node.js 20 with TypeScript and Express
ws for WebSockets
pg for Postgres queries
zod for input validation
JWT auth with bcrypt for password hashing
express-rate-limit for rate limiting

Realtime poller

A separate Node/TypeScript worker that calls the CTA Bus Tracker and Train Tracker APIs every 30 to 60 seconds
Writes the latest positions to Redis and each poll to Postgres
Built behind the TransitSource interface, so GTFS-realtime, Metra, or Pace can be added later

Database and cache

Postgres 16 with PostGIS for stops, routes, shapes, users, and poll history
Redis 7 for the latest vehicle positions and pub/sub between the poller and the WebSocket server

ML service

Python 3.11 with FastAPI
pandas and scikit-learn (or LightGBM) for a gradient boosting delay model
Trained on the history your poller collects, and compared against CTA's own predictions as the baseline

Data scripts

Python with requests and psycopg, which you've already seen in the GTFS download and load scripts

Testing

Vitest for backend and frontend unit tests
Supertest for API tests
Playwright for one end-to-end test
pytest for the ML service
k6 for load testing

DevOps

Docker and Docker Compose for local development
GitHub Actions for lint, test, and deploy
Deployment on Fly.io or Render (I'd start with Render for simplicity), with managed Postgres and Redis

Tooling

ESLint and Prettier, with ruff for Python
A .env file for secrets, with .env.example committed