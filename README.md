# Smart Clearance Voice Agent

Multi-Department Industrial Clearance & Bottleneck AI Agent portal built with React, Vite, Tailwind CSS, and **Supabase** (Auth, PostgreSQL, Storage, and Realtime).

This repository includes **Phases 1–3**:
- **Phase 1 — Public Dashboard & Auth**:
  - Public dashboard showing 12 integrated ministries, live status counts, and filter tabs (`Approved`, `Pending`, `Query`, `Rejected`).
  - **Approved** cards display only the company / industry name and Approved badge; pending/query/rejected cards show required official ministries in sequential order.
  - Supabase Auth with Business User (Login + Sign Up) and Ministry Officer (Login only).
- **Phase 2 — AI Voice Onboarding & Secure Document Vault**:
  - Multilingual voice onboarding assistant (English, Telugu, Hindi) generating an editable Business Profile saved in Supabase.
  - Auto-generated document checklist based on business type with real file uploads to the private Supabase Storage bucket (`vault-docs`).
  - Strict sequential phase unlocking (`Phase 1 → Phase 2 → Phase 3 → Phase 4`).
- **Phase 3 — Approval Roadmap, Payment, Tracking & AI Support**:
  - Sequential approval roadmap with parallel dependency callouts.
  - Mock Single-Window Payment Gateway with a tiered **1%–2% convenience fee** and duplicate-payment protection (*"You have already completed the payment"*).
  - Live application tracker with renewal dates, AI Query Explainer + draft reply, AI Rejection Analysis + resubmission, and a floating AI Voice Assistant.

## Setup
1. Run `supabase/schema.sql` in your Supabase Dashboard → **SQL Editor**.
2. Copy `.env.example` to `.env` and add your Supabase values:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```
3. Install and start:
   ```bash
   npm install
   npm run dev
   ```
