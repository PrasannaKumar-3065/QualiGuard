# replit.md

## Overview

This is a Quality Management System (QMS) application for document control and compliance tracking. It provides document lifecycle management with features including document upload, review workflows, approval processes, audit logging, notifications, and an AI-powered chat assistant. The application is designed for regulated industries like pharmaceuticals where document traceability and version control are critical.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: 
  - Zustand for global user context
  - TanStack React Query for server state and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens for enterprise theming
- **Build Tool**: Vite with HMR support

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for validation
- **Development**: Vite middleware integration for seamless full-stack development
- **Production**: Static file serving from compiled client bundle

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` defines all database tables
- **Migrations**: Drizzle Kit for schema push (`npm run db:push`)
- **Key Tables**: users, documents, audit_logs, notifications, chat_messages

### Project Structure
```
client/           # React frontend application
├── src/
│   ├── components/   # UI components including shadcn/ui
│   ├── pages/        # Route components
│   ├── hooks/        # Custom React hooks
│   ├── stores/       # Zustand stores
│   └── lib/          # Utilities and query client
server/           # Express backend
├── index.ts      # Server entry point
├── routes.ts     # API route definitions
├── storage.ts    # Database access layer
└── db.ts         # Database connection
shared/           # Shared code between client/server
├── schema.ts     # Drizzle database schema
└── routes.ts     # API contract definitions with Zod
```

### Key Design Decisions
- **Shared Types**: Database schema and API contracts in `shared/` directory ensure type safety across the full stack
- **Denormalized Data**: Document owner names are stored directly on documents for simpler frontend queries
- **Virtualized Lists**: Large document lists use TanStack Virtual for performance
- **PDF Viewing**: react-pdf library for in-browser document preview

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Connection**: pg Pool with Drizzle ORM wrapper

### UI/Component Libraries
- **Radix UI**: Headless component primitives for accessibility
- **shadcn/ui**: Pre-styled component collection
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Dev server and bundler with Replit-specific plugins
- **esbuild**: Production server bundling
- **TypeScript**: Full type coverage across client and server

### Runtime Dependencies
- **express-session**: Session management (configured for pg-simple store)
- **react-pdf**: PDF document rendering
- **date-fns**: Date formatting utilities
- **zod**: Runtime validation for API contracts