# AIHER StudentConnect — First Functional Draft

A fast, static-first student service portal prototype for **Adani Institute of Higher Education and Research**, built with **React, TypeScript, Vite, and Tailwind CSS**.

## Stack

- **React 19 + TypeScript** — component-driven UI with strict typing
- **Vite 6** — instant local dev server and tiny static production bundle (`dist/`)
- **Tailwind CSS v4** — clean purple, grey, and white visual system inspired by the supplied university logo and crisp editorial grid/pill styling
- **lucide-react** — lightweight iconography
- **Browser `localStorage`** — local mock persistence (no backend server required)

## How to Run

```bash
npm install
npm run dev
```

To build a static production bundle:

```bash
npm run build
npm run preview
```

The built files in `dist/` can be deployed directly to Vercel, Netlify, GitHub Pages, or AWS S3.

## What Is Interactive

- **Full responsive navigation** across all 12 sidebar sections (desktop sidebar + mobile slide-over drawer).
- **Student Dashboard** with demo profile summary, live Pending / Approved / Rejected / Draft counters, 8 quick actions, recent activity, and notifications.
- **Letter & Application Centre** with 6 configurable categories, template picker, prefilled student profile, editable AI draft generator (never auto-submits), supporting filename attachment, live formal letter preview, **Save as Draft**, and **Review & Submit** (generates a tracking ID and adds it to **My Applications**).
- **My Applications** with search, category and status filters, all 7 statuses (`Draft`, `Submitted`, `Under Review`, `Awaiting Clarification`, `Approved`, `Rejected`, `Completed`), detail slide-over with status history and remarks, draft editing/deletion, and clarification replies.
- **Supporting modules**: Publication Management (add entries), Document Requests, Leave & Permission, Grievance & Query Centre (submit queries), Academic Performance (sample chart + interactive score estimator), AI Student Helpdesk (local mock Q&A with jump-to-draft links), Notifications (mark read), My Profile (edits prefill future letters), and Settings (draft tone, compact table, reset demo data).

## Dummy Data & Pending Confirmation

Everything in this first draft is **local demo data** stored in your browser:

- Student profile (`DEMO-AIHER-2024-0412`), departments, semesters, mentors, and grades are fictional placeholders.
- Application categories, recipients/authorities, approval workflows, timelines, and status remarks are **examples pending official university confirmation**.
- File attachments store only the selected filename locally (no server upload).
- The AI Student Helpdesk and draft generator run locally using template text — no external AI service or university system is connected.
- No submissions are sent automatically.

To restore the original sample data at any time, open **Settings → Reset Demo Data**.
