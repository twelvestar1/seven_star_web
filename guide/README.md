# 7 STAR

A career-discovery and project platform for students aged 16–18. Students take a short survey, get suggested projects, complete real projects posted by companies, and build a public career profile from the ratings and reviews they earn. Parents approve participation for students under 18. 7 STAR staff run the platform and publish free and paid career resources.

> **Status:** MVP **in build** as **12 Star Learning**. Spec baseline remains the TDD; live progress is tracked in [PROGRESS.md](PROGRESS.md).

## Who uses it

| Role | What they do |
|---|---|
| Visitor | Reads the landing page, takes the survey, sees suggested projects, uses the free resources dashboard after registering |
| Student | Registers with a unique username, starts approved projects, submits work, earns ratings and reviews, builds a career profile |
| Parent | Joins by invite link or registers, approves or declines projects, views the child's activity, approves public visibility |
| Company | Registers, is verified by 7 STAR, pays a posting fee, posts projects, reviews submissions, pays students directly |
| Admin (7 STAR staff) | Oversees users, companies, content, resources, subscriptions and moderation. Roles: Admin and Moderator |

## Core features (MVP)

- Landing page, privacy and cookie consent, anonymous survey with AI-assisted project suggestions
- Accounts with unique usernames, email verification, self-declared age
- Parent invite, approval and activity view for students under 18
- Project catalogue, submissions, ratings (5–10) and sandwich reviews (praise, improvement, praise)
- Private career profile and opt-in public career page with a shareable link
- Free and paid career resources, mentorship interest capture, mentor gallery, premium subscription
- Company posting-fee subscriptions (Stripe, test mode)
- Direct company-to-student payment **tracking** (Pending, Due, Paid, Received, Disputed)
- 7 STAR admin area: moderation, approvals, pricing, reports, consent records, audit log

## Payments in one paragraph

Stripe handles only 7 STAR's own income: company posting fees and student premium subscriptions (test mode in this engagement). Student compensation is paid by the company directly to the student, or to a parent-approved account for students under 18. 7 STAR records the status and never holds or transfers students' money.

## Tech stack (proposed)

| Layer | Choice |
|---|---|
| Frontend | React + TypeScript, mobile-first responsive web app |
| Backend | Node.js + Express + TypeScript (modular monolith) |
| Database | PostgreSQL with migrations |
| File storage | S3-compatible storage |
| Payments | Stripe Checkout and Billing (test mode) |
| Email | SMTP provider (Brevo or similar) |
| AI | One LLM API called from the backend, with a rule-based fallback |
| Hosting | Netlify or Vercel (frontend), a Node host for the API, managed PostgreSQL |

## Not in the MVP

Native iOS and Android apps, live Stripe payments, a student wallet or withdrawals, escrow or Stripe Connect, financial ledger, disputes and completion interviews, free-form messaging, ID-based age or identity verification, RAG or vector search, advanced analytics, and full compliance or safeguarding operations.

## Safeguarding notes

- Students under 18 need parent approval to start projects and before any public profile.
- Public profiles are opt-in and private by default. They never show email, phone, age or school.
- No free-form messaging between students and companies.
- No personal data is sent to the AI provider.
- The MVP is not a legal compliance solution. Privacy, parental consent and minor-payment rules need the client's legal review.

## Documents

| File | Purpose |
|---|---|
| [PROGRESS.md](PROGRESS.md) | **Living build status** vs TDD stories/milestones — update alongside code |
| [7_STAR_MVP_TDD.md](7_STAR_MVP_TDD.md) | Technical design, scope, data model, API, state machines |
| [7_STAR_User_Stories.md](7_STAR_User_Stories.md) | 71 user stories by area |
| [7_STAR_Acceptance_Criteria.md](7_STAR_Acceptance_Criteria.md) | Checklist of acceptance criteria per story |
| [ROADMAP.md](ROADMAP.md) | Milestones M1–M4 and the build plan (historical plan) |
| [PLATFORM_ORGANOGRAM.md](PLATFORM_ORGANOGRAM.md) | Role hierarchy and how actors relate on the platform |
| [DESIGN_GUIDE.md](../DESIGN_GUIDE.md) | UI/UX + Tailwind design system for AI agents and frontend work |
| [SECURITY.md](../SECURITY.md) | Auth, privacy, minors, payments, uploads, and AI safety rules |
| [`../todo_task.md`](../todo_task.md) | Phase checkboxes for day-to-day work |

## Repository layout

```
seven_star/
├── web/
│   ├── seven_star_web/      # Main React app (students, parents, companies, public)
│   └── twelve_star_admin/   # Staff admin console
├── backend/
│   └── seven_star_backend/  # Express + TypeScript API + Postgres
├── tools/                   # Guide docs, design, security, todo_task
└── .env.example             # variable names only, no secrets
```

No monorepo apps wrapper and no shared packages. Frontends and backend each own their own types and validation.

## Environment variables

Names only. Real values are never committed. See Appendix E of the TDD for the full list.

## Getting started

See each app’s README (`web/seven_star_web`, `web/twelve_star_admin`, `backend/seven_star_backend`). Track what is done vs open in [PROGRESS.md](PROGRESS.md).

## Open decisions

D-01 to D-13 in the TDD must be confirmed by the client before dependent work starts. The most important are public profiles of under-18 students (D-01) and direct company-to-student payments (D-08).
