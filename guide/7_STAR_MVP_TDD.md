# 7 STAR — MVP Deliverables & Technical Design Document

> Markdown version for development use. Version 1.2 · 9 November 2026 · Prepared for Oreoluwa (Client) by Kayode Akinwumi.
> Sections 1–11 mirror the client-facing Word document. The appendices add proposed implementation detail (data model, API, state machines, environment variables) for developers. All of it is a **proposed design** until approved.

**Companion files:** [User Stories](7_STAR_User_Stories.md) · [Acceptance Criteria](7_STAR_Acceptance_Criteria.md) · [Roadmap](ROADMAP.md) · [README](README.md)

---

## 1. Executive Summary

7 STAR is a career-discovery and project platform for students aged 16–18. Students answer a short survey, receive suggested projects, complete projects posted by companies, and build a public career profile from the ratings and reviews they earn. Parents approve participation for students under 18. 7 STAR staff manage the platform and publish free and paid career resources.

This document defines the **MVP**: a mobile-first responsive web application, designed and built from scratch. It describes what is included, what is excluded, and how it will be built. It is a bounded baseline and does not include every requirement in the full BRD.

### 1.1 Key points

- Delivered as a responsive web application for desktop and mobile browsers. No native mobile apps.
- Greenfield build: no existing codebase or Figma design. UI design and implementation are part of the work.

- Stripe handles only 7 STAR's own income: company posting fees and student premium subscriptions (test mode).
- Companies pay students directly. 7 STAR records and monitors payment status and never holds students' money.

- Students under 18 need parent approval to start projects and to make any profile public.

## 2. Users and Journeys

| **Role** | **What they do in the MVP** |
|---|---|
| **Visitor** | Reads the landing page (target age 16–18), accepts the privacy and cookie notice, completes the survey, sees suggested projects, and can use the free resources dashboard after registering. |
| **Student** | Registers with a unique username and profile, starts approved projects, submits work, receives a rating and review, and builds a career profile. Can choose to make completed projects public. |
| **Parent** | Joins through the invite link or registers independently, links to a child, approves or disapproves projects, views the child's activity, and approves public visibility for a child under 18. |
| **Company** | Registers, is verified by 7 STAR, pays a monthly or annual fee (test mode), posts projects (paid or free), reviews submissions with a rating and sandwich review, and pays students directly for paid projects. |
| **Admin (7 STAR staff)** | Oversees users, companies, projects, reviews, resources, subscriptions and moderation. Roles: Admin and Moderator. |

### 2.1 Main journeys

| **Journey** | **Flow** |
|---|---|
| **Survey to project** | Visitor answers survey → AI-assisted suggestions from the project bank → clicks a project → registers (name, picture, date of birth, email, parent email if under 18, major, strengths, last creative project) → starts the project if 18+, or waits for parent approval if under 18. |
| **Parent approval** | Parent email is entered → automatic do-not-reply introduction email with an invite link (student can also share it) → parent registers and confirms they are 18+ → sees the project → approves or disapproves. |
| **Project to profile** | Student submits work → company reviews within 5 business days with a rating (5–10) and sandwich review → student approves the review comment → rating and approved comment appear on the career profile → student chooses whether to publish on the public career page. |
| **Company** | Company registers with logo and details → 7 STAR approves → company subscribes (test mode) → posts labelled projects → reviews submissions → pays the student directly for paid projects and marks the payment on the platform. |
| **Free resources** | User registers (name, phone, email, interest, age, parent or student, willingness to pay) → watches free videos → sees paid options and enters an email to receive information → records mentorship interest → sees the mentor gallery. |

## 3. MVP Scope

### 3.1 Included

