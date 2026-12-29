# Smart Clearance Voice Agent — Phase 1 (Public Portal)

Multi-Department Industrial Clearance & Bottleneck AI Agent portal built with React, Vite, Tailwind CSS, and `localStorage`.

This repository contains **Phase 1 (Public Dashboard & Authentication)** files only.

## Features
- **Public Dashboard**:
  - Top header with the Smart Clearance Voice Agent logo, quick statistics, and **Login / Register** button.
  - Summary KPI cards showing 12 integrated Ministries/Departments, Total Applications, Approved, In Progress, and Rejected counts.
  - Filter tabs: **Approved** (default), **Pending**, **Query**, and **Rejected**.
  - **Approved** application cards show only the company / industry name and Approved badge.
  - **Pending**, **Query**, and **Rejected** cards show only the required official ministries in sequential order (`Sent`, `Queued`, `Query`, `Rejected`, `Stopped`).
- **Dual-Role Authentication**:
  - **Business User**: Login + Sign Up (Full Name, Phone Number, Email, Business Type: Incorporated Company, LLP, Sole Proprietorship).
  - **Ministry Officer**: Login only (*"Government accounts are pre-created in the database."*) with demo government credentials.

## Local Development
```bash
npm install
npm run dev
```

## Demo Credentials
- **Business User**: `investor@bharatalloys.in` / `demo123`
- **Ministry Officers** (password: `demo123`): `officer@fire.gov`, `officer@pcb.gov`, `officer@building.gov`, `officer@labour.gov`, `officer@env.gov`, `officer@revenue.gov`
