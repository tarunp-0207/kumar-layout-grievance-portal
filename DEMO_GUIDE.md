# Demonstration Guide – Kumar Layout Association Grievance Management System

**Course:** Community-Based Project / Societal Project (`25BCP308`)

Follow this step-by-step walkthrough during academic project review or stakeholder demonstration.

## 1. Public Website Tour (No Login Required)
1. **Home (`/`)**: Highlight the civic-tech navy/blue/green theme, quick action buttons, 9 supported grievance categories, 4-step workflow, and live published community notices.
2. **About Us (`/about`)**: Present project objectives, community benefits, and how residents participate.
3. **Track Complaint (`/track`)**: Enter a real `KLG-2026-XXXX` ID submitted during setup. Emphasize that resident name, email, phone, house number, and private photographs are **never** exposed publicly.
4. **Community Notices (`/notices`)**: Filter announcements by type (Water Supply, Maintenance, Announcement, etc.).

## 2. Resident Workflow
1. **Register (`/register`)**: Show that public registration has no role dropdown and always creates a `Resident` account with `Pending` verification status.
2. **Login (`/login`)**: Sign in with a resident account (using show/hide password toggle) and demonstrate automatic redirection to `/resident/dashboard`.
3. **Resident Overview (`/resident/dashboard`)**: Walk through the 4 live KPI cards, recent complaint activity, and latest notices.
4. **Submit Grievance (`/resident/submit`)**: Submit a sample issue (e.g., *Streetlight and Electricity*), attach a photograph, and show the generated `KLG-2026-XXXX` confirmation card.
5. **My Grievances (`/resident/complaints`)**: Filter across all 8 statuses and search by ID or keyword.
6. **Complaint Details (`/resident/complaints/:id`)**: Show the private signed photograph preview, SLA badge, and full timeline.

## 3. Admin Workflow
1. Sign in as the promoted Admin account → automatically redirected to `/admin/dashboard`.
2. **Overview (`/admin/dashboard`)**: Walk through the 7 KPI cards and 5 Recharts visualizations (Monthly Trend, By Category, Status Distribution, Priority Distribution, Resolution Performance).
3. **Manage Residents (`/admin/residents`)**: Verify the newly registered resident.
4. **Assign Complaints (`/admin/assign`)**: Assign the newly submitted grievance to a staff member with a target date and remarks.
5. **Community Notices (`/admin/notices`)**: Publish an announcement and trigger **Broadcast** to notify active users in real time.
6. **Categories & Priorities (`/admin/categories`)** & **Settings (`/admin/settings`)**: Demonstrate configurable SLA target hours and association contact details.
7. **Analytics & Reports (`/admin/analytics`)**: Export a live CSV report.

## 4. Staff Workflow
1. Sign in as the assigned Staff member → redirected to `/staff/dashboard`.
2. **Assigned Complaints (`/staff/assigned`)**: Show that the staff member sees **only** their assigned complaints.
3. Open the complaint → update status to `In Progress`, add progress remarks, then mark `Resolved` with a resolution summary and photo evidence.

## 5. Closing the Loop (Resident Verification)
1. Return to the Resident session → notice the live **Notification** badge update.
2. Open the resolved complaint: show the resolution notes and staff photo.
3. Either demonstrate **Reopen Complaint** (with explanation) or submit a **1–5 star feedback rating**.