| **Area** | **MVP scope** |
|---|---|
| **Landing and survey** | Landing page with target age range, privacy and cookie notice, admin-editable survey, AI-assisted suggestions with rule-based fallback. |
| **Accounts** | Registration and login for all roles, unique usernames, email verification, password reset, self-declared age. |
| **Parent features** | Invite link and automatic introduction email, parent registration, project approve or disapprove, activity summary, approval of public visibility and premium purchase. |
| **Projects** | Project bank and catalogue, filtering, start, submission (text, link, files), status tracking. |
| **Reviews** | Rating from 5 to 10, sandwich review, 5-business-day due date with reminders, student approval of the comment. |
| **Career profile** | Private career profile, opt-in public career page and shareable profile link, public search of opted-in profiles. |
| **Companies** | Registration, admin approval, subscription (test mode), project posting with compensation details, review of submissions, marking payment as paid. |
| **Career resources** | Registration form, free video library, paid content intro and information request, mentorship interest, mentor gallery for seven fields, premium access by subscription. |
| **Payments** | Stripe (test mode) for company posting-fee subscriptions and student premium subscriptions, with webhook verification and configurable plans. Direct company-to-student payments are recorded and tracked (Pending, Due, Paid, Received, Disputed). |
| **Admin** | User oversight, question and label editing, company approval, hide or delete content, student-company flow view, suspension, resources and mentors, pricing, payment status and non-payment flags, reports (CSV), consent records, audit log. |
| **Platform** | Email (SMTP), in-app notifications, image and file storage, APIs, database, role-based access, testing and deployment preparation. |

### 3.2 Explicitly excluded

- Native iOS and Android apps, push notifications and app-store submissions.
- A student wallet, holding or transferring student funds, escrow, Stripe Connect, withdrawals and payouts by 7 STAR.

- Live (production) Stripe billing. Subscriptions are built and tested in test mode.
- Financial ledger, reconciliation, tax engine, chargebacks and advanced refunds.

- Disputes, completion interviews, authorship verification and free-form messaging between students and companies.
- ID-based age or identity verification, background checks and advanced company due diligence.

- RAG, vector search and custom AI models. A simple AI call is used for suggestions only.
- Full safeguarding, compliance and regulatory operations, legal advice, and country-specific rules.

- Advanced analytics, extensive reporting, video transcoding, DRM and dedicated streaming infrastructure.
- Content creation. 7 STAR uploads all career resources and mentor details.

- Third-party fees such as hosting, domains, email, storage, AI usage, Stripe fees and legal fees.
- Anything not listed in Section 3.1, even if it appears in the full BRD.

> **Payment and safeguarding boundary**
>
> Student compensation is paid by the company directly to the student, or to an account approved by the parent for students under 18. 7 STAR does not hold, transfer or guarantee these payments. It records the amount and status, and can flag non-payment and suspend a company's posting rights.
>
> Stripe is used only for 7 STAR's own income and stays in test mode in this engagement. The rules for paying minors (bank and payment provider requirements, local law) are the client's to confirm. This document does not claim compliance with any specific law or regulation.

## 4. Functional Specification

### 4.1 Landing page, survey and suggestions

- The landing page states the target age range (16–18) and links to the survey and the free resources.
- A cookie and privacy notice records the visitor's choice with a timestamp and policy version. The client supplies the Data Privacy Policy and cookie text.

- The survey needs no account or personal details. Questions are managed by admin and versioned.
- Suggestions: the backend sends the anonymous survey answers and a list of published project IDs and labels to an AI model, which returns a ranked list with a short reason. Only existing project IDs are accepted. If the AI call fails or times out, a rule-based matching returns results.

- No names, emails, ages or other personal data are sent to the AI provider.

### 4.2 Accounts, usernames and age

- Every user has a unique username (case-insensitive) across all roles.
- Students provide date of birth, name, picture, email, current major, key strengths and last creative project (with helper text: something they have been celebrated for doing well). Under-18 students must give a parent email.

- Age is self-declared. Parents confirm they are 18 or over. ID-based verification is excluded and can be a future enhancement.
- Email is verified for all roles. Password reset is by single-use, expiring link.

### 4.3 Parent approval

- Under-18 students cannot start a project until a linked parent approves it. The server enforces this.
- The system sends an automatic do-not-reply introduction email with an invite link. The student can also copy and share the link. Links are unique, expiring and single-use.

- A parent can register through the link or independently. Independent linking needs the child's confirmation.
- Approvals and disapprovals are recorded with date and time. Parents see a summary of the child's activity and approve public profile visibility and premium purchases.

### 4.4 Projects and submissions

- Companies post projects with title, field, labels, description, deliverables, deadline, paid or free, and compensation details.
- Setting (to confirm): projects publish immediately, or only after admin approval. Admin can edit labels and hide or delete projects at any time.

- Students submit once per project as text, link or uploaded files, within allowed types and sizes.
- The workflow is structured (request, approval, start, submission, review). Free-form chat is not included.

