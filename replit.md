# TechDocGen-AI

## Overview
AI-powered code documentation generator. Users connect a GitHub repository and generate comprehensive documentation using OpenAI. Supports multiple programming languages and documentation types (API docs, README, comments, technical guides).

## Recent Changes
- 2026-02-12: Renamed app from DocuWriter.ai to TechDocGen-AI
- 2026-02-10: Changed source code input from paste to GitHub repo URL fetching with file tree browser
- 2026-02-10: Initial MVP build with landing page, dashboard, document generator, document viewer
- Uses Replit AI Integrations for OpenAI (no API key needed)

## Architecture
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui components
- **Backend**: Express.js with PostgreSQL via Drizzle ORM
- **AI**: OpenAI via Replit AI Integrations (gpt-5-mini model)
- **GitHub Integration**: Uses GitHub REST API to fetch public repo file trees and contents
- **Routing**: wouter for client-side routing
- **State**: TanStack React Query for server state

## Pages
- `/` - Landing page with hero, features, pricing sections
- `/dashboard` - Document management with sidebar navigation
- `/generate` - GitHub repo URL input, file tree browser, language/doc type selection
- `/document/:id` - Document viewer with tabs for docs and source code, repo URL link

## Data Model
- `documents` table: id, title, language, sourceCode, generatedDoc, docType, repoUrl, status, createdAt

## API Endpoints
- `GET /api/documents` - List all documents
- `GET /api/documents/:id` - Get single document
- `POST /api/repo/fetch` - Fetch repo file tree from GitHub URL
- `POST /api/documents/generate` - Generate documentation (fetches code from GitHub, sends to AI)
- `DELETE /api/documents/:id` - Delete document

## Key Files
- `shared/schema.ts` - Drizzle schema definitions
- `server/routes.ts` - API endpoints (includes GitHub API integration)
- `server/storage.ts` - Database storage interface
- `server/seed.ts` - Seed data for demo
- `client/src/pages/` - All page components

## User Preferences
- Dark mode by default
- Inter font for sans-serif, JetBrains Mono for monospace
