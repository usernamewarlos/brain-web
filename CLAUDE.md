@AGENTS.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start Next.js dev server (http://localhost:3000)
npm run build        # Production build
npm run start        # Start production server
```

Database: Supabase (project ref: fyykkjtukhawkjcdhfbz). Schema in `supabase-schema.sql`.

## Architecture

**Next.js 16 App Router** with Supabase auth + Postgres. Dark theme SaaS-style UI.

- `app/page.tsx` — Landing page (public)
- `app/(auth)/` — Login/signup with Supabase Auth
- `app/dashboard/` — Main brain app (protected, requires auth)
- `app/onboarding/` — First-time user wizard
- `middleware.ts` — Route protection (redirects unauthenticated users)

**Key directories:**
- `components/brain/` — Graph visualization, node detail panel, stats bar
- `components/ui/` — shadcn/ui components
- `lib/` — Supabase clients, types, colors, hooks

## Graph Visualization

`components/brain/graph.tsx` is a custom Canvas + D3 force simulation (NOT react-force-graph). It renders directly to a `<canvas>` element with:
- D3 force simulation for physics (charge, link, center, collision forces)
- Custom Canvas2D rendering for nodes (3D shiny spheres with specular highlights)
- Edge particles flowing along connections
- Dot grid background
- Zoom/pan via mouse wheel and drag
- Node hover/select with connected node highlighting

**Critical: hover state is internal (useRef, not useState)** to avoid parent re-renders which restart the simulation. All reactive state from parent (selectedNodeId, connectedNodeIds) is accessed via refs updated on each render, not in the useEffect dependency array.

## Database (Supabase)

Tables: `nodes`, `edges`, `chat_messages`, `mood_log`, `profiles`. All have Row Level Security — each user only sees their own data. Schema defined in `supabase-schema.sql`.

## Key Patterns

- `lib/hooks/use-brain.ts` — Main data hook. Fetches nodes/edges from Supabase, provides CRUD operations, derived state (connectedNodeIds, graphLinks, selectedNode).
- `lib/supabase-browser.ts` — Client-side Supabase client (uses `createBrowserClient`)
- `lib/supabase-server.ts` — Server-side Supabase client (uses `createServerClient` with cookies)
- `lib/colors.ts` — Desaturated category color palette (muted tones for dark backgrounds)
- `lib/types.ts` — BrainNode, BrainEdge, MoodEntry, ChatMessage, GraphLink types

## Design System

- Typography: Space Grotesk (display/headings) + DM Sans (body)
- Colors: OKLCH-based warm dark theme with indigo accent
- Utilities: `.glass` (frosted blur), `.clay-card` (soft 3D card), `.text-gradient`
- Component style: shadcn/ui with rounded-xl/2xl, dark surfaces

## Companion Projects

- `/Users/jackgagnon/brAIn` — Original Electron desktop app (preserved at git commit 5f008a2)
- Data was migrated from Electron's SQLite to Supabase
- MCP server at `/Users/jackgagnon/brAIn/src/mcp/brain-server.ts` exposes brain tools
- OpenClaw Telegram bot connected via the same MCP server
