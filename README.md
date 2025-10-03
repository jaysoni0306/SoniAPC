# Journeo

Journeo is an AI-powered tourism management platform composed of Spring Boot microservices backed by MongoDB and a modern React + TypeScript frontend inspired by shadcn/ui. The current implementation covers the backend foundation (Phase 1) and delivers the public landing experience (Phase 2.1).

## Structure

- `backend/tourism-core-service` – Core domain microservice managing tours, packages, bookings, users, and authentication (JWT-based).
- `backend/itinerary-service` – Dedicated microservice for itinerary content linked to tours.
- `backend/api-gateway` – Spring Cloud Gateway routing façade.
- `frontend` – Vite + React + Tailwind UI implementing the Journeo landing page.

## Getting Started

### Prerequisites

- Java 17+
- Maven 3.9+
- Node.js 18+
- MongoDB Atlas cluster (or compatible MongoDB deployment reachable over SRV/connection string)

### Backend

```shell
mvn -f Journeo/pom.xml clean install
```

Run services individually:

```shell
mvn -f Journeo/backend/tourism-core-service spring-boot:run
mvn -f Journeo/backend/itinerary-service spring-boot:run
mvn -f Journeo/backend/api-gateway spring-boot:run
```

> **Note:** Ensure `MONGODB_URI` is exported in your shell (for example by sourcing `.env`) before launching any Spring Boot service.

Copy `.env.example` to `.env` in the repository root and provide the required secrets. The helper script `scripts/start-services.sh` will automatically export values from `.env` before launching services; when starting a service manually, export the same variables in your shell first.

Environment variables:

- `MONGODB_URI` – **Required.** MongoDB Atlas connection string, e.g. `mongodb+srv://<user>:<password>@<cluster-host>/journeo?retryWrites=true&w=majority`.
- `JOURNEO_JWT_SECRET` – Base64/ASCII secret for JWT signing (default placeholder).
- `ITINERARY_SERVICE_URL` – Base URL for itinerary service (default `http://localhost:8082`).

### Demo Accounts

The tourism core service seeds a pair of demo users every time it starts (except when running with the `test` profile). Use these
credentials to explore tourist and admin workflows without manual setup:

| Role(s) | Email | Password | Notes |
| --- | --- | --- | --- |
| `ADMIN`, `TOURIST` | `admin@journeo.demo` | `DemoAdmin!23` | Full access to admin dashboard and protected APIs. |
| `TOURIST` | `traveler@journeo.demo` | `DemoTraveler!23` | Standard traveler experience for booking flows. |

If you prefer a clean environment, set `journeo.demo-users.enabled=false` in your environment or delete the users directly in MongoDB once you're finished testing.

### Frontend

```shell
cd Journeo/frontend
npm install
npm run dev
```

The frontend proxies API requests to the gateway (`http://localhost:8080`).

## Next Steps

- Implement remaining backend business scenarios (payment flows, booking history enrichment, notifications).
- Extend frontend for authenticated flows, tour browsing, booking, and admin dashboards.
- Harden observability (structured logging, metrics) and add integration tests.
