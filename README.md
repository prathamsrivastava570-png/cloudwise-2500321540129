# CloudWise
## 1. Project overview
Name: <your name> · Roll: <roll no> · Problem 2
Advises how to run a workload on cloud, with costs.
## 2. System parameters
Target 70%, minimum 1 instance, 1 hour scale-up delay. Values and rate card: `lib/config.js`.
## 3. Architecture
```mermaid
flowchart LR
  U[Browser] --> F[Vercel static UI - PaaS]
  F --> A[Vercel serverless API - PaaS/FaaS]
  A --> D[(Neon Postgres - PaaS/DBaaS)]
```
PaaS: the provider manages servers, OS and scaling. No object storage needed.
## 4. Proof of zero cost
Vercel Hobby, Neon Free, GitHub. <confirm: no card entered, no paid plan>
## 5. Scaling to 800 users
Static files come from the CDN and functions scale out. The database is likely to be the first limit (compute and cold start); the HTTP driver avoids holding connections. Caching saved scenarios would reduce load. Not load tested.
## 6. Setup and API
`npm i`, copy `.env.example` to `.env.local`, then `npx vercel dev`.
- `POST /api/estimate` body: `{"curve":[24 numbers],"users":500,"storageGB":50,"dataOutGB":100,"osControl":false,"onCampus":false,"shared":false}`
- `GET /api/estimate` rules
- `POST /api/scenarios` save, `GET /api/scenarios?id=` read
- `GET /health`
## 7. Links
Live: · Health: · GitHub: · Video:
## 8. Declaration
<your declaration>. AI tools used: Claude (generated the initial code).
