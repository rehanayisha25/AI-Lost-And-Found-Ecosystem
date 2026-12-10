# THE LOST & FOUND DETECTIVE 🇮🇳
### "Lost Something? Let AI Find It."

India's AI-Powered Intelligent Lost & Found Ecosystem built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, **Leaflet / OpenStreetMap**, and a **7-Agent AI Orchestration Pipeline**.

---

## Key Features
- **7 Specialised AI Agents**: Image Analysis, Description Understanding, Matching, Location & Time, Verification, Notification, and Recovery Coordination.
- **Interactive India Map**: Colour-coded markers (Red = Lost, Green = Found, Purple = Potential AI Match, Blue = Recovered) supporting 16+ Indian cities and 6-digit PIN codes.
- **Zero Auto-Claim Security**: AI match confidence never grants ownership automatically. Private verification questions about withheld details are required.
- **India Localization**: English, Hindi (`हिन्दी`), and Telugu (`తెలుగు`), INR (`₹`), IST (`Asia/Kolkata`), `DD/MM/YYYY` dates, and safe Metro/RPF public meetup hubs.
- **Role-Based Dashboards**: Regular User Dashboard, Admin Console, User Management, Report Management, AI Agent Monitoring, and Hackathon 7-Parameter Evaluation Report.

---

## Local Setup & Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Generate Prisma client, push database schema, and seed Indian demo data**:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
   > **PostgreSQL Production Note**: Local dev defaults to SQLite (`file:./dev.db`) for instant zero-config execution. For PostgreSQL in production, copy `prisma/schema.postgresql.prisma` to `prisma/schema.prisma`, set `DATABASE_URL` in `.env`, and run `npx prisma migrate deploy`.
3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

---

## Demo Credentials (Local Development)
- **Owner (User)**: `rahul.reddy@demo.in` / `Demo@1234` (Hyderabad)
- **Finder (User)**: `priya.sharma@demo.in` / `Demo@1234` (Hyderabad)
- **Administrator**: `admin@lostfound.in` / `Admin@1234`

---

## Google Services Integration & Fallbacks
Configure optional keys in `.env` (see `.env.example`). When unset, the app uses clearly labelled deterministic fallbacks:
- `GEMINI_API_KEY` → Gemini 2.0 Flash Vision/NLP (fallback: deterministic NLP & visual metadata extractor)
- `GOOGLE_MAPS_API_KEY` → Google Geocoding API (fallback: Leaflet + OpenStreetMap + Indian city gazetteer)
- `FIREBASE_*` → Firebase Cloud Messaging (fallback: PostgreSQL/SQLite in-app notification centre)
- `GCS_BUCKET_NAME` → Google Cloud Storage (fallback: validated `/public/uploads`)

---

## Running Tests & Production Build
```bash
npm test
npm run build
```

## API Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET|PATCH /api/auth/me`
- `GET|POST /api/items/lost`, `GET|POST /api/items/found`, `GET /api/items/map`
- `POST /api/upload`, `GET /api/health`
- `GET /api/matches`, `GET /api/matches/[id]`
- `POST /api/verification/[matchId]`
- `GET|PATCH /api/notifications`, `GET|PATCH /api/recovery`, `GET|PATCH /api/admin`