### 4.5 Ratings and reviews

- Rating is a whole number from 5 to 10. Submissions that 7 STAR approves cannot receive less than 5.
- The review has three required parts: praise, improvement, praise, shown as one statement.

- The company has 5 business days. A due date is shown, reminders are sent and overdue reviews are flagged to admin. The deadline is not enforced automatically.
- The rating goes to the student's profile automatically. The review comment shows publicly only after the student approves it. Admin can hide or delete inappropriate comments.

### 4.6 Career profile and public career page

- Completed projects appear on the student's private career profile with company name and logo, task type and rating.
- Publishing to the public career page and the public profile link are opt-in, and can be turned off at any time.

- Public fields: username or display name, picture (optional), companies, task types, ratings and approved comments. Email, phone, age and school are never public.
- For students under 18, public visibility needs parent approval. Public search covers opted-in profiles only. Admin can suspend or remove any entry.

### 4.7 Free and paid career resources

- Everyone using this dashboard registers first (name, phone, email, interest, age, parent or student, willingness to pay). Phone is optional (to confirm).
- Free: short videos open to registered users.

- Paid: users see an intro and enter an email to receive information automatically. The request is saved for 7 STAR.
- Premium subscription unlocks paid digital content. The server checks the entitlement. Payment goes directly to 7 STAR through Stripe (test mode).

- Mentorship and coaching are lead capture only: the user records interest, and 7 STAR follows up by email. No in-app mentorship payment or booking.
- A mentor gallery shows photos for Technology/AI; Medicine & Health; Engineering; Business & Finance; Creative Arts & Media; Law & Public Policy; Education & Social Impact.

- 7 STAR uploads and manages all resources and mentor entries through the admin area.

### 4.8 Companies, billing and payment tracking

- Companies register with logo, email and details, and are approved by 7 STAR before posting.
- Companies pay a monthly or annual fee through Stripe (test mode) to post projects. Plans and prices are configurable.

- Paid projects carry a compensation amount set by the company.
- Payment flow: the company accepts the submission → status Due → the company pays the student directly outside the platform → the company marks Paid → the student (or parent) marks Received. If not paid, the student or parent flags Payment not received and the status becomes Disputed.

- Payout details (bank name, account name and number) are entered by the student, or by the parent for under-18s, stored encrypted, masked on screen, and shown only to the company that owes the payment. The client confirms this approach (D-08).
- Admin can see every project payment status, suspend a company's posting rights, and export a report. 7 STAR does not resolve the dispute or move funds.

- Stripe webhook signatures are verified and handling is idempotent. A browser redirect alone never confirms a subscription.

### 4.9 7 STAR admin

- View all sign-ups with search and filters. Approve or reject companies. Suspend or reactivate users.
- Edit survey questions and project labels. Hide or delete projects, review comments, poor student submissions, and career page entries, with a reason.

- Read-only timeline of the student and company flow on each project. Admin does not rewrite other people's text; it hides or deletes it.
- Manage resources and mentor gallery, plans and prices, and view subscription status and project payment statuses.

- Moderation queue, CSV reports (users, projects, ratings, subscriptions, leads), consent and approval records, and an audit log.
- Staff roles: Admin and Moderator (moderators cannot change pricing or roles).

- Not included: a full compliance, finance or incident-management console.

## 5. Technical Design

### 5.1 Architecture and stack

| **Layer** | **Proposed technology** | **Responsibility** |
|---|---|---|
| **Frontend** | React + TypeScript, mobile-first responsive UI | Landing, survey, dashboards for each role, forms, public career pages. |
| **Backend** | Node.js + Express + TypeScript (modular monolith) | Business rules, API, access control, validation, Stripe subscriptions, payment tracking, emails, AI call. |
| **Database** | PostgreSQL with an ORM and migrations | Users, links, projects, reviews, resources, subscriptions, consent and audit records. |
| **File storage** | S3-compatible storage (AWS S3 proposed) | Profile pictures, company logos, submission files, documents. |
| **Payments** | Stripe (test mode): Checkout and Billing | Company and premium subscriptions, webhooks. No Connect or payouts. |
| **Email** | SMTP provider (Brevo or similar) | Verification, parent invite, approvals, reminders, information emails. |
| **AI** | One LLM API, called from the backend | Ranks existing projects for survey answers. Has a rule-based fallback. |
| **Video** | Embedded hosted video (YouTube unlisted or Vimeo proposed) | Free and paid videos. Provider to be confirmed. |
| **Hosting** | Frontend on Netlify or Vercel. API on a Node host. Managed PostgreSQL. | API host to be confirmed because the Express API needs a server environment. |

