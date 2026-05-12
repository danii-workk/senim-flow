# Senim Flow

> Trust-driven CRM, inbox, and support platform for social commerce.

`Senim Flow` is a full-stack web application built for small online sellers who work across `Instagram`, `WhatsApp`, `Kaspi`, and `Telegram`.

The goal is simple: keep orders, customers, messages, follow-ups, and support in one operational flow instead of scattering them across chats, spreadsheets, and memory.

## Why this project exists

Small commerce teams usually have the same problems:

- orders come from different channels
- customer conversations get lost
- support has no single queue
- managers cannot clearly see profit, risk, and follow-up workload
- business owners do not trust their current process enough to scale it

`Senim Flow` was created as a practical answer to that chaos:

- one workspace for seller operations
- one customer database
- one support desk
- one inbox layer prepared for real integrations

## What is already implemented

Current stage: `Stage 15 / Real integrations`

### Core product

- seller dashboard
- customer database
- order management
- follow-up tasks
- customer touchpoints
- profit and revenue analytics

### Team and access

- role-based access: `ADMIN`, `MANAGER`, `SELLER`
- team member management
- protected server-side access rules

### Support and communication

- public client portal
- support tickets
- ticket replies
- internal support desk
- inbox threads and messages
- intake endpoint for incoming messages

### Platform and backend

- PostgreSQL database
- Prisma schema and migrations
- Next.js route handlers
- OpenAPI / Swagger docs
- LAN launch mode for local network testing
- runtime readiness config
- rate limiting for auth, client portal, and webhooks
- security headers for production deployment
- separate `/api/health` and `/api/readiness` checks for deployment

## Product highlights

### Customers

- customer profile with source, city, segment, tags, VIP flag
- preferred contact channel
- notes and touchpoint history
- safe customer deletion flow from the database

### Orders

- manual order creation
- editable statuses
- filtering and sorting
- order comments and linked customer history

### Support

- clients can check orders and create support requests
- admins can process tickets from one place
- replies are stored in the database

### Inbox

- internal thread system already works
- webhook-ready endpoints for `WhatsApp` and `Instagram`
- intake flow prepared for real incoming messages

## Tech stack

### Frontend

- `Next.js 16`
- `React 19`
- `TypeScript`
- `Tailwind CSS 4`

### Backend

- `Next.js App Router`
- `Route Handlers`
- `Prisma`
- `PostgreSQL`

### Tooling

- `ESLint`
- `npm`
- `PowerShell / Git Bash`

## Architecture

```text
Browser
  -> Next.js App Router
    -> Route Handlers / API
      -> Prisma Client
        -> PostgreSQL
```

Main layers:

- `src/app` — pages, route handlers, API routes
- `src/components` — UI components
- `src/hooks` — client-side orchestration
- `src/lib` — business logic, auth, serializers, access rules, OpenAPI helpers
- `prisma` — schema, migrations, seed data

## Key entities

The current data model includes:

- `User`
- `TeamMember`
- `Customer`
- `Order`
- `FollowUpTask`
- `CustomerTouchpoint`
- `SupportTicket`
- `SupportTicketReply`
- `InboxThread`
- `InboxMessage`
- `IntegrationConnection`

## Demo roles

The project includes role-based workspace behavior.

### Admin

- full access to all sections
- can manage team
- can change settings
- can remove customers from the database

### Manager

- works with inbox, support, customers, and orders
- has operational visibility but limited admin control

### Seller

- works with customers and orders
- restricted from sensitive admin actions

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create local environment

Copy `.env.example` into `.env` and fill in your values.

Example variables:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/senim_flow?schema=public"
SENIM_ADMIN_EMAIL="founder@senimflow.kz"
SENIM_ADMIN_PASSWORD="change-me"
SENIM_SESSION_SECRET="change-me-session-secret"
SENIM_WEBHOOK_SECRET="change-me-webhook-secret"
```

### 3. Run the app

```bash
npm run dev
```

Open:

- [http://localhost:3000](http://localhost:3000)

### 4. Run on local network

```bash
npm run dev:lan
```

### 5. Production build

```bash
npm run build
npm run start
```

## API docs

The project includes built-in API documentation:

- `/api/openapi`
- `/api-docs`
- `/api/health`
- `/api/server-info`

## Project structure

```text
SenimFlow project/
├─ src/
│  ├─ app/
│  ├─ components/
│  ├─ hooks/
│  └─ lib/
├─ prisma/
├─ scripts/
├─ README.md
├─ .env.example
├─ package.json
└─ next.config.ts
```

### Important folders

#### `src/app`

Application routes, pages, public portal, and API handlers.

#### `src/components`

All UI sections, including seller workspace, support desk, theme toggle, and client portal.

#### `src/hooks`

Client-side state orchestration and interaction logic.

#### `src/lib`

Reusable business logic, auth, access control, Prisma helpers, inbox logic, and OpenAPI generation.

#### `prisma`

Database schema, migrations, and seed file.

#### `scripts`

Local development helpers such as LAN info scripts.

## Development story

The project grew step by step instead of trying to become “enterprise” on day one.

### Stage 1

Product idea and market positioning for Kazakhstan.

### Stage 2

First dashboard and UI direction.

### Stage 3

Orders and customers CRUD.

### Stage 4

Real PostgreSQL + Prisma integration.

### Stage 5

Authentication and role separation.

### Stage 6

Analytics, profit settings, and richer customer profiles.

### Stage 7

Support desk and public client portal.

### Stage 8

OpenAPI, Swagger docs, and LAN/server utilities.

### Stage 9

Inbox and integration-ready communication layer.

### Stage 10

Team operations and role-driven workspace behavior.

## What makes this project strong

- real database-backed full-stack app
- practical product idea, not a toy CRUD
- server-side protected role access
- public and internal flows in one codebase
- inbox + support + CRM combined
- OpenAPI already included
- good foundation for real integrations

## Next steps

Planned next moves:

- audit log
- real-time notifications
- real `WhatsApp Business API`
- `Instagram Graph API` intake
- multi-store support
- file attachments
- production deployment
- monitoring and backups

## Repository update via Git Bash

After editing the README, push it like this:

```bash
cd "/c/Users/asd/OneDrive/Документы/SenimFlow project"
git status
git add README.md
git commit -m "Refresh GitHub README"
git push origin main
```

If you also changed `.gitignore` or `.env.example`, then use:

```bash
git add README.md .gitignore .env.example
git commit -m "Polish repository presentation"
git push origin main
```

## Author note

This repository is not just a code demo.  
It is a serious product foundation for a trust-and-operations platform in social commerce.
