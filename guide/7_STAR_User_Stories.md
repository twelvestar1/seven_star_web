# 7 STAR — User Stories (MVP)

> Version 1.0 · 9 November 2026 · Companion to [the TDD](7_STAR_MVP_TDD.md). Acceptance criteria for each ID are in [7_STAR_Acceptance_Criteria.md](7_STAR_Acceptance_Criteria.md).

## Conventions

- **Roles:** Visitor, Student, Parent, Company (formerly "Employer") and Admin (7 STAR staff).
- **Payments:** Stripe handles only 7 STAR's own income (company posting fees and student premium) in test mode. Companies pay students directly. 7 STAR records payment status and never holds students' money.
- **Students under 18:** parent approval is required before a project starts and before any public profile visibility.
- **Age:** self-declared by date of birth. ID-based verification is not included.
- Anything not listed here is not in the MVP unless agreed in writing.

## 1. Visitor, Landing Page and Survey

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **VIS-01** | Visitor | see a landing page that states the target age range (16–18) and what 7 STAR offers | I know whether the platform is for me |
| **VIS-02** | Visitor | accept or manage the privacy policy and cookie notice | my data and cookie choices are respected |
| **VIS-03** | Visitor | answer a short questionnaire without creating an account | I can get project suggestions quickly |
| **VIS-04** | Visitor | see suggested projects from the project bank based on my answers | I can find relevant projects |
| **VIS-05** | Visitor | select a suggested project and be guided to register | I can start the project I like |

## 2. Accounts, Usernames and Verification

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **ACC-01** | Student | register with a unique username, email, password, date of birth, name, picture, current major, key strengths and last creative project | I can create my account and profile |
| **ACC-02** | Student under 18 | have my account wait for parent approval before I can start a project | my parent stays in control |
| **ACC-03** | Student aged 18 or over | start projects without parent approval | I am not blocked unnecessarily |
| **ACC-04** | User | log in, log out and reset my password | I can access my account securely |
| **ACC-05** | Student under 18 | share an invite link with my parent | my parent can join and approve |
| **ACC-06** | Student under 18 | have the system send my parent an automatic do-not-reply introduction email with the link | my parent is told about 7 STAR and can act |
| **ACC-07** | Any user | have a unique username across all roles | accounts are identifiable and not duplicated |

## 3. Parent

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **PAR-01** | Parent | register through the invite link or on my own | I can link to my child |
| **PAR-02** | Parent | declare that I am 18 or over and verify my email | the platform knows I am an adult |
| **PAR-03** | Parent | see the project my child wants to do | I can make an informed decision |
| **PAR-04** | Parent | approve or disapprove the project | my child only starts projects I am comfortable with |
| **PAR-05** | Parent | view my child's activity summary | I can follow their progress |
| **PAR-06** | Parent | approve whether my child's career profile is made public | my child's information is not shared without my consent |
| **PAR-07** | Parent | approve or pay for my child's premium subscription | purchases are made by an adult |
| **PAR-08** | Parent | provide or approve the payout account for my child's project payments | payment goes to an account I approve |

## 4. Student Projects and Submissions

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **STU-01** | Student | have a dashboard with suggested projects, my projects and their status | I can see what to do next |
| **STU-02** | Student | browse and filter the project catalogue | I can find projects that suit me |
| **STU-03** | Student | start an approved project | I can begin the work |
| **STU-04** | Student | submit my work to the company as text, a link or file uploads | the company can review it |
| **STU-05** | Student | see the rating and review from the company | I know how I did and how to improve |
| **STU-06** | Student | approve the company's review comment before it appears on my profile | I stay in control of what is shown |
| **STU-07** | Student aged 18 or over | provide my payout details and confirm when I have been paid | my compensation reaches me and is recorded |

