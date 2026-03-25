# replit.md

## Overview

QualiGuard QMS — A frontend-only Quality Management System for document control and compliance tracking. Built with React + TypeScript. **No backend or database required.** All data is stored in browser localStorage, seeded from JSON files.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend-Only Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**:
  - Zustand for global user context
  - TanStack React Query for caching
  - localStorage via `mock-store.ts` for all data persistence
- **UI Components**: shadcn/ui built on Radix UI
- **Styling**: Tailwind CSS
- **Build Tool**: Vite (runs directly, no Express server needed)

### Data Layer (No Backend)
- **Seed Data**: JSON files in `client/src/data/` (documents, audit-logs, notifications)
- **Runtime Store**: `client/src/lib/mock-store.ts` — reads from JSON on first load, persists changes to localStorage
- **Reset**: `localStorage.clear(); location.reload()` in browser console

### Local Development
```bash
npm install
npx vite         # runs on http://localhost:5173
# OR
./start.sh       # convenience shell script
```

### Replit Workflow
- Command: `npx vite --port 5000 --host 0.0.0.0`
- Port: 5000 (Replit webview requirement)
- No Express/Node backend required

### Vite Config
- Replit plugins (cartographer, devBanner, runtimeErrorModal) load ONLY when `REPL_ID` env var is set
- Works without any Replit-specific config locally

## Project Structure

```
client/
├── src/
│   ├── components/layout-shell.tsx  # Sidebar + header + Qema chatbot
│   ├── pages/
│   │   ├── dashboard.tsx
│   │   ├── document-library.tsx     # Virtualized list with filters
│   │   ├── document-detail.tsx      # PDF viewer + audit trail + approval
│   │   ├── upload-document.tsx      # File upload form
│   │   └── notifications.tsx
│   ├── data/                        # JSON seed data (replaces backend)
│   │   ├── documents.json           # 10 sample QMS documents
│   │   ├── audit-logs.json          # 13 audit trail entries
│   │   └── notifications.json       # 5 sample notifications
│   ├── hooks/use-documents.ts       # React Query hooks → mock-store
│   ├── lib/mock-store.ts            # localStorage data store
│   └── stores/use-user-store.ts     # Current user (Dr. Jane Doe, admin)
shared/
├── schema.ts                        # TypeScript type definitions only
└── routes.ts                        # API path constants (not used for API calls)
server/                              # Express server (Replit serving only)
README.md                            # Local setup instructions
start.sh                             # Convenience shell script for local dev
```

## Key Design Decisions
- **No API Calls**: All data reads/writes go through `mock-store.ts`
- **JSON as Backend**: Seed data in `client/src/data/*.json` — edit these to change default data
- **localStorage Persistence**: Changes survive page reloads; localStorage.clear() resets to JSON defaults
- **Replit-agnostic Vite**: Replit plugins guarded by `REPL_ID` env check

## External Dependencies Used
- shadcn/ui + Radix UI (components)
- Lucide React (icons)
- TanStack Query (data caching) + TanStack Virtual (virtualized lists)
- react-pdf (PDF viewer)
- date-fns (date formatting)
- Zustand (user state)
- Wouter (routing)
- Zod (form validation)
