# MotoLog — Motorcycle Expense & Mileage Tracker PWA

## 📋 What's Built (Phase 1)

### ✅ Authentication
- Email + password sign-up and login via Supabase Auth
- Google OAuth sign-in
- Session persistence and auto-refresh
- Protected routes — redirect to login if unauthenticated

### ✅ Vehicle Setup
- One-time motorcycle registration form
- Fields: name, make, model, registration number, purchase date, purchase price
- Shown automatically on first login (before dashboard)

### ✅ Dashboard
- **Vehicle header** with name, make/model, registration number, current odometer
- **4 summary cards**: Total Distance, Rolling Average Mileage (km/L), Total Cost of Ownership, Cost per KM
- **Next Service Due** status card with OK 🟢 / Due Soon 🟡 / Overdue 🔴 badge
- **Quick stats bar** showing counts of fill-ups, services, expenses
- **Mileage Trend chart** — line chart showing km/L per fill-up with average reference line
- **Monthly Spend chart** — stacked bar chart breaking down fuel/service/expense per month

### ✅ Fuel Log
- Scrollable list of all fuel entries (newest first)
- Each card shows: date, odometer, liters filled, cost, mileage (when calculable), station
- Add new entry via floating action button (FAB)
- Edit existing entries
- Delete with confirmation dialog
- Bottom-sheet modal form with validation

### ✅ Service Log
- List of service/maintenance entries with type badges (Routine / Repair / Monsoon Prep / Other)
- Chip-based display of items serviced
- Next-due indicators (odometer and/or date)
- Add / edit / delete with bottom-sheet form
- Multi-tag selector for common service items + custom item input

### ✅ Expenses
- List of general expenses with category badges and emoji icons
- Categories: Insurance, Accessory, Fine/Challan, Cleaning, Other
- Running total displayed in header
- Add / edit / delete with bottom-sheet form

### ✅ Calculations
- **Mileage per fill-up**: Computed only between consecutive full-tank entries
- **Rolling average mileage**: Mean of all mileage-per-fill-up values
- **Total distance**: Latest odometer - earliest odometer
- **Total cost of ownership**: Purchase price + all fuel + service + expense costs
- **Cost per KM**: Total cost / total distance
- **Next service due status**: Checks latest service's next_due_odometer and next_due_date
  - Overdue: Past odometer or date
  - Due Soon: Within 500 km or 30 days
  - OK: Otherwise

### ✅ PWA
- Web app manifest with name, icons, theme color
- Service worker with auto-update (workbox)
- Google Fonts caching
- Installable on mobile and desktop

### ✅ Design System — "Midnight Racer"
- Sporty dark theme with midnight blue backgrounds
- Orange-to-red gradient accents
- Glassmorphic cards with backdrop blur
- Outfit font (Google Fonts)
- Bottom-sheet modals with slide-up animation
- Staggered fade-in animations
- Custom toggle switches, chip selectors
- Mobile-first responsive layout with safe-area support

---

## ❌ What's NOT Built (Phase 2 — Future)

| Feature | Reason |
|---|---|
| Photo uploads | Deferred to Phase 2 |
| Push notifications / reminders | Deferred to Phase 2 |
| Multi-vehicle switching | Deferred to Phase 2 |
| CSV / PDF export | Deferred to Phase 2 |
| AI-powered insights | Deferred to Phase 2 |

---

## 🗄️ Database Schema

Uses the exact schema provided — 4 tables with RLS policies:
- `vehicles` — user's motorcycle details
- `fuel_logs` — fill-up records
- `service_logs` — maintenance records with items_serviced array
- `expenses` — general expenses with categories

All tables have Row Level Security enabled, ensuring users can only access their own data.

---

## 🚀 Getting Started

1. Copy `.env.example` → `.env` and fill in your Supabase project URL and anon key
2. Run the SQL schema in your Supabase SQL Editor to create tables + RLS policies
3. Enable Google OAuth in Supabase Dashboard → Authentication → Providers → Google
4. Run `npm run dev` to start the development server
5. Build with `npm run build` for production
