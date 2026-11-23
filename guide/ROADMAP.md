# 7 STAR — MVP Roadmap and Milestones

> Version 1.0 · 9 November 2026. Weeks are **relative to the approved start**, not calendar dates. Milestone amounts follow the gig and are not repeated here. This roadmap is a plan, not a commitment beyond the approved MVP scope in [the TDD](7_STAR_MVP_TDD.md).

## Approach

Work is delivered in **vertical slices** (each slice has screens, API and database together) rather than all frontend first and all backend after. This shows working features early and avoids leaving integration problems until the last week. If the gig's milestones are split differently (for example frontend then backend), the same slices can be grouped to match.

## Overview

| Milestone | Focus | Target | Stories |
|---|---|---|---|
| **M1** | Approval, foundations and design direction | Week 1 | None delivered (setup only) |
| **M2** | Identity, survey and the project journey | Weeks 2–3 | 37 stories |
| **M3** | Profiles, resources, subscriptions, payment tracking and admin | Weeks 4–5 | 34 stories |
| **M4** | Testing, QA and deployment preparation | Week 6 | All 71 (verification) |

Written approval of the TDD completes M1 and authorises M2.

---

## M1 — Approval, foundations and design direction (Week 1)

**Goal:** a signed-off baseline and a running skeleton.

- [ ] Client confirms the open decisions D-01 to D-13 in writing (see TDD section 8)
- [ ] Client approves the TDD in writing
- [ ] Git repository created and access given
- [ ] Hosting accounts ready: frontend (Netlify or Vercel), API host, managed PostgreSQL
- [ ] Project scaffold: `web/` (React + TypeScript) and `backend/` (Node + Express + TypeScript), PostgreSQL with migrations; no shared packages
- [ ] Database schema v1 for users, roles, links and core tables (TDD Appendix A)
- [ ] Authentication skeleton with role checks
- [ ] Design direction: brand colours and logo, typography, component set, key screens for each role (AI-assisted design)
- [ ] API contract agreed (TDD Appendix C)
- [ ] Staging environment deployed with a health check

**Exit criteria:** TDD approved in writing, decisions recorded, skeleton running on staging, design direction approved.

---

## M2 — Identity, survey and the project journey (Weeks 2–3)

**Goal:** a visitor can take the survey, register, and a student can start, submit and be reviewed on a project, with parent approval for under-18s.

**Build**

- [ ] Landing page, privacy and cookie consent (client-supplied policy text)
- [ ] Admin-editable survey and AI-assisted suggestions with rule-based fallback
- [ ] Registration, login, email verification, password reset, unique usernames
- [ ] Image upload to storage (profile pictures, logos)
- [ ] SMTP email: verification, parent invite, approval request, review reminders
- [ ] Parent invite link, automatic introduction email, parent registration and approval flow
- [ ] Student dashboard, project catalogue, start, submission
- [ ] Company registration, admin approval, project posting, submission review
- [ ] Rating (5–10) and sandwich review with 5-business-day reminder
- [ ] Admin: user list, survey and label editing, company approval, suspension

**Stories:** `VIS-01`, `VIS-02`, `VIS-03`, `VIS-04`, `VIS-05`, `ACC-01`, `ACC-02`, `ACC-03`, `ACC-04`, `ACC-05`, `ACC-06`, `ACC-07`, `PAR-01`, `PAR-02`, `PAR-03`, `PAR-04`, `PAR-05`, `PAR-06`, `STU-01`, `STU-02`, `STU-03`, `STU-04`, `STU-05`, `COM-01`, `COM-03`, `COM-04`, `COM-05`, `REV-01`, `REV-02`, `SYS-01`, `SYS-03`, `SYS-04`, `ADM-01`, `ADM-02`, `ADM-03`, `ADM-04`, `ADM-07`

**Exit criteria:** acceptance criteria met for the stories above, demonstrated on staging.

---

## M3 — Profiles, resources, subscriptions, payment tracking and admin (Weeks 4–5)

**Goal:** the rest of the MVP: public career profile, free and paid resources, subscriptions, payment tracking and the full admin area.

**Build**

- [ ] Student review approval, private career profile, opt-in public career page, shareable profile link and search
- [ ] Parent approval of public visibility and premium purchase
- [ ] Free resources registration, video and document library, paid info requests, mentorship interest, mentor gallery
- [ ] Stripe test mode: company posting-fee subscription, student premium, billing portal, webhooks, entitlements
- [ ] Payout details (encrypted) and payment status tracking: Pending, Due, Paid, Received, Disputed
- [ ] In-app notifications
- [ ] Admin: hide or delete content, student-company timeline, plans and prices, subscription and payment views, moderation queue, CSV reports, consent records, staff roles, audit log

**Stories:** `STU-06`, `STU-07`, `PAR-07`, `PAR-08`, `COM-02`, `COM-06`, `COM-07`, `REV-03`, `CAR-01`, `CAR-02`, `CAR-03`, `CAR-04`, `CAR-05`, `CAR-06`, `RES-01`, `RES-02`, `RES-03`, `RES-04`, `RES-05`, `RES-06`, `RES-07`, `SUB-01`, `SUB-02`, `SUB-03`, `SYS-02`, `SYS-05`, `ADM-05`, `ADM-06`, `ADM-08`, `ADM-09`, `ADM-10`, `ADM-11`, `ADM-12`, `ADM-13`

**Exit criteria:** acceptance criteria met for the stories above, with Stripe in test mode.

---

## M4 — Testing, QA and deployment preparation (Week 6)

**Goal:** a verified, documented MVP ready for the client to deploy.

- [ ] Run the full acceptance checklist (all 71 stories)
- [ ] Negative and security checks: cross-user access, premium without entitlement, repeated webhooks, payout-detail access
- [ ] Responsive checks on mobile, tablet and desktop, and basic accessibility checks
- [ ] Fix critical in-scope defects and re-test the main journeys
- [ ] Setup and deployment notes, environment variable list, known-limitations list
- [ ] Deployment to the client-approved staging or review environment
- [ ] Source code handover through the client repository

**Exit criteria:** acceptance checklist complete, critical defects resolved, handover delivered.

---

## Client inputs by milestone

| Needed by | Item |
|---|---|
| M1 | Written decisions (D-01 to D-13), repository access, logo and brand direction |
| M1–M2 | Hosting, managed PostgreSQL, domain and DNS, storage account, SMTP service and sending domain |
| M2 | Privacy Policy, cookie text, terms and parental consent wording; survey questions; initial project bank |
| M3 | Stripe account (test keys), AI API key, video hosting, resource content and mentor details |

## Risks to the plan

- Late decisions or accounts delay dependent work. Decisions are frozen at the end of M1.
- The scope is large for the time. Week 6 is the only buffer, so scope additions need change control.
- Stripe account, minor payment rules and legal advice are the client's to confirm.
- Public profiles of students under 18 (D-01) may change if legal review requires.

## Out of scope

Native apps, live Stripe payments, a student wallet or withdrawals, financial ledger, disputes and interviews, free-form messaging, ID-based verification, RAG, advanced analytics, and full compliance operations.
