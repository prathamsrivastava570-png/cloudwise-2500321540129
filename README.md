# CloudWise

## 1. Project overview
- **Name:** Pratham Srivastava (CSE DS-A)
- **Roll number:** 2500321540129
- **Problem:** 2, CloudWise
- **Summary:** Recommends cloud models, compares monthly costs and simulates elastic scaling.

## 2. System parameters
| Parameter | Value |
|---|---|
| Target utilisation | 70% per instance |
| Minimum instances | 1 at every hour |
| Scale-up delay | 1 hour |

These values and the ABES Cloud rate card are set in `lib/config.js`.

## 3. Technical architecture
```mermaid
flowchart LR
  U[Browser] --> F[Static UI on Vercel]
  F --> A[Serverless API on Vercel]
  A --> D[(Neon Postgres)]
```
| Layer | Runs on | Model | Why |
|---|---|---|---|
| Frontend | Vercel | PaaS | Vercel manages hosting and CDN |
| Backend | Vercel Functions | PaaS (serverless/FaaS) | No server to manage, scales on demand |
| Database | Neon Postgres | PaaS (DBaaS) | Managed database that scales to zero |
| Object storage | Not needed | - | The app stores no files |

Deployment model: public cloud.

## 4. Proof of zero cost
Services used: Vercel Hobby, Neon Free and GitHub Free. No card was entered and no paid plan was started.

## 5. Scaling to 800 users
Static files are served by the CDN and serverless functions scale out with requests. The database is likely to be the first limit, especially during a cold start after idle time. The HTTP database driver avoids holding open connections. Caching saved scenarios would reduce database load. This has not been load tested.

## 6. Setup and API
Run locally: `npm i`, copy `.env.example` to `.env.local`, then `npx vercel dev`.

Environment variables: `DATABASE_URL`, `ROLL_NO`

| Method | Endpoint | Use |
|---|---|---|
| POST | `/api/estimate` | Cost breakdown and recommendation |
| GET | `/api/estimate` | Decision rules |
| POST | `/api/scenarios` | Save a scenario |
| GET | `/api/scenarios?id={id}` | Read a saved scenario |
| GET | `/health` | Health check |

Sample body for `POST /api/estimate` and `POST /api/scenarios`:
```json
{"curve":[5,5,5,5,5,10,20,60,180,350,420,400,250,300,380,320,220,120,90,110,130,80,30,10],"users":500,"storageGB":50,"dataOutGB":100,"osControl":false,"onCampus":false,"shared":false}
```

## 7. Important links
- Live demo: https://cloudwise-2500321540129.vercel.app/
- Health: https://cloudwise-2500321540129.vercel.app/health
- GitHub: https://github.com/prathamsrivastava570-png/cloudwise-2500321540129
- Demo video: https://drive.google.com/file/d/1hmM3aga-QWSjKO52KQc3GDr-0gmcyHFn/view?usp=sharing

## 8. Declaration
This is my individual submission. AI tool used: Claude, for generating the initial code and README and for deployment guidance.
