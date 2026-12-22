# Kumar Layout (Thalaghattapura) Association – Digital Grievance Management System

**Academic Course:** Community-Based Project / Societal Project  
**Course Code:** 25BCP308

A full-stack, responsive civic-tech web application built with **React + Vite + Tailwind CSS + Supabase (Auth, PostgreSQL, Storage, RLS, Realtime)** for reporting, tracking, assigning, monitoring, and resolving residential association grievances.

---

## Key Features

- **Public Portal** (`/`, `/about`, `/track`, `/notices`): Civic welcome page, supported complaint categories, process overview, community notices, and **privacy-safe public tracking** via `KLG-2026-XXXX` IDs (no resident PII or private photos exposed).
- **Real Supabase Authentication** (`/login`, `/register`, `/forgot-password`, `/reset-password`): Public registration strictly creates a **Resident** account (enforced by PostgreSQL trigger). Role-based redirects load from the protected `profiles` table.
- **Resident Dashboard** (`/resident/*`): Overview KPIs, multi-photo grievance submission, searchable/filterable complaint history, detailed complaint timeline with signed image URLs, reopen resolved complaints, 1–5 star feedback, notifications, notices, profile, and help desk.
- **Staff Dashboard** (`/staff/*`): Restricted strictly to assigned complaints. Staff can acknowledge, update permitted statuses, add remarks, and upload resolution evidence photographs.
- **Admin Dashboard** (`/admin/*`): 7 live KPI cards, 5 Recharts visualizations computed from real DB rows, full grievance management with pagination/sorting/filtering, staff assignment, resident verification/suspension, secure staff account creation (Edge Function), category & configurable SLA management, CSV report exports, community notices CRUD + broadcast notifications, and association settings.
- **Security & Privacy**: Row Level Security (RLS) enabled on all 10 tables, private `grievance-attachments` storage bucket with signed URLs, immutable `role` / `verification_status` trigger guards for non-admins, and zero service-role keys in frontend code.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 3, React Router DOM 6, Lucide React, Recharts, Context API
- **Backend:** Supabase Auth, PostgreSQL, Supabase Storage, Row Level Security (RLS), Supabase Realtime, Edge Functions (Deno)

---

## Quick Start (Local Setup)

### 1. Install Dependencies

```bash
npm install
```

### 2. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. In **Project Settings → API**, copy:
   - **Project URL**
   - **anon / publishable key** (NEVER copy the `service_role` key into your frontend!)

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update `.env`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```

### 4. Run SQL Migrations & Seed Data

In the **Supabase Dashboard → SQL Editor**, run these scripts **in exact order**:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls_and_storage.sql`
3. `supabase/migrations/003_realtime_and_rpcs.sql`
4. `supabase/seed.sql`

This creates all 10 tables, indexes, triggers (`KLG-YYYY-XXXX` generator, SLA target calculator, `handle_new_user`), strict RLS policies, private `grievance-attachments` storage bucket policies, RPC functions, Realtime publications, 9 categories, SLA defaults, and sample civic notices.

### 5. Configure Auth Redirect URLs

In **Supabase Dashboard → Authentication → URL Configuration**:
- Set **Site URL** to `http://localhost:5173` (or your production domain).
- Add Redirect URLs:
  - `http://localhost:5173/login`
  - `http://localhost:5173/reset-password`

### 6. Run the Development Server

```bash
npm run dev
```

Visit `http://localhost:5173`.

---

## Creating the First Admin Account Securely

Public registration **always** creates a `resident` account. To promote your first Administrator securely:

1. Register normally through `/register` (e.g., `admin@your-domain.com`) and confirm the email (or confirm it manually in **Authentication → Users**).
2. Open **Supabase Dashboard → SQL Editor** and run:

```sql
UPDATE public.profiles
SET role = 'admin',
    verification_status = 'verified',
    is_active = TRUE
WHERE email = 'admin@your-domain.com';
```

3. Sign in at `/login`. You will automatically be redirected to `/admin/dashboard`.

---

## Deploying the Secure Staff Creation Edge Function (Optional)

The **Manage Staff → Create Staff Account** button invokes the server-side Edge Function `supabase/functions/create-staff-user/index.ts`. It verifies the caller is an active Admin before using `SUPABASE_SERVICE_ROLE_KEY` exclusively on the server.

To deploy with the Supabase CLI:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy create-staff-user
```

(Alternatively, you can create a staff user manually via **Authentication → Users** and promote their `profiles.role` to `'staff'` in the SQL Editor.)

---

## Project Structure

```text
kumar-layout-grievance-portal/
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
├── .env.example
├── README.md
├── TEST_CASES.md
├── DEMO_GUIDE.md
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_rls_and_storage.sql
│   │   └── 003_realtime_and_rpcs.sql
│   ├── functions/
│   │   └── create-staff-user/
│   │       └── index.ts
│   └── seed.sql
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── context/
    │   ├── AuthContext.jsx
    │   └── ToastContext.jsx
    ├── services/
    │   ├── supabase.js
    │   ├── grievanceService.js
    │   ├── notificationService.js
    │   └── adminService.js
    ├── routes/
    │   ├── AppRoutes.jsx
    │   └── ProtectedRoute.jsx
    ├── utils/
    │   ├── constants.js
    │   └── formatters.js
    ├── components/
    │   ├── common/
    │   ├── layout/
    │   ├── dashboard/
    │   └── complaints/
    └── pages/
        ├── public/
        ├── auth/
        ├── resident/
        ├── staff/
        └── admin/
```
