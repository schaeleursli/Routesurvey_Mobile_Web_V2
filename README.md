# RouteSurvey (V3)

> **Enterprise-grade console for transport route surveys and logistics.**

RouteSurvey is a specialized logistics platform designed for planning, surveying, and reporting on transport routes. It serves engineers, surveyors, and logistics managers who need to ensure route viability for heavy or oversized transport.

---

## 📖 Table of Contents

-   [Overview](#-overview)
-   [Key Concepts](#-key-concepts)
-   [Architecture](#-architecture)
-   [Getting Started](#-getting-started)
    -   [Prerequisites](#prerequisites)
    -   [Installation](#installation)
    -   [Running Locally](#running-locally)
-   [Configuration](#-configuration)
-   [Documentation](#-documentation)
-   [Switching API Modes](#-switching-api-modes)

---

## 🔭 Overview

RouteSurvey solves the problem of accurate route validation. It allows users to:
1.  **Plan** routes using map data.
2.  **Survey** physical routes using mobile-first tools to capture obstacles (bridges, power lines, etc.).
3.  **Report** findings in standardized PDF or digital formats for clients and authorities.
4.  **Share** secure links to route data and reports.

**Target Audience**: Logistics Engineers, Field Surveyors, Project Managers.

---

## 💡 Key Concepts

| Concept | Description |
| :--- | :--- |
| **Route** | The core entity. A specific path from Point A to Point B. |
| **Planning** | The desktop-based process of defining a route before driving it. |
| **Survey** | The field process of driving the route and logging **Observations** (general notes) and **Obstructions** (blockers). |
| **Points** | Specific locations on a route (e.g., Bridge, Turn, Overhead Wire). |
| **Templates** | Reusable report structures ensuring consistency across projects. |
| **Report** | The final output (PDF/Doc) generated from a Survey, often using a specific Template. |

---

## 🏗 Architecture

The system follows a strict **Layered Architecture** to ensure maintainability and separation of concerns.

-   **Frontend**: Vue 3 + Vite.
-   **State**: Pinia (Global Stores).
-   **Routing**: Vue Router.
-   **API Layer**: Axios Controllers (Pattern: `View` -> `Store` -> `Controller` -> `API`).

### Directories
-   `src/views`: Page layouts and screens.
-   `src/components`: Reusable UI elements (`ui/` for design system).
-   `src/controllers`: Business logic and API bridges.
-   `src/stores`: Reactive state management.

For a deep dive, see **[Architecture Documentation](./docs/02_ARCHITECTURE.md)**.

---

## 🚀 Getting Started

### Prerequisites

-   **Node.js**: v18+ (LTS)
-   **npm**: v9+
-   **Docker** (optional, for local backend)

### Installation

```bash
# 1. Clone the repo
git clone <repository-url>
cd RSConsole-V3

# 2. Install dependencies
npm install
```

### Running Locally

```bash
# Run the development server
npm run dev
```

> The app will be available at `http://localhost:5173`.

---

## ⚙ Configuration

The application is configured via environment variables.

| Variable | Description | Default (Dev) |
| :--- | :--- | :--- |
| `VITE_API_URL` | Main Backend API URL | `http://localhost:3000/api` |
| `VITE_MASL_API_BASE_URL` | Reporting Service API | `http://localhost:5000` |

Copy `.env.local.example` to `.env.local` to override defaults safely.

---

## 📚 Documentation

We maintain detailed documentation in the `/docs` directory.

-   **[User Manual](./docs/manual/APP_USAGE.md)**: How to use the Planning, Survey, and Reporting tools.
-   **[Developer Guide](./docs/02_ARCHITECTURE.md)**: Deep dive into code patterns and architecture.
-   **[Backend API](./docs/05_BACKEND_API.md)**: API reference and endpoints.
-   **[Design System](./docs/03_DESIGN_SYSTEM.md)**: UI components and strict styling rules.
-   **[Deprecation Policy](./docs/developer/DEPRECATION.md)**: Information on deprecated components.

---

## 🔄 Switching API Modes

Legacy features (such as the old Report Editor) and previous API versions can be toggled for backward compatibility.

> **⚠️ WARNING**: Reverting to legacy APIs may disable newer features like the Template Builder.

For full instructions, see **[Switching to Legacy APIs](./docs/developer/API_SWITCHING.md)**.

---

*© 2026 RouteSurvey.app*

### Routing privacy and optional tools

Public routing and place lookups require opt-in for the current tab. Change the choice under **Settings → Preferences**. Declining prevents requests to the public OSRM, Nominatim and Overpass endpoints. Public lookups omit credentials and the page referrer. Base map tiles and other map layers have separate providers.

For private deployment, build with `VITE_PRIVATE_MAP_SERVICES=true`. Configure the application origin to proxy these prefixes to your own services and strip the prefix when forwarding. Do not forward application cookies or authorization headers to a map provider.

| Prefix | Service | Example upstream path |
| --- | --- | --- |
| `/geo/osrm` | OSRM | `/route/v1/driving/…` |
| `/geo/nominatim` | Nominatim | `/reverse` |
| `/geo/overpass` | Overpass | `/api/interpreter` |

The private build removes public lookup hosts from the page connection policy and ignores prior opt-in. Provision the proxies before enabling this build option. No public fallback is used.

Vite serves the MapLibre browser distribution, its worker, and the photo editor as versioned local assets. Deploy the whole build directory so those on-demand files remain available. See [permit review and API verification](docs/permits/us/README.md#review-zip) and [FM-03 refresh instructions](docs/FM-01.md#refreshing-the-calculator).

## Production sessions and permit routing

The deployed console at `https://route-survey.survys.com` uses `https://api.route-survey.survys.com/api` for authentication by default. Other hosts default to `/api`. Set `VITE_API_URL` at build time to change the main API base. Use HTTPS for remote services. HTTP is supported on loopback during development.

Permit traffic defaults to the console origin. There are two deployment options.

- For same-origin routing, enable Apache modules `proxy`, `proxy_http`, `headers` and `rewrite`. Define `RS_PERMIT_UPSTREAM` in Apache before loading [the virtual host](route_survey_console.conf). Supply a trusted, access-controlled service origin without a trailing slash. Use a loopback service or configure Apache TLS proxying with certificate verification for an HTTPS upstream. The gateway forwards the bearer header and strips browser cookies. The backend must enforce user and project permissions.
- For a separate service, build with `VITE_FASTAPI_URL` set to its trusted HTTPS origin. Allow the console origin, credentials and the required HTTP methods and headers, including `Authorization`, `Content-Type`, `Cache-Control` and `X-CSRF-Token`, on that service.

The gateway reserves `/health` and `/api/v1/` even when no upstream is defined. A successful health check requires JSON with a status of `healthy` or `ok`. See [the verification commands](tests/e2e/permits/README.md#backend-verification) for public, signed-in and isolated write checks.

### Apache release bundle

Run `npm run release:console` from the intended checkout with Node 22. This builds the canonical console and same-origin permit gateway, leaves the archive, checksum and manifest under `releases/` and makes no remote changes. Run `npm run test:release` to exercise the packaged files with synthetic credentials and intercepted HTTP requests. Run `npm run verify:live:release` to compare the live entry module with the packaged one and check service health. See [the activation and rollback instructions](docs/console-release.md).

The packaging command skips local environment files and pins the canonical authentication endpoint. Supply any site-specific public build settings, including reporting, maps and payments, through the build process environment. These integrations are outside the sign-in and permit checks.
