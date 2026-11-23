# 7 STAR — Acceptance Criteria (MVP)

> Version 1.0 · 9 November 2026 · Companion to [the TDD](7_STAR_MVP_TDD.md) and [User Stories](7_STAR_User_Stories.md).

## General acceptance rules

- Access rules are enforced on the server. Hiding a button is not enough.
- All forms validate input on the server and show clear error messages.
- Pages work on mobile (about 360 px) and desktop in the agreed browsers, with no blocking horizontal scrolling.
- Stripe (company subscriptions and premium) is exercised in test mode only. Student compensation is paid by companies outside the platform and only recorded here.
- Emails go through the client-provided SMTP service. Until it exists, tests use a test inbox.
- Deleted, hidden or suspended content is no longer publicly visible.
- Critical defects within the agreed scope are fixed before final acceptance. Acceptance does not mean zero defects.

## Out of scope for acceptance

Live Stripe payments, a student wallet, holding or paying out student funds, native apps, financial reconciliation, dispute resolution and interviews, free-form messaging, ID-based verification, legal certification, and penetration testing.

## 1. Visitor, Landing Page and Survey

### VIS-01 — Visitor: see a landing page that states the target age range (16–18) and what 7 STAR offers

- [ ] Given I open the landing page, then the 16–18 target age range, the survey call to action and the free career resources link are visible.
- [ ] The page is usable at 360 px mobile width and on desktop with no horizontal scrolling.

### VIS-02 — Visitor: accept or manage the privacy policy and cookie notice

- [ ] Given my first visit, then a cookie and privacy notice appears with a link to the client-supplied Data Privacy Policy.
- [ ] Non-essential cookies are not set until I accept. My choice is stored with a timestamp and policy version.

### VIS-03 — Visitor: answer a short questionnaire without creating an account

- [ ] Given the survey, then I can move forward and back and see progress. No name or email is required to complete it.
- [ ] Questions come from the admin-managed question set, and answers are validated on the server.

### VIS-04 — Visitor: see suggested projects from the project bank based on my answers

- [ ] Given I submit the survey, then I see a ranked list of published projects only, each with a short reason for the match.
- [ ] Suggestions only use projects that exist in the database. If the AI service is unavailable, a rule-based fallback still returns suggestions.
- [ ] A reminder that students under 18 need parent approval is shown.

### VIS-05 — Visitor: select a suggested project and be guided to register

- [ ] Given I click Start on a project, then I am taken to registration with the chosen project remembered.
- [ ] After registration and any required approval, the project appears on my dashboard.

## 2. Accounts, Usernames and Verification

### ACC-01 — Student: register with a unique username, email, password, date of birth, name, picture, current major, key strengths and last creative project

- [ ] Given registration, then username must be unique (case-insensitive) and the email must be verified.
- [ ] Date of birth is required. If I am under 18, a parent email is also required.
- [ ] The creative-project field shows the helper text explaining what is meant (something I was celebrated for doing well).
- [ ] Picture type and size limits are enforced.

### ACC-02 — Student under 18: have my account wait for parent approval before I can start a project

- [ ] Given I am under 18, then my account shows "Awaiting parent approval" and the Start action is blocked on the server until a parent approves the project.

### ACC-03 — Student aged 18 or over: start projects without parent approval

- [ ] Given my date of birth shows I am 18 or over, then I can start a project directly after email verification.

### ACC-04 — User: log in, log out and reset my password

- [ ] Given valid credentials, then I am logged in and routed to the dashboard for my role.
- [ ] A password reset link is emailed, is single-use and expires.

### ACC-05 — Student under 18: share an invite link with my parent

- [ ] Given I request an invite link, then a unique, expiring, single-use link is generated that I can copy or share.
- [ ] Using the link pre-links the parent to my account after the parent verifies their email.

### ACC-06 — Student under 18: have the system send my parent an automatic do-not-reply introduction email with the link