## 5. Companies

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **COM-01** | Company | sign up with a logo, email and company details and be verified by 7 STAR | students can trust the listing |
| **COM-02** | Company | pay a monthly or annual fee to post projects | I can access students on the platform |
| **COM-03** | Company | post a clearly labelled project (title, field, labels, description, deliverables, deadline, paid or free, compensation) | students can find and understand it |
| **COM-04** | Company | see submissions to my own projects only | I can review them |
| **COM-05** | Company | give a rating and review within 5 business days | students get timely feedback |
| **COM-06** | Company | pay the student directly for an accepted paid project and mark it as paid on the platform | the student is paid and the record is kept |
| **COM-07** | Company | view my completed projects | I have a record of work done |

## 6. Ratings and Reviews

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **REV-01** | Company | write the review in sandwich format (praise, improvement, praise) | feedback is constructive |
| **REV-02** | Company | give a whole-number rating from 5 to 10 | the result is clear and consistent |
| **REV-03** | Admin | hide or delete an inappropriate review comment | harmful content does not reach students |

## 7. Career Profile and Public Career Page

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **CAR-01** | Student | have completed projects recorded on my career profile | I build proof of my work |
| **CAR-02** | Student | choose which completed projects appear on the public career page | I decide what is public |
| **CAR-03** | Student | have a public profile link, like a résumé | I can share my work |
| **CAR-04** | Visitor | search for a student on the public career page and view their profile | I can see their completed work |
| **CAR-05** | Student under 18 | need my parent's approval before my profile is public | my information is protected |
| **CAR-06** | Admin | suspend or remove a profile or project from the career page | inappropriate content can be removed |

## 8. Free Career Resources and Paid Content

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **RES-01** | Visitor | register to use the free career resources dashboard (name, phone, email, interest, age, parent or student, willingness to pay) | I can access the resources |
| **RES-02** | Registered user | watch free short career videos | I can explore careers at no cost |
| **RES-03** | Registered user | see an intro to a paid resource and ask for more information | I can learn about paid options |
| **RES-04** | Registered user | record my interest in mentorship or coaching | 7 STAR can follow up by email |
| **RES-05** | Registered user | see the accredited mentors in the seven professional fields | I know who can guide me |
| **RES-06** | Premium subscriber | open paid career resources | I get the premium content |
| **RES-07** | Admin | upload and manage free and paid resources, and the mentor gallery | content stays current |

## 9. Subscriptions and Payment Tracking

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **SUB-01** | Student or parent | subscribe to premium | the student can access paid content |
| **SUB-02** | Subscriber | manage or cancel my subscription | I stay in control |
| **SUB-03** | Platform | confirm payments only from verified Stripe events | payment state is trustworthy |

## 10. 7 STAR Admin

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **ADM-01** | Admin | see everyone who signs up, with search and filters | I can oversee the platform |
| **ADM-02** | Admin | edit the survey questions on the landing page | suggestions stay relevant |
| **ADM-03** | Admin | edit project labels | projects are well organised |
| **ADM-04** | Admin | approve or reject company accounts | only suitable companies post |
| **ADM-05** | Admin | hide or delete inappropriate projects, review comments and poor student submissions | quality and safety are protected |
| **ADM-06** | Admin | see the flow between a student and a company on a project | I can step in when needed |
| **ADM-07** | Admin | suspend or reactivate users | I can protect other users |
| **ADM-08** | Admin | set subscription plans and prices | pricing can change without code |
| **ADM-09** | Admin | view subscription status and project payment statuses, including Not received flags | I can support users and act on non-paying companies |
| **ADM-10** | Admin | use a moderation queue and basic reports | I can manage content and see activity |
| **ADM-11** | Admin | view consent and parent-approval records | I can show who agreed to what |
| **ADM-12** | Super admin | manage staff accounts and roles (Admin and Moderator) | access is limited to what staff need |
| **ADM-13** | Admin | have an audit log of important admin actions | changes can be traced |

## 11. Platform and System

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| **SYS-01** | Platform | send transactional emails through an SMTP provider | users are informed at key steps |
| **SYS-02** | User | see in-app notifications for key events | I do not miss updates |
| **SYS-03** | Platform | enforce role and ownership checks on the server | users only access what they should |
| **SYS-04** | Platform | store uploaded images and files securely | files are protected |
| **SYS-05** | Platform | record project payment status (Pending, Due, Paid, Received, Disputed) | everyone can see where a payment stands |