**Repository layout:** `web/` for the React frontend and `backend/` for the Express API. No monorepo apps wrapper and no shared packages; each app owns its own types and validation. Project documentation lives under `docs/`.

**Why PostgreSQL:** the data is highly relational (users, parent links, projects, submissions, reviews, subscriptions). PostgreSQL gives foreign keys, unique constraints (such as unique usernames and one submission per project), transactions and simple reporting. This replaces the MongoDB proposed in version 1.0 and does not change scope or fee.

### 5.2 Proposed data areas

| **Data area** | **Purpose** |
|---|---|
| **Users, roles, usernames** | Identity, role, status, suspension. |
| **Student and parent profiles, links, invitations** | Profile fields, parent-child links, invite tokens, approvals. |
| **Company profiles** | Logo, details, verification status. |
| **Survey questions and responses** | Versioned questions, anonymous responses, suggestions. |
| **Projects, labels, participations, submissions** | Listings, status, files, due dates. |
| **Reviews and ratings** | Rating, sandwich parts, student approval, visibility. |
| **Public profile entries** | Opt-in published projects and profile settings. |
| **Resources, mentors, interest requests** | Free and paid content, mentor gallery, leads. |
| **Plans, subscriptions, entitlements** | Stripe references and premium access state. |
| **Project payments and payout details** | Compensation amount, payment status history, and encrypted payout details with access logging. |
| **Consent records, notifications, audit log** | Privacy and cookie acceptances, parent approvals, in-app notices, admin actions. |

These are logical data areas, not a final schema. API routes are grouped by module (auth, survey, students, parents, companies, projects, submissions, reviews, public profiles, resources, subscriptions and payments, admin) and are a proposed design, to be refined during implementation.

### 5.3 Security, privacy and young users

- Server-side authentication and role checks on every protected route. Users cannot reach another user's private data.
- Hashed passwords, secure cookie sessions, input validation, rate limiting on login and sign-up, and safe error messages.

- Secrets in environment configuration, never in source control. No raw card data is stored.
- Payout details are encrypted at rest, masked in the interface, shown only to the paying company for an accepted project, and every view is logged.

- Minimal data collection. Under-18 profiles are private by default. Public pages never show email, phone, age or school.
- Companies see only the student fields needed to review a submission.

- Invite and approval links are unique, expiring and single-use.
- Uploads are limited by type and size and served through restricted access.

- No personal data is sent to the AI provider.
- The MVP is not a legal or regulatory compliance solution. Privacy policy, parental consent wording and the rules for minors need the client's legal review.

## 6. Testing, Acceptance and Handover

Acceptance is based on the companion User Stories and Acceptance Criteria documents. Open decisions in Section 8 are finalised in writing before the dependent work starts, and later changes follow change control (Section 9).

### 6.1 Testing

- Unit and integration tests for validation, role and ownership checks, parent approval rules, ratings, resource entitlements and payment status changes.
- End-to-end checks of the main journeys for each role.

- Negative tests: unauthorised access, cross-user data access, premium content without entitlement, and repeated Stripe webhooks.
- Responsive checks on mobile, tablet and desktop, and basic accessibility checks.

- Penetration testing, legal certification and production load testing are not included.

### 6.2 Handover

- Source code in the client-approved repository, with setup and deployment notes and a list of known limitations.
- Deployment preparation, and deployment to a client-approved staging or review environment where access is provided. Live production launch is not included.

- Critical defects within the agreed scope are fixed before handover. Ongoing maintenance and new features are separate.

## 7. Client Accounts and Inputs

These are provided by the client when needed. Credentials are shared through a secure method, never in chat or email, and the developer is given the least access required.

