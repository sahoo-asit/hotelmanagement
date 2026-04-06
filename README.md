# Hotel Management System

Mobile-first hotel management web application optimized for Android users in small Indian cities.

## Tech Stack

- **Frontend**: Vite + React + Tailwind CSS (PWA)
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Supabase compatible)
- **ORM**: Prisma
- **Auth**: JWT + RBAC

## Project Structure

```
hotelmanagement/
├── frontend/          # Vite + React (static export for GitHub Pages)
│   ├── src/
│   │   ├── components/   # UI & layout components
│   │   ├── context/      # Auth context
│   │   ├── lib/          # API client
│   │   ├── pages/        # All page components
│   │   └── pages/public/ # Public website pages
│   └── public/
├── backend/           # Express API server
│   ├── src/
│   │   ├── routes/       # All API route handlers
│   │   ├── middleware/   # Auth & RBAC middleware
│   │   └── lib/          # Prisma client
│   └── prisma/
│       ├── schema.prisma # Database schema
│       └── seed.js       # Seed data
└── .env.example
```

## Quick Start

### 1. Install Dependencies

```bash
cd frontend && npm install
cd ../backend && npm install
```

### 2. Setup Database

Create a PostgreSQL database (or use [Supabase](https://supabase.com) free tier).

```bash
# In /backend, copy and edit .env
cp .env.example .env
# Edit .env with your DATABASE_URL

# Generate Prisma client & push schema
npx prisma generate
npx prisma db push

# Seed with sample data
npm run db:seed
```

### 3. Start Development

```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

Frontend: http://localhost:5173
Backend API: http://localhost:3001

### Login Credentials (after seeding)

| Role    | Phone       | Password    |
|---------|-------------|-------------|
| Admin   | 9000000001  | admin123    |
| Owner   | 9000000002  | owner123    |
| Manager | 9000000003  | manager123  |

## Deployment

### Frontend → GitHub Pages

```bash
cd frontend
npm run build
# Deploy the 'dist' folder to GitHub Pages
# Use gh-pages package or GitHub Actions
```

**Important**: Set `VITE_API_URL` to your deployed backend URL before building.

### Backend → Any VPS / Cloud

```bash
cd backend
npm install --production
npx prisma generate
npm start
```

Set environment variables on your hosting provider.

### Future: GoDaddy / VPS

1. Upload `frontend/dist` to public_html
2. Run backend on a VPS with PM2: `pm2 start src/index.js`
3. Point API subdomain to backend

## Features

- **Mobile-first UI** with large buttons, minimal typing
- **PWA** - installable on Android
- **Guided booking flow** (step-by-step)
- **UPI QR payment** generation
- **WhatsApp invoice** sending
- **Role-based access** (Admin, Owner, Manager)
- **Feature flags** (admin-controlled)
- **Camera integration** for guest photos & ID proof
- **Analytics dashboard** with charts
- **Expense tracking**

## Environment Variables

See `.env.example` and `frontend/.env.example` for all required variables.
