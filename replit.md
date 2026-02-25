# CyclePro

A mobile-first web application for professional cycling fans, providing real-time updates on UCI WorldTour races, race calendars, countdowns, broadcasting info, and news updates.

## Architecture

- **Frontend**: React Native / Expo SDK 54 (web via Metro bundler), NativeWind (Tailwind CSS), TanStack Query, Expo Router
- **Backend**: Node.js + Express + tRPC for type-safe API
- **Database**: PostgreSQL (Drizzle ORM with pg-core)
- **Auth**: Manus OAuth (custom integration)
- **Package Manager**: pnpm

## Project Structure

```
app/          - Expo Router screens and layouts
  (tabs)/     - Main navigation tabs (News, Calendar, Results, Settings)
  race/       - Race detail screen
  news/       - News detail screen
components/   - Reusable UI components
constants/    - App constants and OAuth config
data/         - Static data files (races, news, results) - fallback data
drizzle/      - DB schema, relations, migrations (PostgreSQL)
hooks/        - Custom React hooks
lib/          - Utilities, tRPC client, theme provider
server/       - Express backend
  _core/      - Framework code (tRPC, auth, OAuth, env)
  routers.ts  - tRPC API routes (includes news.list, news.sources)
  db.ts       - Database query helpers
  news-scraper.ts - RSS news aggregator from cycling sites
services/     - Business logic (news, notifications)
shared/       - Shared types and constants
```

## Ports

- **Frontend (Expo Metro Web)**: port 5000 (0.0.0.0)
- **Backend (Express API)**: port 3000 (0.0.0.0)

## News System

Automatic news aggregation via RSS feeds from professional cycling sources:
- **CyclingNews** (EN) - cyclingnews.com/rss
- **VeloNews** (EN) - velonews.com/feed/
- **Escape Collective** (EN) - escapecollective.com/rss/
- **Velo-Club.net** (FR) - velo-club.net/feed/

Features:
- Server-side RSS fetching with 30-minute cache
- Automatic category detection (résultat, transfert, blessure, annonce, parcours)
- Known rider detection from article content
- REST API at `/api/news` and `/api/news/sources`
- tRPC routes at `news.list` and `news.sources`
- Client-side AsyncStorage cache with 30-minute TTL
- Fallback to static data in `data/news.ts` if API unavailable

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string (auto-provisioned by Replit)
- `OAUTH_SERVER_URL` - Manus OAuth server URL
- `JWT_SECRET` - Cookie signing secret
- `EXPO_PUBLIC_APP_ID` - App ID for OAuth
- `EXPO_PUBLIC_OAUTH_PORTAL_URL` - OAuth portal URL
- `EXPO_PUBLIC_OWNER_OPEN_ID` - Owner OpenID
- `EXPO_PUBLIC_OWNER_NAME` - Owner name
- `EXPO_PUBLIC_API_BASE_URL` - (optional) Override API base URL

## Development

```bash
npm run dev          # Start both frontend and backend concurrently
npm run dev:server   # Backend only (tsx watch)
npm run dev:metro    # Frontend only (Expo web on port 5000)
```

## Database

Uses PostgreSQL via Drizzle ORM. Originally MySQL, converted to PostgreSQL for Replit.

Tables:
- `users` - User accounts with OAuth info

## Key Notes

- Originally built with MySQL; converted to PostgreSQL for Replit compatibility
- The `getApiBaseUrl()` in `constants/oauth.ts` handles Replit's proxy URL patterns
- Expo Metro runs with `--host lan` to allow proxy access in Replit's iframe preview
- News scraper runs server-side to avoid CORS issues with RSS feeds
