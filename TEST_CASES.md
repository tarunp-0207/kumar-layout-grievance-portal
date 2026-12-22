# Test Cases – Kumar Layout Association Grievance Management System (25BCP308)

Use these manual and API test cases to verify functionality, role-based access control, privacy, and Supabase RLS enforcement across **Resident**, **Staff**, and **Admin** roles.

## 1. Public & Authentication Tests

| ID | Scenario | Steps | Expected Result |
| --- | --- | --- | --- |
| PUB-01 | Home page load | Open `/` on desktop and mobile | Hero, 9 categories, 4 process steps, and published notices load cleanly; navbar collapses into mobile drawer. |
| PUB-02 | Privacy-safe public tracking | Open `/track`, enter valid `KLG-2026-0001` | Displays ID, category, status, dates, public timeline, and resolution summary. **Zero** resident email, phone, house number, or private photos appear. |
| PUB-03 | Invalid tracking ID | Open `/track`, enter `KLG-9999-9999` | Displays clean "No complaint found with that ID" state without errors. |
| AUTH-01 | Public registration forces Resident role | Register via `/register` (even if attempting to inject `role: 'admin'` via API metadata) | `profiles.role` is strictly `resident` and `verification_status` is `pending`. |
| AUTH-02 | Password mismatch & short password | Submit `/register` with mismatched or `< 8` char passwords | Inline validation prevents submission and shows clear error alert. |
| AUTH-03 | Role-based login redirect | Sign in as Resident, Staff, and Admin | Resident → `/resident/dashboard`, Staff → `/staff/dashboard`, Admin → `/admin/dashboard`. |
| AUTH-04 | Forgot password | Submit registered email on `/forgot-password` | Supabase sends recovery email linking to `/reset-password`. |
| AUTH-05 | Suspended account blocked | Admin suspends Resident; Resident tries to sign in | Sign-in is denied and session is immediately signed out with clear message. |

## 2. Resident Role Tests

| ID | Scenario | Steps | Expected Result |
| --- | --- | --- | --- |
| RES-01 | Submit grievance with photos | Open `/resident/submit`, fill fields, attach 2 JPEG/PNG files `< 5 MB`, submit | Unique `KLG-2026-XXXX` ID generated; status set to `Submitted`; images uploaded to private `grievance-attachments` bucket; initial timeline row and notification created. |
| RES-02 | Upload validation | Attempt uploading PDF or `> 5 MB` image | Blocked client-side and server-side (bucket policy) with clear message. |
| RES-03 | Resident isolation (RLS) | Query another resident's grievance ID via URL or Supabase API | Returns zero rows / unauthorized error. |
| RES-04 | Reopen resolved complaint | Open a `Resolved` grievance → click **Reopen Complaint** → enter `< 10` chars, then `> 10` chars | Short reason rejected; valid reason updates status to `Reopened`, increments `reopen_count`, logs audit update, notifies Admins and assigned Staff. |
| RES-05 | Feedback submission | Open a `Resolved` complaint → submit 5-star rating + comment | Stored in `feedback` table; displayed cleanly; duplicate submission prevented by UNIQUE constraint. |
| RES-06 | Profile immutability (RLS) | Attempt updating `role` or `verification_status` via Supabase client API | `guard_profile_updates` trigger preserves original `role` and `verification_status`. |

## 3. Staff Role Tests

| ID | Scenario | Steps | Expected Result |
| --- | --- | --- | --- |
| STF-01 | Assigned scope only (RLS) | Open `/staff/assigned` | Shows **only** complaints where `assigned_staff_id = auth.uid()`. |
| STF-02 | Update progress + evidence | Open assigned complaint → set `In Progress` / `Resolved` + remarks + upload photo | Updates status, logs `grievance_updates` row, uploads resolution image, notifies Resident. |
| STF-03 | Cannot reassign or change priority | Attempt updating `assigned_staff_id` or `priority` via API | `guard_grievance_updates` trigger reverts protected columns. |
| STF-04 | Cannot access Admin routes | Navigate to `/admin/dashboard` or `/admin/staff` as Staff | Redirected to `/staff/dashboard`; direct API calls to admin-only tables denied by RLS. |

## 4. Admin Role Tests

| ID | Scenario | Steps | Expected Result |
| --- | --- | --- | --- |
| ADM-01 | Live KPI cards & charts | Open `/admin/dashboard` | All 7 KPI counts and all 5 Recharts visualizations accurately match live PostgreSQL rows. |
| ADM-02 | Assign complaint to staff | Open `/admin/assign`, select complaint + active staff + target date | Creates `grievance_assignments` row, sets status `Assigned`, logs update, notifies Staff and Resident. |
| ADM-03 | Verify / suspend resident | Open `/admin/residents`, click Verify / Suspend | Updates `verification_status` and `is_active` immediately. |
| ADM-04 | Secure staff creation | Open `/admin/staff` → Create Staff Account (with Edge Function deployed) | Caller verified as Admin server-side; user created and elevated to `staff` without exposing Service Role key in frontend. |
| ADM-05 | Categories & SLA config | Open `/admin/categories`, edit `Urgent` SLA hours | Persists in `system_settings`; applied to newly submitted grievances. |
| ADM-06 | Notice CRUD & broadcast | Open `/admin/notices`, create/publish/broadcast notice | Published notice appears on `/notices` and `/`; broadcast inserts notification rows for active users. |
| ADM-07 | CSV Export | Open `/admin/analytics`, click Export CSV | Downloads valid CSV files for all grievances, category summary, and staff workload. |
