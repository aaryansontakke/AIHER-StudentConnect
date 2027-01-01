# AIHER StudentConnect — Production Deployment Guide

**Stack:** **Vercel** (Hosting + Serverless APIs) · **Firebase** (Auth + Firestore) · **Cloudinary** (PDF & File Storage) · **Resend** (Email Notifications) · **Cloudflare** (DNS, WAF, DDoS & Turnstile)

---

## 1. Install Required Client SDK
Run in `c:\Users\Aryan\Desktop\AIHER STUDENT CONNECT`:
```bash
npm install firebase
```
*(The Vercel API routes in `api/` use native `fetch` and `node:crypto`, so no extra backend npm packages are required.)*

---

## 2. Firebase Setup (Auth + Firestore)
1. Create a project at **https://console.firebase.google.com/**.
2. **Authentication → Sign-in method**:
   - Enable **Google** (and **Microsoft** if using `@aiher.edu.in` Outlook/365).
   - Add your Vercel domain & custom domain under **Authorized domains**.
3. **Firestore Database**:
   - Create database in **Production mode**.
   - Deploy `firestore.rules` from this repo:
     ```bash
     npx firebase-tools login
     npx firebase-tools deploy --only firestore:rules
     ```
4. **Granting Admin Access Safely**:
   - Set custom claim `{ "admin": true }` on official faculty/R&D accounts via Firebase Admin SDK, **or** set `role: "admin"` on their `profiles/{uid}` document directly in the Firebase Console.
5. Copy your web app config keys into Vercel **Environment Variables** (see `.env.example`).

---

## 3. Cloudinary Setup (PDF & Attachment Storage)
1. Create a free/pro account at **https://cloudinary.com/**.
2. From the Dashboard, copy:
   - `VITE_CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET` *(server-only — never prefix with `VITE_`)*
3. In Cloudinary **Settings → Security**, ensure **PDF and ZIP files delivery** is enabled if you want direct browser PDF previews.
4. `src/lib/cloudinary.ts` requests a signed upload from `/api/cloudinary-sign` before uploading student attachments or archived A4 PDFs.

---

## 4. Resend Setup (Email Notifications)
1. Sign up at **https://resend.com/** and verify your domain (e.g. `aiher.edu.in` via DNS records in Cloudflare).
2. Create an API key and add `RESEND_API_KEY` + `RESEND_FROM_EMAIL` to Vercel Environment Variables.
3. Call `/api/send-email` from your submit / admin-approval / On-Air notice handlers.

---

## 5. Vercel Deployment
1. Import `aaryansontakke/AIHER-StudentConnect` in **https://vercel.com/new**.
2. Framework preset: **Vite** (`npm run build` → `dist`).
3. Add all variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy! `vercel.json` automatically handles SPA routing and security headers.

---

## 6. Cloudflare Security Layer
1. Add your custom domain (e.g. `connect.aiher.edu.in`) to **Cloudflare** and point its `CNAME` to `cname.vercel-dns.com` with **Proxy Status: Proxied (Orange Cloud)**.
2. **SSL/TLS → Overview**: Set encryption mode to **Full (strict)**.
3. **Security → WAF / Rate Limiting**:
   - Add a rate-limiting rule on `/api/send-email` and `/api/cloudinary-sign` (e.g., max 20 requests/min per IP) to prevent abuse.
   - Enable **Bot Fight Mode** and **Browser Integrity Check**.
4. **Cloudflare Turnstile (Optional CAPTCHA-free Bot Check)**:
   - Create a Turnstile widget in Cloudflare Dashboard and add `VITE_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` to Vercel. `/api/send-email` already supports `turnstileToken` verification.
