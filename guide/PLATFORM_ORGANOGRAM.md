# 7 STAR — Platform Organogram

> Version 1.0 · 9 November 2026  
> Companion to [README.md](README.md) · [7_STAR_MVP_TDD.md](7_STAR_MVP_TDD.md) · [7_STAR_User_Stories.md](7_STAR_User_Stories.md)

This document shows **who uses the platform**, how roles nest under 7 STAR, and how they relate in the MVP. It is a role map, not a company HR chart.

---

## 1. Role hierarchy

```mermaid
flowchart TB
  P["7 STAR Platform"]

  P --> Staff["7 STAR Staff"]
  P --> Users["Platform Users"]
  P --> Public["Public / Anonymous"]

  Staff --> Admin["Admin"]
  Staff --> Moderator["Moderator"]

  Users --> Student["Student<br/>16–18"]
  Users --> Parent["Parent / Guardian"]
  Users --> Company["Company"]

  Public --> Visitor["Visitor"]
  Public --> PublicProfile["Opt-in public career page viewers"]

  Student -->|under 18: linked to| Parent
  Visitor -->|survey → register| Student
```

---

## 2. Operating relationships

```mermaid
flowchart LR
  subgraph Oversight
    Admin["Admin"]
    Mod["Moderator"]
  end

  Admin -->|approves / suspends / prices / reports| Company
  Admin -->|manages survey, resources, content| PlatformOps["Platform content & rules"]
  Mod -->|hides / deletes content| Content["Reviews & public profiles"]

  Company -->|posts projects| Project["Project"]
  Student["Student"] -->|submits work| Project
  Company -->|rates + sandwich review| Student

  Parent["Parent"] -->|approves project / public profile / premium| Student

  Stripe["Stripe test mode"] -->|company posting fee + student premium| Admin
  Company -.->|pays student directly off-platform| Student
  PlatformOps -.->|tracks payment status only| PayStatus["Pending → Due → Paid → Received / Disputed"]
```

---

## 3. Text organogram

```text
7 STAR Platform
├── 7 STAR Staff
│   ├── Admin          → full ops: users, companies, pricing, reports, audit
│   └── Moderator      → content moderation (reviews, public profiles)
│
├── Platform Users
│   ├── Student        → survey matches, projects, submissions, career profile
│   │   └── Parent     → required for under-18 (approve project, visibility, premium, payout account)
│   └── Company        → verified by Admin; posts projects; reviews; pays student directly
│
└── Public
    ├── Visitor        → landing, cookies/privacy, anonymous survey, suggestions
    └── Public viewers → only opted-in career profiles (no email/phone/age/school)
```

---

## 4. Role summary

| Role | Position in the map | Core responsibility |
|---|---|---|
| **Admin** | Staff — full control | Approvals, pricing, subscriptions, reports, consent records, audit log, suspensions |
| **Moderator** | Staff — content | Hide or delete inappropriate reviews and public content |
| **Student** | Core user (16–18) | Survey → projects → submit → reviews → career profile |
| **Parent / Guardian** | Gate for under-18 students | Approve projects, public visibility, premium; approve payout account |
| **Company** | Verified poster | Subscribe, post projects, review submissions, pay students directly |
| **Visitor** | Entry / anonymous | Landing, privacy/cookies, survey, see suggestions |
| **Public viewer** | External | View opted-in public career profiles only |

---

## 5. How to read this

- **Admin / Moderator** sit above everyone for governance — they are not “users of the product journey”; they operate the platform.
- **Parent** is not a platform boss. They gate the **Student** when the student is under 18.
- **Company ↔ Student** meet through **Projects**. Project pay is **off-platform** (company → student or parent-approved account). 7 STAR only **tracks status**.
- **Stripe (test mode)** is only for 7 STAR income: company posting fees and student premium — not student compensation.
- **Visitor** is the entry node before becoming a registered student or other registered user.

---

## 6. Related docs

| File | Purpose |
|---|---|
| [README.md](README.md) | Product overview |
| [7_STAR_MVP_TDD.md](7_STAR_MVP_TDD.md) | Scope, journeys, security, data model |
| [7_STAR_User_Stories.md](7_STAR_User_Stories.md) | Stories by role |
| [../DESIGN_GUIDE.md](../DESIGN_GUIDE.md) | UI patterns per role |
| [../SECURITY.md](../SECURITY.md) | AuthZ and safeguarding rules |
