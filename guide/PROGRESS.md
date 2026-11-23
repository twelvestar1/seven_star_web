# 12 Star Learning — Implementation Progress

> Living status against the [TDD](7_STAR_MVP_TDD.md), [Roadmap](ROADMAP.md), and [User Stories](7_STAR_User_Stories.md).  
> **Update this file whenever a story slice ships or scope changes.**  
> Day-to-day checkboxes also live in [`../todo_task.md`](../todo_task.md).

**Last updated:** 15 November 2026 (notifications, submission files, admin survey/audit/CSV)  
**Product name:** 12 Star Learning (docs may still say “7 STAR”)  
**Apps:** `web/seven_star_web` · `web/twelve_star_admin` · `backend/seven_star_backend`

### Status key

| Mark | Meaning |
|---|---|
| Done | Built and usable in the current apps (may still need staging demo / client content) |
| Partial | Core path works; gaps called out |
| Blocked | Waiting on client input, keys, or infra |
| Open | Not started or not meaningfully usable |

---

## Milestone snapshot

| Milestone | Focus | Status |
|---|---|---|
| **M1** | Foundations, brand, auth skeleton, design | **Partial** — code + design done; API contract + staging health deploy still open |
| **M2** | Identity, survey, project journey | **Partial** — main flows built; S3 uploads + client legal/survey/project bank + staging demo open |
| **M3** | Profiles, resources, Stripe, admin depth | **In progress** — career, resources, Stripe scaffold, parent gates, staff RBAC done; payouts, notifications, fuller admin open |
| **M4** | QA, acceptance, handover | **Open** |

---

## Cross-cutting platform (built beyond original checklist)

| Item | Status | Notes |
|---|---|---|
| Brand rename + logos + `config/app.ts` | Done | 12 Star Learning |
| Separate staff admin app | Done | `twelve_star_admin`, same API |
| First-login email OTP (Brevo) | Done | 4-digit OTP |
| Confirm dialogs for sensitive actions | Done | Main + admin; optional reason field |
| Toasts (success / error / warning / info) | Done | Both apps via `ToastProvider` |
| Staff privilege matrix + gated admin APIs | Done | Admin inherits all; moderators scoped |
| Admin overview + privilege-aware sidebar | Done | 12 Star branded shell |
| Live dashboards (student/parent/company) | Done | `GET /me/dashboard` |
| Account profiles + photo/logo upload | Done | Local disk or S3; `/me/profile` |
| Admin own profile + user/company detail | Done | `/profile`, `/users/:id`, `/companies/:id` |
| Project journey UI (create→start→submit→score) | Done | Live APIs + screens; admin can post for company |
| Auth home `/dashboard` (role content) | Done | Replaces landing redirects to `/student` `/parent` `/company` |
| Admin company detail: status-gated verify + projects list + create | Done | Approve only when pending; list company projects |
| Admin edit profile on behalf of user | Done | `PATCH /admin/users/:id/profile` + Edit on detail; emails user (+ linked parents for students) |
| Parent view child profile | Done | `/parent/children/:id` — email, DOB, profile, activity |
| Soft Stripe messaging for end users | Done | No env-var names on billing page |
| Admin content upload (free/premium) | Done | Create UI on Career content; publish toggle |
| Admin content edit + cover/mentor media | Done | Optional cover upload or URL + preview; tag pills; edit resources/mentors; mentor photos |
| Admin header account dropdown | Done | Profile, Settings, Log out |
| Student 1:1 coaching + admin leads | Done | `/student/coaching` + `/leads` inbox + email |
| Admin Projects management | Done | `/projects` list, publish/hide/remove |
| Admin Subscriptions management | Done | `/subscriptions` student vs company tabs |
| Student dashboard feed + Spotlights | Done | Admin CRUD at `/spotlights`; home shows picks, projects, resources, survey CTA; parent as nudge |
| Student dashboard feed + Spotlights | Done | Ads/spotlights CRUD; home shows picks, projects, resources, survey CTA; parent as nudge |

---

## Story progress (71)

### Visitor / survey (M2)

| ID | Status | Notes |
|---|---|---|
| VIS-01 | Done | Landing states age range / offer |
| VIS-02 | Partial | Cookie/privacy UI; client legal copy pending |
| VIS-03 | Done | Anonymous survey |
| VIS-04 | Partial | AI + rule fallback; final question bank client-owned |
| VIS-05 | Done | Suggestion → register path |

### Accounts (M2)

| ID | Status | Notes |
|---|---|---|
| ACC-01 | Partial | Registration + profile edit/photo; S3 optional (local works) |
| ACC-02 | Done | Under-18 gated until parent link / approval |
| ACC-03 | Done | 18+ can start without parent |
| ACC-04 | Done | Login / logout / reset; OTP on first verify |
| ACC-05 | Done | Student invite-parent UI + shareable link |
| ACC-06 | Done | Brevo intro email with invite |
| ACC-07 | Done | Unique usernames |

### Parent (M2 + M3)

| ID | Status | Notes |
|---|---|---|
| PAR-01 | Done | Invite link + independent register; pending-invite accept in dashboard |
| PAR-02 | Done | 18+ declaration + email verify |
| PAR-03 | Done | Project detail before approve |
| PAR-04 | Done | Approve / decline project |
| PAR-05 | Partial | Dashboard activity summary; deepen as needed |
| PAR-06 | Done | Public career visibility approval |
| PAR-07 | Done | Premium request + parent approve; checkout when Stripe keys set |
| PAR-08 | Open | Payout account for minors — with payment tracking |

