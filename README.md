# Smart Clearance Voice Agent

Multi-Department Industrial Clearance & Bottleneck AI Agent portal built with **React**, **Vite**, **Tailwind CSS v4**, **Supabase** (Auth, PostgreSQL, Storage, Realtime, Edge Functions), **Sarvam AI** (`Saaras` STT + `Bulbul` / Custom Cloned Voice TTS), and **Google Gemini** (`gemini-3.5-flash-lite` + fallback chain).

## Key Features (Phases 1–4)

- **Phase 1 — Public Dashboard & Dual-Role Authentication**
  - Displays 12 official ministries/departments, live status counts (`Approved`, `Pending`, `Query`, `Rejected`), and filter tabs (**Approved** default, **Pending**, **Query**, **Rejected**).
  - **Approved** application cards show only the company / industry name and badge; active/query/rejected cards show **only** the required ministries in strict sequential order.
  - Supabase Auth with **Business User** (Login + Sign Up) and **Ministry Officer** (Login only — pre-created accounts).
- **Phase 2 — AI Voice Onboarding & Ministry-Wise Document Vault**
  - Multilingual voice assistant (**English**, **Telugu**, **Hindi**) using **Sarvam Saaras STT** (16 kHz mono WAV capture), **Sarvam Cloned Voice / Bulbul v3 TTS**, and **2-turn batched Gemini extraction** (only 2 Gemini calls total for all 5 fields — with filler/pause cleanup & positional number parsing).
  - **Industry Sector** selection is explicitly manual and dynamically filters the required ministries and document checklists.
  - Shared documents (e.g., *Ownership Proof*, *Company Registration & ID*, *Machinery & Power List*) are uploaded once to private Supabase Storage (`vault-docs`) and reused across every required ministry.
  - Strict sequential phase unlocking (`Phase 1 → Phase 2 → Phase 3 → Phase 4`).
- **Phase 3 — Approval Roadmap, Payment, Tracking & OCR Rejection Support**
  - Sequential approval roadmap with parallel dependency callouts.
  - Single-Window Payment Gateway with a tiered **1%–2% convenience fee** and duplicate-payment protection (*"You have already completed the payment"*).
  - Live application tracker with renewal dates, AI Query Explainer + draft reply, and **automatic Gemini Multimodal OCR Rejection Analysis** supporting **PDF, images, `.docx`, `.pptx`, `.xlsx`, `.txt`, `.html`, and other file types** — automatically re-scanning whenever a file is uploaded or replaced.
  - Floating AI Voice Assistant button across the Business Dashboard.
- **Phase 4 — Ministry Officer Dashboard & Bottleneck Detector**
  - Scoped strictly to each officer's assigned ministry (`Active Approval Requests`, `Upcoming / Queued`, `Processed / Stopped`).
  - Officers see **only** the required documents for their own ministry with an in-app **Document Preview Modal** (inline PDF, images, Office viewer, safe sandboxed HTML preview, and Download).
  - **Approve & Forward Next**, **Raise Query**, and **Reject & Stop Process** sync live via Supabase Realtime to the Public Dashboard and Business Tracker.
  - **Bottleneck Detector** flags stalled files, draws blocked downstream chains, and supports **Officer → Senior Officer → Department Head** reminders/escalation.

## Government Ministry Officer Credentials (Demo / Pre-Created)

> **Note:** These demo/testing accounts are pre-created in Supabase Auth (`public.profiles`, `role = 'officer'`). Change passwords in **Supabase Dashboard → Authentication → Users** before real production rollout.

**Shared password for all 12 officer accounts:** `SCVA@Officer2026!`

| Ministry / Department | Officer Name | Email |
| :--- | :--- | :--- |
| Department of Revenue & Land Records | Rohan Kulkarni | `officer@revenue.gov` |
| Building Plan Approval Authority | Srinivas Rao | `officer@building.gov` |
| Department of Fire & Rescue Services | Rajesh Verma | `officer@fire.gov` |
| AP State Pollution Control Board (APPCB) | Ananya Nair | `officer@pcb.gov` |
| Ministry of Environment, Forest & Climate Change | Meera Krishnan | `officer@environment.gov` |
| Directorate of Factories & Boilers | Suresh Babu | `officer@factories.gov` |
| Department of Labour & Employment | Vikram Deshmukh | `officer@labour.gov` |
| State Electricity Distribution Board | Karthik Reddy | `officer@electricity.gov` |
| State Water Supply & Sewerage Board | Lakshmi Prasad | `officer@water.gov` |
| Municipal Corporation (Urban Local Body) | Arjun Patel | `officer@localbody.gov` |
| State Industrial Development Corporation | Divya Menon | `officer@idc.gov` |
| Department of Forests & Wildlife | Nikhil Sharma | `officer@forest.gov` |

**Business Users:** Register directly on the portal via **Login / Register → Business User → Sign Up**.

## Supabase Backend Setup

1. Run `supabase/schema.sql` in **Supabase Dashboard → SQL Editor**.
2. Deploy the two Edge Functions in `supabase/functions/`:
   - `voice-onboarding` (Sarvam STT/TTS + batched Gemini extraction)
   - `rejection-ocr` (Universal OCR document audit + rejection reasoning)
3. Add these server-side secrets in **Supabase Dashboard → Edge Functions → Secrets**:
   - `SARVAM_API_KEY`
   - `GEMINI_API_KEY`
   - `SARVAM_VOICE_ID` *(optional default cloned voice ID)*

## Local Development

```bash
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Deploying to Vercel

This repo includes `vercel.json` configured for Vite SPA routing.

1. Import this GitHub repository in **Vercel → Add New Project**.
2. Keep the auto-detected settings (`npm run build`, output directory `dist`).
3. Add Environment Variables in **Vercel → Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL` — your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` — your Supabase **publishable** key (`sb_publishable_...`)
4. Click **Deploy**.
   *(Never add `SARVAM_API_KEY` or `GEMINI_API_KEY` to Vercel frontend env vars — keep them in Supabase Edge Function Secrets.)*
