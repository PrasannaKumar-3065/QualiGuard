# replit.md

## Overview

This is a Quality Management System (QMS) application for document control and compliance tracking. It provides document lifecycle management with features including document upload, review workflows, approval processes, audit logging, notifications, and an AI-powered chat assistant (Qema). The application is designed for regulated industries like pharmaceuticals where document traceability and version control are critical.

**Architecture note**: The frontend is fully self-contained — all data is stored in the browser's localStorage via a mock data store. No backend database calls are made from the frontend. The Express server still runs (for Vite dev/production serving) but is not required for the UI to function.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: 
  - Zustand for global user context
  - TanStack React Query for server-state caching
  - localStorage via `client/src/lib/mock-store.ts` for all data persistence
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens for enterprise theming
- **Build Tool**: Vite with HMR support

### Mock Data Layer
- **Location**: `client/src/lib/mock-store.ts`
- **Persistence**: Browser localStorage (data survives page reloads)
- **Seed Data**: 10 realistic QMS documents, 7 audit log entries, 5 notifications
- **Supports**: Full CRUD for documents, audit logs, notifications, and chat messages
- **AI Responses**: Keyword-based response matching for Qema chatbot

### Backend Architecture (serving only)
- **Framework**: Express.js with TypeScript
- **Purpose**: Serves the Vite dev server / compiled frontend in production
- **Note**: Backend API routes exist but are NOT called by the frontend

### Project Structure
```
client/           # React frontend application
├── src/
│   ├── components/   # UI components including shadcn/ui
│   │   └── layout-shell.tsx  # Main layout with sidebar, header, ChatBot, notifications
│   ├── pages/        # Route components
│   │   ├── dashboard.tsx
│   │   ├── document-library.tsx
│   │   ├── document-detail.tsx
│   │   ├── upload-document.tsx
│   │   └── notifications.tsx
│   ├── hooks/
│   │   └── use-documents.ts  # All document/audit data hooks (uses mock-store)
│   ├── stores/
│   │   └── use-user-store.ts # Mock user session (Dr. Jane Doe, admin role)
│   └── lib/
│       ├── mock-store.ts     # localStorage-backed data store (replaces backend)
│       └── queryClient.ts    # TanStack Query setup
server/           # Express backend (serving only)
shared/           # Shared TypeScript types
├── schema.ts     # Drizzle DB schema (types still used in frontend for reference)
└── routes.ts     # Simplified route path constants
```

### Key Design Decisions
- **Frontend-Only Data**: All CRUD goes through `mock-store.ts`, zero API calls
- **localStorage Persistence**: Data survives browser refreshes
- **Seed Data**: Realistic pharmaceutical QMS documents loaded on first visit
- **Virtualized Lists**: Document library uses TanStack Virtual for performance
- **PDF Viewing**: react-pdf library with a sample PDF for preview
- **Qema AI**: Keyword-matching chatbot with pharmaceutical QMS responses

## External Dependencies

### UI/Component Libraries
- **Radix UI**: Headless component primitives for accessibility
- **shadcn/ui**: Pre-styled component collection
- **Lucide React**: Icon library

### Data/State
- **Zustand**: User store
- **TanStack React Query**: Query caching
- **TanStack Virtual**: Virtualized document list

### Development Tools
- **Vite**: Dev server and bundler
- **TypeScript**: Full type coverage
- **date-fns**: Date formatting utilities
- **zod**: Runtime validation
