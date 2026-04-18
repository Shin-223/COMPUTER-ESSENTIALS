# Computer Essentials (Frontend + MySQL-ready Backend)

This project works in two modes:

1. **Mock mode (default)**: UI runs without backend/database.
2. **API + MySQL mode**: frontend calls backend API, backend reads/writes MySQL.

## Quick start (UI only, no DB)

```bash
npm install
npm run dev
```

Frontend `.env`:

```env
VITE_USE_MOCK=1
VITE_API_BASE_URL=
```

## Backend setup (MySQL)

### 1) Install backend deps

```bash
npm --prefix server install
```

### 2) Create backend env

Copy `server/.env.example` to `server/.env`.

### 3) Create DB + tables + seed data

Run these SQL files in order:

1. `server/sql/schema.sql` (all tables)
2. `server/sql/seed.sql` (starter data)

Tables created:
- `profiles`
- `categories`
- `products`
- `orders`
- `order_items`

Example using MySQL CLI:

```bash
mysql -u root -p
```

Then:

```sql
create database if not exists computer_essentials;
use computer_essentials;
source server/sql/schema.sql;
source server/sql/seed.sql;
```

### 4) Start backend

```bash
npm run server:dev
```

### 5) Connect frontend to backend

Frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:4000
VITE_USE_MOCK=0
```

Restart frontend dev server.

## Verify DB mode is used

Open:
- `http://localhost:4000/api/health`

Expected in DB mode:

```json
{ "ok": true, "mode": "mysql" }
```

## Notes

- Google OAuth endpoint is scaffolded (`/auth/google`) and ready for the next step.
- Role model already used by system: `user` and `admin`.
- Seed includes demo accounts:
  - `demo-user` (user)
  - `demo-admin` (admin)
# COMPUTER-ESSENTIALS