| **Account or input** | **Used for** |
|---|---|
| **Stripe account (test keys)** | Company posting-fee and student premium subscriptions. Connect is not needed. |
| **Cloud storage (AWS S3 or equivalent)** | Pictures, logos, submission files, documents. |
| **SMTP email service and verified sending domain (Brevo, Resend or similar)** | Transactional and information emails. |
| **AI provider API key (OpenAI, Anthropic or similar)** | Project suggestions. Usage fees are the client's. |
| **Managed PostgreSQL (Neon, Supabase, Render or AWS RDS)** | Application database. |
| **Frontend hosting (Netlify or Vercel)** | Website hosting. |
| **API hosting (Render, Railway, Fly.io or AWS)** | Backend API. Needs a server environment. |
| **Domain and DNS access** | Website, API and email domain records. |
| **Git repository (GitHub or similar)** | Source code ownership and handover. |
| **Video hosting (YouTube or Vimeo)** | Career resource videos. |
| **Logo, brand colours and visual direction** | UI design (no Figma provided). |
| **Privacy Policy, cookie text, terms and parental consent wording** | Legal pages and consent notices. Terms should state that student pay is between the company and the student. |
| **Survey questions, project bank, resource content, mentor details** | Initial content. 7 STAR uploads all career resources. |

## 8. Assumptions and Decisions Required

These are proposals where the source material is unclear. Each requires client confirmation. None is presented as an existing requirement.

| **ID** | **Topic** | **Proposed approach** |
|---|---|---|
| **D-01** | Public profiles of students under 18 | Opt-in, private by default, parent approval required, no search engine indexing, no contact details. The Dashboard Overview describes searching by name and showing name and picture, so this needs the client's explicit decision and legal review. |
| **D-02** | Parent approval scope | Parent approves each project, and the first approval also confirms the parent-child link. |
| **D-03** | Age verification | Self-declared date of birth and email verification. ID-based checks excluded. |
| **D-04** | Rating scale | 5–10, as in the kickoff notes. The overview also mentions 1–10 in one place. |
| **D-05** | Project publishing | Publish immediately or after admin approval. Admin approval first is recommended for minors. |
| **D-06** | Paid resources | Premium subscription unlocks paid content. Mentorship is lead capture and email follow-up only. |
| **D-07** | Premium for under-18s | A linked parent purchases or approves the subscription. |
| **D-08** | Student payments | Companies pay students directly (parent-approved account for under-18s). 7 STAR records status only and holds no funds. This differs from the BRD's upfront funding and needs the client's agreement. Payout details are stored encrypted and shown only to the paying company; the alternative is to arrange details outside the platform. |
| **D-09** | Admin powers | Hide and delete content, edit labels and questions, suspend users. No rewriting of others' text. |
| **D-10** | Messaging | Structured submission and review only. No free-form messaging. |
| **D-11** | Free resources registration | Phone number optional; minors' data kept minimal. |
| **D-12** | Hosting and video | API host, storage and video provider chosen by the client. |
| **D-13** | Stripe availability | Client confirms the Stripe account country supports subscriptions, and the bank or payment provider rules for paying minors. |

## 9. Risks and Change Control

| **Risk** | **Handling** |
|---|---|
| **Scope growth from the full BRD** | This document is the baseline. Additions are agreed in writing, with any effect on fee and schedule. |
| **Companies not paying students** | Payment status is tracked, students or parents can flag non-payment, and admin can suspend a company's posting rights. 7 STAR does not guarantee payment. |
| **Safety and privacy of minors** | Private by default, parent approval, data minimisation, admin moderation. Legal review remains the client's responsibility. |
| **Late brand, content or accounts** | Requested early. Delays affect when dependent work can be completed. |
| **Unclear business rules** | Recorded as decisions and confirmed before dependent work. |
| **AI or hosting costs** | Client-owned accounts. Usage limits set in the backend. |

Functionality outside the approved MVP needs a separately agreed scope and may affect cost and schedule. Changes are agreed by both parties in writing before work begins. A feature in the full BRD is not automatically part of this MVP.

## 10. Future Enhancements

The following are **potential future enhancements, excluded from the current MVP unless separately agreed**. No timing or commitment is made: native mobile apps; a student wallet with withdrawals, live payments and a finance ledger; ID-based age and identity verification; advanced company verification; full safeguarding and compliance operations; messaging, interviews and disputes; richer AI recommendations and analytics; student premium tiers and mentorship booking.

## 11. Approval

