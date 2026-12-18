# PhishLens AI — Smart Phishing Detection Platform

PhishLens AI is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) cybersecurity web application that analyzes suspicious URLs and email/SMS messages using deterministic heuristic rules, calculates a `0–100` risk score, explains every detected indicator, and stores scan history in MongoDB.

> **Security & Heuristic Disclaimer:** PhishLens AI performs **static string analysis only**. Submitted URLs are **never opened, fetched, or visited** by the backend or frontend. Heuristic risk scores represent observable structural and linguistic indicators—they are **not** guaranteed security verdicts.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Project Objectives](#project-objectives)
3. [Key Features](#key-features)
4. [Technology Stack](#technology-stack)
5. [MERN Architecture](#mern-architecture)
6. [Folder Structure](#folder-structure)
7. [Installation Instructions](#installation-instructions)
8. [Environment Variables](#environment-variables)
9. [Running the Application](#running-the-application)
10. [API Endpoint Documentation](#api-endpoint-documentation)
11. [Screenshots](#screenshots)
12. [Testing Instructions & Results](#testing-instructions--results)
13. [Current Limitations](#current-limitations)
14. [Future Enhancements](#future-enhancements)
15. [Security Notes](#security-notes)

---

## Problem Statement

Phishing attacks commonly use deceptive links (such as URL shorteners, IP-based hosts, misleading `@` redirects, or lookalike brand domains) and social-engineering messages (urgency pressure, account suspension threats, credential requests, and payment demands) to steal user credentials or financial information. Many users cannot easily tell *why* a link or message is risky before clicking it.

## Project Objectives

- Provide a safe, static inspection tool for URLs and messages without visiting potentially malicious destinations.
- Compute a transparent `0–100` heuristic risk score with clear classifications (`Low Risk`, `Suspicious`, `High Risk`).
- Explain every triggered indicator and provide actionable safety recommendations.
- Persist scan records in MongoDB with full search, filtering, pagination, detail inspection, and deletion.

---

## Key Features

- **Security Overview Dashboard (`/`)**
  - Displays live aggregated statistics from MongoDB: Total Scans, Low Risk, Suspicious, High Risk, URL Scans, and Message Scans.
  - Shows the 5 most recent scans with quick navigation to full history.
- **URL Scanner (`/url-scanner`)**
  - Validates URL format (`http://` or `https://`, length `<= 2048`, no whitespace, valid host/IP) on both frontend and backend.
  - Detects insecure `http://`, IP-based hosts, URL shorteners, `@` redirect tricks, `xn--` punycode domains, high-abuse TLDs, excessive subdomains, brand impersonation on unrelated hosts, sensitive keywords, obfuscation patterns, long URLs, and non-standard ports.
- **Message Scanner (`/message-scanner`)**
  - Validates non-empty message text (`1–10,000` characters).
  - Detects urgency/deadline pressure, account suspension claims, password/OTP requests, sensitive identity/financial data requests, payment pressure, impersonation cues, and extracts embedded `http(s)://` links for static URL analysis.
- **Scan History (`/history`)**
  - Paginated scan records sorted newest-first.
  - Debounced keyword search across input text and summaries, plus filters by scan type (`url` / `message`) and classification (`Low Risk` / `Suspicious` / `High Risk`).
  - Full scan details modal (`GET /api/scans/:id`) and delete confirmation modal (`DELETE /api/scans/:id`).

---

## Technology Stack

- **Frontend:** React 18, Vite, React Router DOM, Axios, Tailwind CSS, Lucide React
- **Backend:** Node.js, Express.js, Helmet, CORS, dotenv
- **Database:** MongoDB (MongoDB Atlas via Mongoose ODM, plus `mongodb-memory-server` for offline development/testing)
- **Testing:** Node.js built-in test runner (`node --test`)

---

## MERN Architecture

```text
┌─────────────────────────────┐
│   React Frontend (Vite)     │  Port 5173
│   Pages, Hooks, Axios API   │
└──────────────┬──────────────┘
               │ HTTP / JSON (REST)
               ▼
┌─────────────────────────────┐
│   Express REST API (Node)   │  Port 5000
│   Validators -> Analyzers   │
│   Controllers & Middleware  │
└──────────────┬──────────────┘
               │ Mongoose ODM
               ▼
┌─────────────────────────────┐
│   MongoDB (Atlas / Dev)     │
│   Scan Collection & Indexes │
└─────────────────────────────┘
```

### Risk Scoring Thresholds

| Score Range | Classification | Meaning |
| :--- | :--- | :--- |
| `0 – 29` | **Low Risk** | No major phishing patterns detected (not a guarantee of safety) |
| `30 – 69` | **Suspicious** | Moderate indicators found; verify independently before trusting |
| `70 – 100` | **High Risk** | Multiple strong phishing indicators detected |

---

## Folder Structure

```text
linksentry/
├── .gitignore
├── package.json                 # Root workspace scripts (concurrently)
├── README.md
├── client/                      # React + Vite + Tailwind CSS frontend
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── assets/              # SVG logo
│       ├── components/
│       │   ├── common/          # RiskBadge, LoadingState, ErrorState, EmptyState
│       │   ├── dashboard/       # StatCard, RecentScansTable
│       │   ├── history/         # HistoryFilters, ScanDetailModal, DeleteConfirmModal
│       │   ├── layout/          # Sidebar, Layout
│       │   └── scanner/         # RiskScoreGauge, AnalysisResultCard
│       ├── hooks/               # useDashboardStats, useScanHistory
│       ├── pages/               # Dashboard, UrlScanner, MessageScanner, ScanHistory, NotFound
│       ├── services/            # api.js (Axios), scanService.js
│       ├── utils/               # validators.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── server/                      # Node.js + Express + Mongoose backend
    ├── .env.example
    ├── API_DOCUMENTATION.md
    ├── app.js
    ├── package.json
    ├── server.js
    ├── config/
    │   └── db.js                # Atlas + dev in-memory MongoDB connector
    ├── controllers/
    │   └── scanController.js
    ├── middleware/
    │   ├── errorHandler.js
    │   └── notFound.js
    ├── models/
    │   └── Scan.js
    ├── routes/
    │   ├── healthRoutes.js
    │   └── scanRoutes.js
    ├── services/
    │   ├── messageAnalyzer.js
    │   └── urlAnalyzer.js
    ├── tests/
    │   ├── analyzers.test.js
    │   ├── health.test.js
    │   ├── scanModel.test.js
    │   ├── scanRoutes.test.js
    │   └── validators.test.js
    └── utils/
        ├── AppError.js
        ├── riskScoring.js
        └── validators.js
```

---

## Installation Instructions

### Prerequisites
- Node.js `v20+` (verified on `v22.14.0`) and npm
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or offline dev mode via `mongodb-memory-server`)

### Install Dependencies

From the project root (`linksentry/`):

```bash
npm run install:all
```

This installs dependencies for the root workspace, `server/`, and `client/`.

---

## Environment Variables

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and add your MongoDB Atlas URI:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/phishlens?retryWrites=true&w=majority
USE_IN_MEMORY_DB=false
```

- Keep `USE_IN_MEMORY_DB=false` when using MongoDB Atlas.
- For offline local testing without Atlas, you can set `USE_IN_MEMORY_DB=true` (development/test only).

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> Never commit `.env` files to GitHub. Both `server/.env` and `client/.env` are excluded in `.gitignore`.

---

## Running the Application

Start both the backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) together from the root directory:

```bash
npm run dev
```

Or run them separately in two terminals:

```bash
# Terminal 1 — Backend
npm run server

# Terminal 2 — Frontend
npm run client
```

---

## API Endpoint Documentation

Full request/response examples are available in [server/API_DOCUMENTATION.md](./server/API_DOCUMENTATION.md).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Check API server and MongoDB connection status |
| `POST` | `/api/scans/url` | Statically analyze a URL string and save the result |
| `POST` | `/api/scans/message` | Statically analyze a message/email and save the result |
| `GET` | `/api/scans` | Retrieve paginated scans (`page`, `limit`, `type`, `classification`, `search`) |
| `GET` | `/api/scans/stats` | Retrieve aggregated dashboard counts and 5 most recent scans |
| `GET` | `/api/scans/:id` | Retrieve a single scan by MongoDB ObjectId |
| `DELETE` | `/api/scans/:id` | Delete a scan record by MongoDB ObjectId |

---

## Screenshots

To add screenshots before submitting to GitHub:
1. Run `npm run dev` and open `http://localhost:5173/`.
2. Capture screenshots of:
   - **Dashboard** (`/`) showing live metrics and recent activity
   - **URL Scanner** (`/url-scanner`) showing a High Risk analysis result
   - **Message Scanner** (`/message-scanner`) showing detected indicators
   - **Scan History** (`/history`) showing filters, table, and details modal
3. Save them in a `docs/screenshots/` folder and embed them here using standard Markdown image syntax:
   ```markdown
   ![Dashboard Overview](./docs/screenshots/dashboard.png)
   ```

---

## Testing Instructions & Results

### Run Automated Backend Tests

```bash
npm run test:server
```

- Uses Node's built-in test runner (`node --test tests/*.test.js`) with an isolated `mongodb-memory-server` database so tests never touch production data.
- **Verified result:** `33 / 33` tests passing (`0` failures) across `health.test.js`, `validators.test.js`, `analyzers.test.js`, `scanModel.test.js`, and `scanRoutes.test.js`.

### Run Frontend Production Build

```bash
npm --prefix client run build
```

- **Verified result:** `vite build` succeeds cleanly (`1681` modules transformed into `client/dist/`).

---

## Current Limitations

- **Static heuristic rules only:** PhishLens AI does not perform live DNS/WHOIS lookups, SSL certificate inspection, or external threat-intelligence API queries.
- **Fixed rule & shortener lists:** Unlisted URL shorteners, newly registered domains, or non-English phishing templates may score lower.
- **Plain-text message inspection:** Does not parse raw email headers (`SPF`, `DKIM`, `DMARC`) or inspect file attachments.
- **No user authentication or rate limiting:** Designed as a single-workspace assessment application; public deployment should add rate limiting and authentication.

---

## Future Enhancements

- Add optional `SPF`/`DKIM` email header parsing.
- Add API rate limiting (`express-rate-limit`) for public deployments.
- Export scan reports as JSON or CSV.
- Add user authentication for multi-user workspaces.

---

## Security Notes

- Submitted URLs are **never** fetched, opened, or DNS-resolved by the server.
- Client-supplied `riskScore` or `classification` fields are ignored by the backend; scores are computed strictly on the server.
- All user inputs are validated on both frontend and backend, and centralized error handling avoids exposing stack traces or database credentials.
