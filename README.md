# ⛳ Par For Good — Full Stack Golf Charity Platform

> Subscription-based golf platform combining Stableford score tracking, monthly prize draws, and charitable giving.
> Built as a PRD assignment deliverable for Digital Heroes.

---

## 🏗️ Architecture

```
parforgood/
├── frontend/          # React + Vite (deploy to Vercel)
├── backend/           # Express + Node.js API (deploy to Vercel Serverless)
├── supabase/          # Database schema SQL
└── README.md
```

### Tech Stack
| Layer | Tech |
|---|---|
| Frontend | React 18, React Router, Recharts, Stripe.js |
| Backend | Express, Node.js, node-cron |
| Database | Supabase (PostgreSQL + Auth + Storage) |
| Payments | Stripe Subscriptions + Webhooks |
| Email | Nodemailer (SendGrid SMTP) |
| Deploy | Vercel (frontend + serverless API) |

---

## 🚀 Quick Start

### 1. Clone and install
```bash
git clone https://github.com/your-org/parforgood
cd parforgood
npm install:all
```

### 2. Set up Supabase
1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → paste and run `supabase/schema.sql`
3. This creates all tables, views, triggers, RLS policies, and seeds 5 charities

### 3. Set up Stripe
1. Create products in [Stripe Dashboard](https://dashboard.stripe.com)
   - Monthly: £9.99/month → copy Price ID
   - Yearly: £89.99/year → copy Price ID
2. Enable webhook endpoint: `https://your-api.vercel.app/api/webhooks/stripe`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`

### 4. Configure environment variables

**Frontend** (`frontend/.env`):
```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

**Backend** (`backend/.env`):
```env
PORT=4000
FRONTEND_URL=http://localhost:5173
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_MONTHLY_PRICE_ID=price_...
STRIPE_YEARLY_PRICE_ID=price_...
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=SG.your-key
```

### 5. Run locally
```bash
# From root — runs both frontend and backend
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:4000

---

## 🎯 Platform Features

### Member
- ✅ Register / Login via Supabase Auth
- ✅ Subscribe via Stripe (monthly or yearly)
- ✅ Enter/edit Stableford scores (1–45, rolling 5-score window)
- ✅ Select charity + set contribution % (10%+ minimum)
- ✅ Auto-entered into monthly draws
- ✅ View draw history and results
- ✅ Prize claim flow with proof upload
- ✅ Dashboard with scores, charity, winnings overview

### Admin
- ✅ Platform analytics dashboard (MRR, subs, donations, prizes)
- ✅ User management — view, search, edit, add scores
- ✅ Draw engine — create, simulate, publish
- ✅ Algorithmic draw mode (weighted by score frequency)
- ✅ Jackpot rollover logic (auto-carries 5-match pool)
- ✅ Charity directory management (add, edit, feature, archive)
- ✅ Winner verification — proof review, approve/reject, mark paid
- ✅ Revenue and charity impact reports with charts

### Automation (Cron)
- 1st of month: auto-create next draw with calculated pools
- 28th of month: email admin reminder to run draw
- Monthly: log charity donations for all active subscribers

---

## 📁 Key Files

| File | Purpose |
|---|---|
| `supabase/schema.sql` | Full DB schema, triggers, RLS, seed data |
| `backend/src/services/drawEngine.js` | Core draw algorithm (random + algorithmic) |
| `backend/src/services/stripe.js` | Stripe subscription management |
| `backend/src/routes/webhooks.js` | Stripe webhook handler (idempotent) |
| `backend/src/services/cron.js` | Scheduled jobs |
| `frontend/src/pages/admin/AdminDraws.jsx` | Admin draw UI (simulate + publish) |
| `frontend/src/pages/dashboard/ScoresPage.jsx` | Score entry with rolling 5-limit |

---

## 🌐 Deploying to Vercel

### Frontend
```bash
cd frontend
vercel --prod
```
Set env vars in Vercel dashboard.

### Backend (Serverless)
```bash
cd backend
vercel --prod
```
Update `FRONTEND_URL` to your deployed frontend URL.
Add all backend env vars in Vercel project settings.

### Supabase
- Use a **new project** (not personal)
- Run `supabase/schema.sql` in the SQL editor
- Enable email auth in Authentication settings

---

## 🔒 Security

- JWT authentication via Supabase (validated on every API call)
- Row Level Security on all sensitive tables
- Stripe webhook signature verification
- Rate limiting (200 req / 15 min per IP)
- Helmet.js security headers
- All secrets in environment variables — never in code

---

## 📋 PRD Checklist

| Requirement | Status |
|---|---|
| User signup & login | ✅ |
| Subscription flow (monthly + yearly) | ✅ |
| Score entry — 5-score rolling logic | ✅ |
| Draw system logic and simulation | ✅ |
| Charity selection and contribution | ✅ |
| Winner verification + payout tracking | ✅ |
| User Dashboard — all modules | ✅ |
| Admin Panel — full control | ✅ |
| Mobile-first responsive design | ✅ |
| Error handling + edge cases | ✅ |
| Stripe/Supabase integration | ✅ |
| Email notifications | ✅ |

---