> **MVP Scope Approval**
>
> By approving this document, the client confirms that the MVP scope, deliverables, exclusions, technical approach, assumptions and acceptance criteria described herein form the agreed baseline for the current engagement.
>
> The broader requirements described in the original Business Requirement Document are not automatically included in this MVP. Functionality outside the approved scope will require separate discussion and mutual agreement before implementation.
>
> Written approval of this document confirms the MVP baseline and allows implementation to proceed, subject to the existing engagement terms.

| **Approval field** | **Client** | **Developer** |
|---|---|---|
| **Name** | Oreoluwa | Kayode Akinwumi |
| **Approval / confirmation** | ________________ | ________________ |
| **Date** | ________________ | ________________ |

---

## Appendix A — Proposed Data Model (PostgreSQL)

> Proposed, not final. Table and column names are indicative. Use migrations. All tables carry `id` (UUID), `created_at`, `updated_at`.

| Table | Key columns | Notes |
|---|---|---|
| `users` | username (unique, case-insensitive), email (unique), password_hash, role (`student`, `parent`, `company`, `admin`, `moderator`), status (`active`, `suspended`), email_verified_at | One username namespace for all roles |
| `student_profiles` | user_id, display_name, date_of_birth, picture_key, major, strengths, last_creative_project, parent_email | Age derived from date_of_birth. Under 18 if < 18 |
| `parent_profiles` | user_id, declared_adult (bool) | Age self-declared |
| `parent_student_links` | parent_id, student_id, status (`pending`, `confirmed`, `revoked`), confirmed_at | Unique (parent_id, student_id) |
| `invitations` | student_id, parent_email, token_hash, expires_at, used_at | Single use, expiring |
| `company_profiles` | user_id, company_name, logo_key, website, details, verification_status (`pending`, `approved`, `rejected`, `suspended`) | Admin approves |
| `survey_questions` | version, position, text, options (JSON), active | Versioned, admin-editable |
| `survey_responses` | session_id, question_version, answers (JSON), suggestions (JSON) | Anonymous, no personal data |
| `projects` | company_id, title, field, description, deliverables, deadline, is_paid, compensation_amount, currency, status | See project states |
| `project_labels` / `project_label_links` | label name, project_id, label_id | Admin-managed labels |
| `participations` | project_id, student_id, status, parent_approval_status, parent_approved_at | Unique (project_id, student_id) |
| `submissions` | participation_id, text, link, files (JSON of storage keys), submitted_at | One per participation |
| `reviews` | submission_id, rating (5–10), praise_1, improvement, praise_2, due_at, reviewed_at, student_approved (bool), hidden (bool) | Check constraint on rating |
| `public_profile_settings` | student_id, is_public, parent_approved (bool), show_picture (bool) | Private by default |
| `published_projects` | student_id, participation_id, published_at, suspended (bool) | Opt-in |
| `resources` | title, description, type (`document`, `video`), url_or_key, category, access (`free`, `premium`), published | Admin-managed |
| `mentors` | name, photo_key, field (seven fields), bio | Gallery content |
| `interest_requests` | user_id/email, kind (`paid_info`, `mentorship`), resource_id, created_at | Lead capture |
| `plans` | audience (`company`, `student`), interval, stripe_price_id, active | Admin sets prices in Stripe-backed plans |
| `subscriptions` / `entitlements` | user_id, plan_id, stripe_ref, status, current_period_end / user_id, key, active | Premium access check on server |
| `project_payments` | participation_id, amount, currency, status, status_history (JSON) | See payment states |
| `payout_details` | owner_user_id, bank_name, account_name, account_number_encrypted, approved_by_parent | Encrypted. Masked in UI. Access logged |
| `consents` | user_or_session, type (`cookies`, `privacy`, `parent_approval`), policy_version, accepted_at | Timestamped records |
| `notifications` | user_id, type, payload, read_at | In-app |
| `audit_log` | actor_id, action, target_type, target_id, reason, created_at | Append only |

## Appendix B — Proposed State Machines

**Company:** `pending → approved | rejected`, `approved → suspended → approved`.

**Project:** `draft → pending_review → published` (or `draft → published` if admin pre-approval is off), `published → hidden | removed`.

**Participation:** `requested → awaiting_parent` (under 18) `→ approved → in_progress → submitted → reviewed → completed`. Side exits: `parent_declined`, `withdrawn`.

**Review:** `due → submitted → student_approved | student_declined`; admin may set `hidden`.

