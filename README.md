# Nexus HR Analytics Dashboard

[![CI](https://github.com/snehalghodke23105/hr-analytics-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/snehalghodke23105/hr-analytics-dashboard/actions/workflows/ci.yml)

A **portfolio-grade, enterprise-level HR Analytics platform** built with a full TypeScript stack. Provides real-time workforce intelligence across 1,200 employees — including attrition risk scoring, demographic breakdowns, compensation analysis, satisfaction tracking, and an AI-assisted stay-interview scheduler.

Live demo: *(deploy via Replit to generate a public URL)*

---

## Screenshots

> Dashboard pages are available at `/`, `/attrition`, `/risk-scores`, `/demographics`, `/salary`, `/satisfaction`, `/employees`, and `/stay-interviews`.

---

## Features

| Page | What it shows |
|---|---|
| **Overview** | KPI summary cards, attrition trend chart, department heatmap |
| **Attrition Risk** | By-department attrition rates, risk factor breakdown, satisfaction vs. attrition |
| **Risk Scoring** | Predictive risk scores for every employee; filter by department or risk level |
| **Demographics** | Gender representation & pay equity, age distribution, education breakdown |
| **Compensation** | Salary ranges by department, min/max/median, gender pay gap analysis |
| **Satisfaction** | Score distribution, by-department averages, overtime vs. satisfaction |
| **Employees** | Searchable, paginated employee table with full profile data |
| **Stay Interviews** | Monthly scheduler: top-20 highest-risk employees with personalized conversation guides |

### Attrition Risk Scoring Engine

A deterministic, multi-factor scoring model (`0–100`) built from 7 behavioral signals:

- **Satisfaction score** (max 30 pts) — strongest predictor
- **Overtime burden** (max 20 pts)
- **Work-life balance** (max 15 pts)
- **Early tenure** (max 15 pts) — first year is the highest-risk window
- **Performance rating** (max 10 pts) — low performance signals disengagement
- **High-turnover department bonus** (max 8 pts)
- **Attendance rate** (max 5 pts)
- **Compound penalty** for overtime + low satisfaction together

### Stay-Interview Scheduler

Automatically surfaces the **top 20 highest-risk employees** for the current month and generates a **personalized conversation guide** for each one, including:
- Urgency tier (Critical / High / Standard)
- Suggested interviewer (HR Director, HR Business Partner, or Direct Manager)
- Personalized opening question
- 3–9 collapsible conversation sections with role-specific interview questions
- Red flags to watch for during the conversation
- Post-interview recommended actions

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 7, Tailwind CSS, shadcn/ui |
| **Charts** | Recharts |
| **Data fetching** | TanStack React Query v5 |
| **Routing** | Wouter |
| **Backend** | Express 5, Node.js 24, TypeScript |
| **Database** | PostgreSQL + Drizzle ORM |
| **Validation** | Zod v4, drizzle-zod |
| **API contract** | OpenAPI 3.1 spec → Orval codegen (React Query hooks + Zod schemas) |
| **Build** | esbuild (API), Vite (frontend) |
| **Monorepo** | pnpm workspaces |
| **Logging** | Pino (structured JSON logs) |

---

## Project Structure

```
├── artifacts/
│   ├── api-server/          # Express 5 REST API (port 8080)
│   │   └── src/
│   │       ├── routes/      # hr.ts, risk.ts, health.ts
│   │       ├── lib/
│   │       │   ├── riskScoring.ts      # Attrition risk model
│   │       │   └── talkingPoints.ts    # Stay-interview guide generator
│   │       └── index.ts
│   └── hr-dashboard/        # React + Vite frontend
│       └── src/
│           ├── pages/       # 8 dashboard pages
│           ├── components/  # Shared UI, charts, layout
│           └── lib/         # Formatters, constants
├── lib/
│   ├── api-spec/            # OpenAPI 3.1 spec (source of truth)
│   │   └── openapi.yaml     # 16+ endpoints defined here
│   ├── api-client-react/    # Orval-generated React Query hooks
│   ├── zod-schemas/         # Orval-generated Zod validation schemas
│   └── db/                  # Drizzle ORM schema + seed script
│       └── src/
│           ├── schema/      # employees table definition
│           └── seed.ts      # Seeds 1,200 realistic employees
└── scripts/                 # Shared utility scripts
```

---

## API Endpoints

All routes are prefixed with `/api`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/hr/summary` | Top-level KPIs (headcount, attrition rate, avg salary, etc.) |
| GET | `/hr/departments` | Per-department metrics |
| GET | `/hr/attrition/by-department` | Attrition rate per department |
| GET | `/hr/attrition/trends` | Monthly attrition trend over time |
| GET | `/hr/attrition/risk-factors` | Risk factor breakdown with attrition rates |
| GET | `/hr/attrition/risk-scores` | Employee-level risk scores (paginated, filterable) |
| GET | `/hr/attrition/risk-summary` | Aggregate risk stats + score distribution |
| GET | `/hr/demographics/gender` | Gender representation, pay, attrition |
| GET | `/hr/demographics/age` | Age group distribution and attrition |
| GET | `/hr/demographics/education` | Education level breakdown |
| GET | `/hr/salary/by-department` | Salary min/max/avg/median per department |
| GET | `/hr/overtime` | Overtime rates and attrition impact by department |
| GET | `/hr/satisfaction` | Satisfaction score distribution and department averages |
| GET | `/hr/tenure` | Tenure cohort attrition and salary data |
| GET | `/hr/promotions` | Promotion rates by department and tenure |
| GET | `/hr/stay-interviews/schedule` | Monthly stay-interview schedule with conversation guides |
| GET | `/hr/employees` | Paginated, searchable employee list |

The OpenAPI spec (`lib/api-spec/openapi.yaml`) is the **source of truth**. Client hooks and Zod schemas are generated from it — never edit generated files directly.

---

## Dataset

The database is seeded with **1,200 synthetic employees** spanning a 3-year period with realistic distributions:

- **10 departments**: Engineering (256), Sales (181), Operations (145), Marketing (127), Customer Support (115), Finance (106), Product (85), HR (66), Data Science (76), Legal (43)
- **Attrition rate**: 26.4% (317 exits) — above industry benchmark, intentionally
- **Salary range**: $38K (Customer Support) → $151K (Data Science)
- **Risk breakdown**: 48 high-risk, 411 medium, 741 low

Key findings surfaced by the dashboard:
- Sales has the highest attrition (34.3%) and 18 high-risk employees
- Overtime workers leave at 35.4% vs 22.8% for non-overtime
- New hires (<1 year) leave at 37.8% — the most vulnerable window
- No gender pay gap ($316 difference favoring women)
- Data Science is the most stable department (13.2% attrition, $115K avg salary)

---

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL (or a Postgres-compatible connection string)

### Setup

```bash
# Install dependencies
pnpm install

# Set required environment variable
export DATABASE_URL="postgresql://user:password@host:5432/dbname"
export SESSION_SECRET="any-random-string"

# Push database schema
pnpm --filter @workspace/db run push

# Seed 1,200 employees
pnpm --filter @workspace/db run seed

# Start the API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Start the dashboard (port auto-assigned)
pnpm --filter @workspace/hr-dashboard run dev
```

### Codegen (after editing the OpenAPI spec)

```bash
pnpm --filter @workspace/api-spec run codegen
```

### Typecheck

```bash
pnpm run typecheck
```

---

## Architecture Decisions

**Contract-first API design** — The OpenAPI spec is written first; client hooks and schemas are generated from it. This prevents client-server drift and makes the API self-documenting.

**Deterministic risk scoring** — The attrition risk model is rule-based, not ML-based. This makes it auditable, explainable, and immediately deployable without training data. Scores are computed at query time, not stored.

**Monorepo with pnpm workspaces** — Shared types, generated client code, and the database schema live in `lib/` packages. `artifacts/` packages are leaf nodes that import from `lib/` but never from each other.

**Generated talking points** — Stay-interview conversation guides are generated algorithmically from each employee's risk factor profile. The same employee always gets the same guide, making it reproducible and auditable.

---

## License

MIT