- [ ] Given I enter a parent email, then an introduction email with the invite link is sent automatically.
- [ ] The email is sent from a no-reply address and does not contain my private details beyond what the parent needs.

### ACC-07 — Any user: have a unique username across all roles

- [ ] Given any registration, then usernames are unique across students, parents, companies and staff.

## 3. Parent

### PAR-01 — Parent: register through the invite link or on my own

- [ ] Given I use the invite link, then I register and am linked to my child after email verification.
- [ ] Given I register independently, then I enter my child's username and the link is created only after my child confirms it.

### PAR-02 — Parent: declare that I am 18 or over and verify my email

- [ ] Given registration, then I must confirm I am 18+ and verify my email. Age is self-declared. ID-based verification is not included.

### PAR-03 — Parent: see the project my child wants to do

- [ ] Given my child requests a project, then I see the title, company, description, deadline and whether it is paid or free.

### PAR-04 — Parent: approve or disapprove the project

- [ ] Given a pending request, then I can approve or disapprove. The decision is recorded with date and time, and my child is notified.
- [ ] A disapproved project cannot be started.

### PAR-05 — Parent: view my child's activity summary

- [ ] Given a linked child, then I can see projects requested, started, submitted and completed, ratings, and public profile status.
- [ ] I cannot see other users' data.

### PAR-06 — Parent: approve whether my child's career profile is made public

- [ ] Given a child under 18 asks to publish their profile or a project, then publication stays off until I approve it.

### PAR-07 — Parent: approve or pay for my child's premium subscription

- [ ] Given a child under 18 requests premium, then the purchase is completed by or approved by a linked parent in Stripe test mode.

### PAR-08 — Parent: provide or approve the payout account for my child's project payments

- [ ] Given my child has an accepted paid project, then I can enter or approve the payout details and confirm when payment is received.
- [ ] Payout details are stored encrypted, masked on screen, and visible only to the company that owes the payment.

## 4. Student Projects and Submissions

### STU-01 — Student: have a dashboard with suggested projects, my projects and their status

- [ ] Given I log in, then my dashboard lists suggestions, active projects, submitted work, ratings and approval status.

### STU-02 — Student: browse and filter the project catalogue

- [ ] Given the catalogue, then I can filter by field, label and paid or free, and open a project detail page showing company, compensation (if any) and deadline.

### STU-03 — Student: start an approved project

- [ ] Given the project is approved (or I am 18+), then Start succeeds and the project status becomes In progress.

### STU-04 — Student: submit my work to the company as text, a link or file uploads

- [ ] Given an In-progress project, then I can submit once. Allowed file types and size limits are enforced.
- [ ] After submission, status shows Submitted and the review due date is visible.

### STU-05 — Student: see the rating and review from the company

- [ ] Given a reviewed submission, then I see the rating (5–10) and the sandwich review.

### STU-06 — Student: approve the company's review comment before it appears on my profile

- [ ] Given a review comment, then it is hidden from the public profile until I approve it. The rating is added to my profile automatically.

### STU-07 — Student aged 18 or over: provide my payout details and confirm when I have been paid

- [ ] Given an accepted paid project, then I can enter payout details (stored encrypted, shown only to the paying company) and mark Received.
- [ ] If I have not been paid, I can flag Payment not received and the project payment status becomes Disputed.

## 5. Companies

### COM-01 — Company: sign up with a logo, email and company details and be verified by 7 STAR

- [ ] Given registration, then my status is Pending until a 7 STAR admin approves or rejects. Unapproved companies cannot post projects.

### COM-02 — Company: pay a monthly or annual fee to post projects

- [ ] Given an approved company, then I can subscribe in Stripe test mode. An active subscription is required to publish projects.
- [ ] I can manage or cancel the subscription in the Stripe billing portal.

### COM-03 — Company: post a clearly labelled project (title, field, labels, description, deliverables, deadline, paid or free, compensation)