**Project payment (paid projects only):** `pending → due` (company accepts the work) `→ paid` (company marks) `→ received` (student or parent confirms). `due | paid → disputed` (student or parent flags not received). Admin can view disputes and suspend the company. 7 STAR never moves the money.

**Subscription:** `incomplete → active → past_due → canceled`, driven by verified Stripe webhooks.

## Appendix C — Proposed API (`/api/v1`)

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/verify-email`, `POST /auth/forgot-password`, `POST /auth/reset-password` |
| Consent | `POST /consents` |
| Survey | `GET /survey/questions`, `POST /survey/responses`, `GET /survey/suggestions/:sessionId` |
| Students | `GET/PATCH /me/student-profile`, `POST /me/invitations`, `GET /me/participations` |
| Parents | `POST /parents/join/:token`, `GET /parents/children`, `GET /parents/requests`, `POST /parents/requests/:id/decision`, `PATCH /parents/children/:id/public-visibility`, `PUT /parents/children/:id/payout-details` |
| Projects | `GET /projects`, `GET /projects/:id`, `POST /projects/:id/start` |
| Submissions | `POST /participations/:id/submission`, `GET /participations/:id` |
| Companies | `GET/PATCH /me/company`, `POST /company/projects`, `PATCH /company/projects/:id`, `GET /company/projects/:id/submissions` |
| Reviews | `POST /submissions/:id/review`, `POST /reviews/:id/student-decision` |
| Payments (tracking) | `POST /participations/:id/payment/mark-paid`, `POST /participations/:id/payment/mark-received`, `POST /participations/:id/payment/flag-not-received`, `PUT /me/payout-details`, `GET /company/payments/:id/payout-details` |
| Career profile | `GET/PATCH /me/profile-settings`, `POST /me/published-projects`, `DELETE /me/published-projects/:id`, `GET /career/search`, `GET /career/:username` |
| Resources | `POST /resources/register`, `GET /resources`, `GET /resources/:id` (entitlement checked), `POST /resources/:id/info-request`, `POST /mentorship-interest`, `GET /mentors` |
| Subscriptions | `POST /billing/checkout-session`, `POST /billing/portal-session`, `GET /me/entitlements`, `POST /webhooks/stripe` |
| Notifications | `GET /me/notifications`, `PATCH /me/notifications/:id/read` |
| Admin | `GET /admin/users`, `PATCH /admin/users/:id/status`, `PATCH /admin/companies/:id/verification`, `PUT /admin/survey/questions`, `PATCH /admin/projects/:id` (labels, status), `DELETE /admin/{projects,reviews,submissions,published-projects}/:id`, `GET /admin/projects/:id/timeline`, `CRUD /admin/resources`, `CRUD /admin/mentors`, `PUT /admin/plans`, `GET /admin/payments`, `GET /admin/moderation-queue`, `GET /admin/reports/:type.csv`, `GET /admin/consents`, `GET /admin/audit-log`, `CRUD /admin/staff` |

Conventions: JSON, consistent error shape (`{ "error": { "code", "message", "requestId" } }`), pagination on lists, input validation on every route, role and ownership checks on the server.

## Appendix D — AI Suggestions Design

1. Input: anonymous survey answers plus a list of published project IDs, titles, fields and labels.
2. The model returns JSON: ranked project IDs with a one-sentence reason.
3. The backend discards any ID that is not a published project.
4. Timeout and failure fall back to rule-based scoring (answer-to-field mapping).
5. No name, email, age or other personal data is sent. Rate limits and a monthly usage cap protect cost.

## Appendix E — Environment Variables (names only)

`DATABASE_URL`, `SESSION_SECRET`, `JWT_ACCESS_SECRET`, `APP_BASE_URL`, `APP_ADMIN_BASE_URL`, `API_BASE_URL`, `PAYOUT_ENCRYPTION_KEY`, `AWS_BUCKET_NAME`, `AWS_BUCKET_REGION`, `AWS_ACCESS_KEY`, `AWS_SECRET_KEY`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM`, `STRIPE_SECRET_KEY` (test), `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_COMPANY_MONTHLY`, `STRIPE_PRICE_COMPANY_ANNUAL`, `STRIPE_PRICE_STUDENT_PREMIUM`, `AI_API_KEY`, `AI_MODEL`. Real values are never committed to source control.
