# 🏃 JOYFIT — Next.js + PostgreSQL + Prisma

> AI хоолны төлөвлөгөө, cashback reward, Dr. Greger Daily Dozen

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) |
| Database | PostgreSQL (Docker) |
| ORM | Prisma |
| Auth | NextAuth.js (PIN + Phone) |
| Styling | Tailwind CSS + CSS Variables |
| Language | TypeScript |

---

## Эхлүүлэх (Quick Start)

### 1. Prerequisites суулгах
```bash
# Node.js 18+, Docker, pnpm/npm
docker --version
node --version
```

### 2. Dependencies суулгах
```bash
npm install
```

### 3. `.env` файл тохируулах
```bash
cp .env.example .env
# .env файлд DATABASE_URL, NEXTAUTH_SECRET тохируулна
```

### 4. PostgreSQL Docker дээр эхлүүлэх
```bash
docker-compose up -d
```

### 5. Database schema үүсгэх
```bash
npm run db:push
# эсвэл migration ашиглах:
npm run db:migrate
```

### 6. Seed data оруулах (test user үүсгэх)
```bash
npm run db:seed
```

### 7. Dev server эхлүүлэх
```bash
npm run dev
# → http://localhost:3000
```

---

## Test Credentials

```
Phone: +976-9911-2233
PIN:   111111
```

---

## Project Structure

```
joyfit/
├── app/
│   ├── (auth)/          # Login, Register (unauthenticated)
│   │   ├── login/
│   │   └── register/
│   ├── (app)/           # Protected routes
│   │   ├── page.tsx         → Нүүр (Home)
│   │   ├── plan/            → AI Хоолны төлөвлөгөө
│   │   ├── journal/         → Өдрийн тэмдэглэл
│   │   ├── progress/        → Ахиц дэвшил
│   │   ├── wallet/          → Wallet & Badge
│   │   └── settings/        → Тохиргоо
│   └── api/
│       ├── auth/[...nextauth]/   → NextAuth
│       ├── auth/register/        → Бүртгэл
│       ├── meals/                → Хоолны CRUD
│       ├── water/                → Ус уулт
│       ├── weight/               → Жин бүртгэл
│       ├── journal/              → Daily Dozen
│       ├── wallet/               → Cashback, Татах
│       ├── user/me/              → Профайл
│       └── meal-plan/            → AI Хоол үүсгэх
├── components/
│   ├── layout/
│   │   └── AppShell.tsx     → Sidebar + Bottom Nav
│   └── screens/
│       ├── HomeScreen.tsx
│       ├── PlanScreen.tsx
│       ├── JournalScreen.tsx
│       ├── ProgressScreen.tsx
│       ├── WalletScreen.tsx
│       └── SettingsScreen.tsx
├── lib/
│   ├── prisma.ts        → Prisma client singleton
│   └── auth.ts          → NextAuth config
├── prisma/
│   ├── schema.prisma    → Database models
│   └── seed.ts          → Test data
├── docker-compose.yml   → PostgreSQL + Adminer
└── .env.example
```

---

## Database Models (Prisma Schema)

- **User** — phone, PIN (bcrypt), profile, goal
- **Session** — JWT sessions
- **Wallet** — balance (₮)
- **WalletTransaction** — cashback, withdrawal
- **WeightLog** — photo, admin approval
- **Meal** — daily meals + completion
- **MealPlan** — 7/14 day plans
- **WaterLog** — daily cup tracking
- **JournalEntry** — Daily Dozen + mood + notes
- **Badge** — achievement definitions
- **UserBadge** — earned badges
- **Payment** — subscription proof upload

---

## API Security

- ✅ All `/api/*` routes require session via `requireAuth()`
- ✅ Users can only access their own data (`userId` check)
- ✅ PIN stored as bcrypt hash (cost factor: 12)
- ✅ Input validation via Zod
- ✅ Admin-only routes for approvals (extendable)
- ⚠️ Add rate limiting for production (e.g. `@upstash/ratelimit`)

---

## Production Deploy

```bash
# Build
npm run build

# Set production env vars
DATABASE_URL=postgresql://user:pass@prod-server:5432/joyfit
NEXTAUTH_SECRET=$(openssl rand -base64 32)
NEXTAUTH_URL=https://your-domain.com

# Start
npm start
```

### VPS / Docker дээр deploy хийх
```bash
# Dockerfile нэмэх (өөрөө үүсгэх)
# nginx reverse proxy тохируулах
# SSL certificate (Let's Encrypt)
# PostgreSQL managed service эсвэл VPS дээр
```

---

## Өргөтгөх боломжтой features

- [ ] **Admin dashboard** — weight log approval, user management
- [ ] **Push notifications** — meal reminders
- [ ] **Payment integration** — QPay, SocialPay subscription
- [ ] **Real AI meal planning** — Claude/OpenAI API integration
- [ ] **Leaderboard** — community challenge
- [ ] **S3 file upload** — production photo storage
- [ ] **PWA** — mobile app experience
