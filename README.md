# AIHER StudentConnect

A modern, responsive university student & admin service portal prototype for **Adani Institute of Higher Education and Research (AIHER)**, built with **React 19, TypeScript, Vite, and Tailwind CSS v4**.

---

## Key Features

### Branding & Visual Experience
- **Adani AIHER Identity**: Official logo integration across the portal, login screen, formal letterheads, and favicon, paired with a spinning circular emblem page loader and a subtle centered watermark.
- **Interactive Grid Backdrop**: Smooth mouse-reactive `80px × 80px` grid highlighting 2–3 trailing cells in the portal's purple theme.

### Authentication & Security UX
- **Role-Based Login Page**: Dedicated **Student** and **Admin / Faculty** sign-in tabs with Google, Microsoft, and `@aiher.edu.in` SSO entry points (demo mode).
- **120-Second Inactivity Auto-Logout**: Automatically tracks user activity, displays a 20-second countdown warning, and logs out to the Login Page after 120 seconds of inactivity.

### Student Portal
- **Dashboard**: Demo profile card, live Pending / Approved / Rejected / Draft KPIs, dynamic quick-action buttons, recent application activity, and notifications.
- **Letter & Application Centre**: 6 formal request categories, template selector, prefilled student profile, local AI draft generator, supporting attachment selector, live official letterhead preview, **Save as Draft**, and **Review & Submit**.
- **Publication Management & Printable A4 Forms**:
  - **Registration Fee Approval Letter** (Faculty of Engineering and Technology, AIHER) with interactive Indexing checkboxes (`Scopus`, `SCI`, `Web of Science`, `PUBMED`, `Others`) and `(a)–(h)` checklist.
  - **Conference Proceedings Processing Fees Form** (AIHER Research & Development) with exact 13-row table, `UG / PG / Faculty / PhD Scholar` checkboxes, declaration, and checklist.
  - Live auto-scaled **A4 Preview (`210mm × 297mm`)** with **Print / Save as PDF** (`@media print`).
- **Academic Performance & Student Calculators**:
  - Semester SGPA trend chart & final score explorer.
  - **SGPA Calculator** (credit-weighted 10-point scale).
  - **CGPA & Target Planner** (with customizable percentage multiplier and required next-semester SGPA estimator).
  - **Attendance Safe-Skip Calculator** (shows classes you can safely skip or must attend consecutively to meet your threshold).
- **My Applications, Grievances, Document Requests, Leave & Permission**: Full tracking table with search, filters, status history timeline, and clarification replies.
- **Floating AI Student Helpdesk**: Animated corner **"Ask AI"** widget with quick prompts, click-outside-to-close, and direct handoffs into editable letter drafts.
- **On-Air Admin Notices**: Real-time top-right popup alerts and **`ADMIN`** badges for notices published from the Admin Console.

### Admin / Faculty Console
- **Live Analytics**: Category distribution bars, approval rate & status breakdown, and Publication / Grievance health summaries.
- **Review Queues**: Approve, reject, or request clarification on student applications, verify R&D publications, and resolve grievances.
- **On-Air Announcements**: Broadcast notices with an optional live popup alert on the Student Portal.
- **Dynamic Buttons & Forms (PDF) Editor**: Edit Student Dashboard quick-action labels/visibility and customize official A4 form headers, subjects, declarations, contact emails, and checklists with live PDF preview—syncing immediately to the Student Portal.
- **CSV Export**: Export filtered application queues as `aiher-applications-export.csv`.

---

## Tech Stack

- **React 19 + TypeScript**
- **Vite 6**
- **Tailwind CSS v4**
- **lucide-react**
- **Browser `localStorage`** (local demo persistence; no backend required)

---

## Getting Started

```bash
npm install
npm run dev
```

Build a static production bundle (`dist/`):

```bash
npm run build
npm run preview
```

---

## Demo Notice

All student records, departments, grades, and approval workflows in this prototype use **local browser demo data** (`localStorage`). To restore the original sample state, open **Settings → Reset Demo Data**.