### Student projects (M2 + M3)

| ID | Status | Notes |
|---|---|---|
| STU-01 | Done | Student dashboard |
| STU-02 | Done | Catalogue + filters |
| STU-03 | Done | Start approved project |
| STU-04 | Done | Text/link/file submit; company can open uploaded files |
| STU-05 | Done | See rating / review |
| STU-06 | Done | Approve review comment for profile |
| STU-07 | Open | Student payout details + Received |

### Companies (M2 + M3)

| ID | Status | Notes |
|---|---|---|
| COM-01 | Done | Register, admin verify, logo upload, company profile |
| COM-02 | Partial | Stripe checkout scaffold; needs test keys + price IDs |
| COM-03 | Done | Project posting |
| COM-04 | Done | Own submissions only |
| COM-05 | Done | Rating + review + due-date field |
| COM-06 | Open | Mark Paid / payment status machine |
| COM-07 | Partial | Projects list + submissions; completed archive polish later |

### Reviews (M2 + M3)

| ID | Status | Notes |
|---|---|---|
| REV-01 | Done | Sandwich format |
| REV-02 | Done | Rating 5–10 |
| REV-03 | Open | Admin hide/delete review comments |

### Career profile (M3)

| ID | Status | Notes |
|---|---|---|
| CAR-01 | Done | Private career profile |
| CAR-02 | Done | Choose projects on public page |
| CAR-03 | Done | Shareable public slug |
| CAR-04 | Done | Public search + profile page |
| CAR-05 | Done | Under-18 needs parent approval |
| CAR-06 | Done | Admin suspend / remove public career |

### Resources (M3)

| ID | Status | Notes |
|---|---|---|
| RES-01 | Done | Resources registration + cookie access |
| RES-02 | Done | Free library |
| RES-03 | Done | Paid intro + info request |
| RES-04 | Done | Mentorship interest |
| RES-05 | Done | Mentor gallery |
| RES-06 | Partial | Entitlement check wired; live unlock needs Stripe keys |
| RES-07 | Done | Admin create + publish free/premium resources & mentors |

### Subscriptions (M3)

| ID | Status | Notes |
|---|---|---|
| SUB-01 | Partial | Checkout + parent gate; Stripe test keys required |
| SUB-02 | Partial | Billing portal redirect scaffold |
| SUB-03 | Partial | Webhook + entitlements scaffold; needs live webhook endpoint |

### Admin (M2 + M3)

| ID | Status | Notes |
|---|---|---|
| ADM-01 | Done | Users list, search/filter, suspend |
| ADM-02 | Done | Survey list + edit/save UI (`PUT /admin/survey/questions`) |
| ADM-03 | Open | Project label editing |
| ADM-04 | Done | Company approve / reject (reason + toast) |
| ADM-05 | Partial | Projects hide/remove live; reviews/submissions still open |
| ADM-06 | Open | Student–company timeline |
| ADM-07 | Done | User suspend / reactivate |
| ADM-08 | Open | Plans & prices UI (resources/mentors publish is separate RES-07) |
| ADM-09 | Partial | Entitlements list (student/company); project payment views still open |
| ADM-10 | Partial | CSV reports (users/subscriptions/leads); moderation queue still open |
| ADM-11 | Partial | Consent stored; **admin consent/approval records UI open** |
| ADM-12 | Done | Create admin/moderator + privilege grants |
| ADM-13 | Done | Audit log page + CSV exports; rows on key actions |

### Platform / system

| ID | Status | Notes |
|---|---|---|
| SYS-01 | Done | SMTP transactional (Brevo) |
| SYS-02 | Done | Notifications table + `/me/notifications` + header bell |
| SYS-03 | Done | Role/ownership checks; staff permission grants |
| SYS-04 | Done | Profile/logo + submission file uploads (local or S3) |
| SYS-05 | Open | Project payment status machine (Pending → Disputed) |

---

## Recommended next slices (priority)

1. **Payout details + payment statuses** (Pending → Due → Paid → Received / Disputed).  
2. **Stripe test keys + price IDs** — premium / company fee end-to-end.  
3. **Admin depth remaining:** student–company timeline, plans/prices editor, moderation queue, consent records UI.  
4. **Staging deploy + health check** — then M4 acceptance pass.

---

## Docs hygiene

| Doc | Role | Keep in sync? |
|---|---|---|
| [PROGRESS.md](PROGRESS.md) | **This file** — story/milestone truth | Yes — every meaningful ship |
| [`../todo_task.md`](../todo_task.md) | Phase checkboxes for day-to-day | Yes |
| [ROADMAP.md](ROADMAP.md) | Original plan (often left historical) | Optional light ticks |
| [README.md](README.md) | Index + product overview | Update status line when milestones flip |
| TDD / User Stories / Acceptance | Spec baseline | Change only with agreed scope |

---

## How to update this file

After finishing a slice:

1. Set the story row to Done / Partial / Blocked / Open and one-line notes.  
2. Refresh the milestone snapshot if a phase exit moves.  
3. Mirror the same change in `tools/todo_task.md`.  
4. Bump **Last updated**.
