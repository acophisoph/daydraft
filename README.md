# DayDraft

A minimal daily time-blocking planner. Drag tasks from your backlog into today's schedule and plan your day in under 2 minutes.

## Setup

### 1. Clone and install

```bash
git clone https://github.com/acophisoph/daydraft
cd daydraft
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in:

```
VITE_SUPABASE_URL=            # From Supabase Dashboard → Settings → API
VITE_SUPABASE_ANON_KEY=       # From Supabase Dashboard → Settings → API
VITE_STRIPE_PUBLISHABLE_KEY=  # From Stripe Dashboard → API keys
VITE_APP_URL=                 # Your app URL (http://localhost:5173 for local dev)
```

### 3. Supabase setup

1. Create a new Supabase project at https://supabase.com
2. Go to SQL Editor and run `supabase/schema.sql`
3. Enable Email auth in Authentication → Providers

### 4. Stripe setup (optional — required for Pro tier)

1. Create a product "DayDraft Pro" with a $6/month price in Stripe Dashboard
2. Note the Price ID (starts with `price_`)
3. Deploy the Edge Functions:

```bash
supabase functions deploy create-checkout-session
supabase functions deploy stripe-webhook
```

4. Set Edge Function secrets:

```bash
supabase secrets set STRIPE_SECRET_KEY=sk_live_...
supabase secrets set STRIPE_PRO_PRICE_ID=price_...
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
```

5. Add the webhook endpoint in Stripe Dashboard pointing to:
   `https://your-project.supabase.co/functions/v1/stripe-webhook`
   Events: `checkout.session.completed`, `customer.subscription.deleted`

### 5. Run locally

```bash
npm run dev
```

## Vercel Deployment

1. Push this repo to GitHub
2. Connect to Vercel at https://vercel.com/new
3. Add environment variables in Vercel project settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_STRIPE_PUBLISHABLE_KEY`
   - `VITE_APP_URL` (your Vercel deployment URL, no trailing slash)

The included `vercel.json` handles SPA routing.

## Features

- **Daily Planning Board** — Two-panel drag-and-drop: backlog left, today's schedule right
- **Quick Capture** — `Ctrl+K` / `Cmd+K` to instantly add tasks from anywhere
- **End-of-Day Review** — Finish Day flow with completion summary and tomorrow's note

## Tech Stack

- React 18 + Vite + TypeScript
- Tailwind CSS v4
- @dnd-kit for drag-and-drop
- Supabase (auth + database, schema `daydraft_20260427`)
- Stripe (Pro tier payments)
- Vercel (deployment)
