# QualiGuard QMS

A frontend-only Quality Management System (QMS) for document control and compliance tracking. Built with React + TypeScript + Tailwind CSS.

## Features

- Document lifecycle management (Draft → Review → Approved → Obsolete)
- Electronic signature approval workflow
- Audit trail for every document action
- Role-based access control (Admin, Editor, Viewer)
- Qema AI chatbot assistant for QMS guidance
- Real-time notifications
- PDF document viewer
- Virtualized document library for large datasets
- Data persisted in browser localStorage (no database required)

## Local Development

### Prerequisites

- Node.js 18+ and npm

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npx vite
```

The app opens automatically at **http://localhost:5173**

> **Windows users**: Run `npx vite` in your terminal (PowerShell, CMD, or Git Bash)

### Build for Production

```bash
# Build static files to ./dist/
npx vite build

# Preview the production build
npx vite preview
```

## Data

All application data is stored in **browser localStorage** — no backend or database needed. The app seeds realistic QMS documents on first load from JSON files in `client/src/data/`:

| File | Description |
|------|-------------|
| `documents.json` | 10 sample QMS documents (SOPs, Policies, Forms) |
| `audit-logs.json` | Audit trail entries for each document |
| `notifications.json` | Sample user notifications |

To reset data to defaults, run in the browser console:
```javascript
localStorage.clear();
location.reload();
```

## Project Structure

```
client/                   # React frontend (all you need locally)
├── src/
│   ├── components/       # UI components
│   │   └── layout-shell.tsx   # Sidebar, header, Qema chatbot
│   ├── pages/            # Route pages
│   │   ├── dashboard.tsx
│   │   ├── document-library.tsx
│   │   ├── document-detail.tsx
│   │   ├── upload-document.tsx
│   │   └── notifications.tsx
│   ├── data/             # JSON seed data (backend replacement)
│   │   ├── documents.json
│   │   ├── audit-logs.json
│   │   └── notifications.json
│   ├── hooks/
│   │   └── use-documents.ts   # Data access hooks (reads from mock store)
│   ├── lib/
│   │   └── mock-store.ts      # localStorage-backed data store
│   └── stores/
│       └── use-user-store.ts  # Current user (Dr. Jane Doe, admin)
shared/                   # TypeScript type definitions
server/                   # Express server (Replit/deployment only, not needed locally)
```

## Default User

The app runs as **Dr. Jane Doe** (Admin role) by default. Admins can approve/reject documents. To change the user, edit `client/src/stores/use-user-store.ts`.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** (build tool & dev server)
- **Tailwind CSS** + **shadcn/ui** (styling)
- **Wouter** (routing)
- **TanStack Query** (data fetching/caching)
- **TanStack Virtual** (virtualized lists)
- **react-pdf** (PDF viewer)
- **Zustand** (global state)
- **localStorage** (data persistence)