- [ ] Given the form, then required fields and labels from the admin-managed list are validated.
- [ ] Per the approval setting, the project is published immediately or after admin approval.

### COM-04 — Company: see submissions to my own projects only

- [ ] Given my projects, then I see submissions to them only. Student email, age and other private fields are not shown.

### COM-05 — Company: give a rating and review within 5 business days

- [ ] Given a submission, then a due date 5 business days out is shown and reminders are sent. Overdue reviews are flagged to admin.

### COM-06 — Company: pay the student directly for an accepted paid project and mark it as paid on the platform

- [ ] Given I accept a submission on a paid project, then its payment status becomes Due and I can see the payout details of the student (or parent for under-18s).
- [ ] After I pay outside the platform, I mark it Paid. 7 STAR does not hold or transfer the money.

### COM-07 — Company: view my completed projects

- [ ] Given completed work, then I see a list with student username, task type and my rating.

## 6. Ratings and Reviews

### REV-01 — Company: write the review in sandwich format (praise, improvement, praise)

- [ ] Given the review form, then three fields are required: praise, improvement and praise. They are shown together as one review statement.
- [ ] Length limits are enforced.

### REV-02 — Company: give a whole-number rating from 5 to 10

- [ ] Given the rating field, then only whole numbers from 5 to 10 are accepted.
- [ ] A submission approved by 7 STAR cannot be given less than 5.

### REV-03 — Admin: hide or delete an inappropriate review comment

- [ ] Given a review, then I can hide or delete it with a reason. The action is recorded in the audit log.

## 7. Career Profile and Public Career Page

### CAR-01 — Student: have completed projects recorded on my career profile

- [ ] Given a completed project, then my profile shows my name or username, picture, company name and logo, task type and rating.

### CAR-02 — Student: choose which completed projects appear on the public career page

- [ ] Given a completed project, then publishing is opt-in and I can unpublish at any time.

### CAR-03 — Student: have a public profile link, like a résumé

- [ ] Given I opt in, then I get a shareable link showing the fields I chose, with no email, phone or private details.

### CAR-04 — Visitor: search for a student on the public career page and view their profile

- [ ] Given I search, then only profiles that opted in appear. Profiles are marked so search engines do not index them (to be confirmed).

### CAR-05 — Student under 18: need my parent's approval before my profile is public

- [ ] Given I am under 18, then public visibility stays off until a parent approves.

### CAR-06 — Admin: suspend or remove a profile or project from the career page

- [ ] Given a public entry, then I can suspend or remove it, and it disappears from public view at once. The action is audit-logged.

## 8. Free Career Resources and Paid Content

### RES-01 — Visitor: register to use the free career resources dashboard (name, phone, email, interest, age, parent or student, willingness to pay)

- [ ] Given the form, then all required fields are validated and stored. Phone is stored only if provided (to be confirmed).
- [ ] After registration I can open the dashboard.

### RES-02 — Registered user: watch free short career videos

- [ ] Given a free resource, then it plays or opens for any registered user.

### RES-03 — Registered user: see an intro to a paid resource and ask for more information

- [ ] Given a paid resource, then I see a short intro and a link. After I enter my email, an information email is sent automatically and the lead is saved for admin.

### RES-04 — Registered user: record my interest in mentorship or coaching

- [ ] Given I click Interested, then the request is saved and an email goes to 7 STAR and to me. No payment is taken in the app for mentorship.

### RES-05 — Registered user: see the accredited mentors in the seven professional fields

- [ ] Given the dashboard, then mentor photos and names appear for: Technology/AI; Medicine & Health; Engineering; Business & Finance; Creative Arts & Media; Law & Public Policy; Education & Social Impact.

### RES-06 — Premium subscriber: open paid career resources

- [ ] Given an active premium subscription, then I can open paid content.
- [ ] Given no active subscription, then the server blocks paid content even if the link is known.

### RES-07 — Admin: upload and manage free and paid resources, and the mentor gallery

- [ ] Given the admin area, then I can add, edit, publish, unpublish and classify documents and videos as free or paid, and manage mentor entries.

## 9. Subscriptions and Payment Tracking

### SUB-01 — Student or parent: subscribe to premium

- [ ] Given Stripe Checkout in test mode, then a successful test payment activates the premium entitlement.

### SUB-02 — Subscriber: manage or cancel my subscription

- [ ] Given the billing portal, then I can cancel. Access ends per the plan rules shown to me.

### SUB-03 — Platform: confirm payments only from verified Stripe events

- [ ] Given a webhook, then its signature is verified and repeated events do not duplicate records.
- [ ] A browser redirect alone never activates access.

## 10. 7 STAR Admin

### ADM-01 — Admin: see everyone who signs up, with search and filters

- [ ] Given the user list, then I can filter by role, status and date and open a record.

### ADM-02 — Admin: edit the survey questions on the landing page

- [ ] Given the survey editor, then I can add, edit, reorder and deactivate questions. Past answers are kept with their question version.

### ADM-03 — Admin: edit project labels

- [ ] Given a project, then I can change its labels. The change is audit-logged.

### ADM-04 — Admin: approve or reject company accounts

- [ ] Given a pending company, then I can approve or reject with a reason and the company is notified.

### ADM-05 — Admin: hide or delete inappropriate projects, review comments and poor student submissions

- [ ] Given an item, then I can hide or delete it with a reason. Edits to someone else's written text are not provided; only hide or delete.

### ADM-06 — Admin: see the flow between a student and a company on a project

- [ ] Given a project, then I see a read-only timeline: request, approval, start, submission, review, payout status.

### ADM-07 — Admin: suspend or reactivate users

- [ ] Given a user, then suspended accounts cannot log in and public items are hidden.

### ADM-08 — Admin: set subscription plans and prices

- [ ] Given the pricing screen, then I can set the company monthly/annual fee and the student premium price within configured Stripe test products.

### ADM-09 — Admin: view subscription status and project payment statuses, including Not received flags

- [ ] Given the view, then I can see subscription state and each project's payment status (Pending, Due, Paid, Received, Disputed).
- [ ] I can suspend a company's posting rights. It is not an accounting or reconciliation console.

### ADM-10 — Admin: use a moderation queue and basic reports

- [ ] Given the queue, then flagged and newly published items are listed for action.
- [ ] I can export CSV reports of users, projects, ratings, subscriptions and leads.

### ADM-11 — Admin: view consent and parent-approval records

- [ ] Given a user, then I can see parent approvals, cookie and privacy acceptances with dates and versions.

### ADM-12 — Super admin: manage staff accounts and roles (Admin and Moderator)

- [ ] Given staff management, then a Moderator can moderate content but cannot change pricing or roles.

### ADM-13 — Admin: have an audit log of important admin actions

- [ ] Given any listed admin action, then who, what, when and reason are recorded and cannot be edited.

## 11. Platform and System

### SYS-01 — Platform: send transactional emails through an SMTP provider

- [ ] Given events such as verification, parent invite, approval request, review ready and information requests, then the matching email is sent.
- [ ] Emails are sent from a verified domain.

### SYS-02 — User: see in-app notifications for key events

- [ ] Given an event for me, then a notification appears and can be marked read.

### SYS-03 — Platform: enforce role and ownership checks on the server

- [ ] Given a request to another user's data, then the server refuses it, even if the interface is bypassed.

### SYS-04 — Platform: store uploaded images and files securely

- [ ] Given an upload, then type and size are checked and files are stored in the configured storage with restricted access.

### SYS-05 — Platform: record project payment status (Pending, Due, Paid, Received, Disputed)

- [ ] Given a paid project, then the status changes only by the allowed actor: Due on acceptance, Paid by the company, Received or Disputed by the student or parent.
- [ ] Every status change is logged with date and time.

