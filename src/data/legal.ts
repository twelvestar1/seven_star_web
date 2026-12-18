export type LegalSection = {
  id: string
  heading: string
  paragraphs?: string[]
  bullets?: Array<{ lead?: string; text: string }>
  afterParagraphs?: string[]
}

export type LegalDocument = {
  title: string
  subtitle: string
  lastUpdated: string
  intro: string[]
  sections: LegalSection[]
}

export const PRIVACY_POLICY: LegalDocument = {
  title: 'Privacy Policy',
  subtitle: 'How 12 Star Learning collects, uses, shares, and protects your personal data.',
  lastUpdated: '17 December 2026',
  intro: [
    'Your privacy is important to 12 Star Learning (“12 Star”, “we”, “us”, or “our”). We are committed to protecting the Personal Information of all individuals who interact with our learning platform and ensuring that such information is processed in accordance with applicable data protection laws.',
    'This Privacy Policy explains how we collect, use, share and protect personal data on our online learning platform (the “Platform”) for students. The Platform connects students to companies for educational work experience, helps students explore different career pathways, offers mentoring, and lets students read reviews of those companies.',
  ],
  sections: [
    {
      id: 'organization',
      heading: 'Organization and Contact Details',
      paragraphs: [
        '12 Star Learning is a company domiciled in the State of New Jersey, United States, which is the data controller and, under U.S. state law, the business responsible for personal data on the Platform.',
        'This Policy applies to students, parents and guardians, company representatives and website visitors.',
      ],
    },
    {
      id: 'data-collected',
      heading: 'Data We Collect',
      bullets: [
        {
          lead: 'Students:',
          text: 'username, email address, display name and date of birth, a parent or guardian’s email address (if under 18), and a profile photo.',
        },
        {
          lead: 'Parents and guardians:',
          text: 'name and email address.',
        },
        {
          lead: 'Companies:',
          text: 'representatives’ names and work email.',
        },
        {
          lead: 'Subscribers to premium resources:',
          text: 'subscription status, plan and billing history. Payment card details are entered directly with Stripe and are not stored by us.',
        },
      ],
      afterParagraphs: [
        'We further collect survey responses students complete so that we can match them with suitable companies, work-experience opportunities and career pathways; mentoring-related communications and records; reviews and ratings that students submit about companies; and IP address, device and browser type, pages viewed, actions taken, error logs, authentication tokens and audit logs.',
      ],
    },
    {
      id: 'collection-methods',
      heading: 'Collection Methods',
      paragraphs: [
        'We collect data directly from students (registration, profile, uploads, payments, forms and enquiries), from parents and guardians who accept an invitation, from companies automatically through our servers, logs, tokens and limited cookies, and from service providers such as Stripe.',
        'We do not buy data from data brokers or collect data from students’ social media accounts.',
      ],
    },
    {
      id: 'purpose-and-legal-basis',
      heading: 'Purpose and Legal Basis',
      paragraphs: ['We process personal data only for the purposes below:'],
      bullets: [
        {
          lead: 'Creating and securing accounts:',
          text: 'contractual necessity.',
        },
        {
          lead: 'Confirming age and protecting students under 18:',
          text: 'legal obligation and legitimate interests.',
        },
        {
          lead: 'Parental invitations and approvals:',
          text: 'parental consent and legal obligation.',
        },
        {
          lead: 'Matching students to companies for educational work experience using survey responses, and showing profiles to companies:',
          text: 'contractual necessity, and consent for optional information.',
        },
        {
          lead: 'Recommending career pathways and providing mentoring:',
          text: 'contractual necessity and consent.',
        },
        {
          lead: 'Collecting and publishing company reviews and making them available to students:',
          text: 'contractual necessity and legitimate interests.',
        },
        {
          lead: 'Subscriptions to premium resources, payments and financial records:',
          text: 'contractual necessity and legal obligation.',
        },
        {
          lead: 'Account, security and service messages:',
          text: 'contractual necessity and legitimate interests.',
        },
        {
          lead: 'Marketing, if any:',
          text: 'consent.',
        },
        {
          lead: 'Security, fraud prevention and audit logging:',
          text: 'legitimate interests and legal obligation.',
        },
        {
          lead: 'Improving the Platform:',
          text: 'legitimate interests, or consent for non-essential cookies.',
        },
        {
          lead: 'Complying with law:',
          text: 'legal obligation.',
        },
      ],
      afterParagraphs: [
        'Consent may be withdrawn at any time by you or, for a student under 18, by a parent or guardian in line with applicable data protection laws of the user’s country. We do not sell personal data or use students’ data for advertising.',
      ],
    },
    {
      id: 'cookies',
      heading: 'Cookies and Tracking',
      paragraphs: [
        'The Platform uses browser tokens and a few strictly necessary cookies or storage items to keep you signed in, remember essential settings and prevent abuse. Stripe may set its own cookies at payment.',
        'We do not use advertising cookies, tracking pixels, cross-site tracking or fingerprinting. “Do Not Track” signals do not change how the Platform works, and we honour Global Privacy Control and other universal opt-out signals as required by applicable state law, including the NJDPA. If we add non-essential cookies, we will update this Policy and seek consent.',
      ],
    },
    {
      id: 'sharing',
      heading: 'Sharing and Third Parties',
      paragraphs: [
        'We do not sell, rent or trade personal data. We share it only as follows:',
        'Profile details you add (display name, focus, strengths, creative project, photo) may be visible to companies, but never your email, date of birth or password. For students under 18, this occurs only with parent approval where required. Account and activity information may be shared with the approved parent or guardian.',
        'Payments for premium resources are processed by Stripe, which receives the payment details and billing information needed to complete the transaction. We do not store card details as Stripe handles payment data under its own privacy policy.',
        'Other disclosures may occur where required by law or to protect safety and security; in a merger, acquisition or asset sale, with notice to you; and with your consent.',
      ],
    },
    {
      id: 'retention',
      heading: 'Data Retention and Deletion',
      paragraphs: [
        'Account and profile data and uploads are kept while your account is active and deleted or anonymised within 30 days of closure or a verified deletion request. Accounts inactive for 24 months are closed after notice. Parental approval records are kept for as long as we process the child’s data or run the activity, including any extra period required for legal defence or audits.',
        'A parent or guardian of a student under 18 may request deletion at any time and we will respond within the time stated. We may verify identity first, and may retain limited data for legal, fraud-prevention or security reasons. We promptly delete the data of any child under 14.',
      ],
    },
    {
      id: 'security',
      heading: 'Data Security',
      paragraphs: [
        'We implement and maintain appropriate technical and organisational security measures designed to protect personal information against unauthorised access, disclosure, alteration, loss, misuse, or destruction. These measures may include encryption of data in transit, secure password storage, authentication and access controls, system monitoring, security logging, rate limiting, secure file upload and storage procedures, and other safeguards appropriate to the nature and sensitivity of the information we process.',
        'We regularly review and, where appropriate, update our security practices to help maintain the confidentiality, integrity, and availability of personal information. However, no method of electronic transmission or data storage is completely secure, and we cannot guarantee absolute security. Users are encouraged to keep their login credentials confidential and to notify us promptly of any suspected unauthorised access to their accounts or personal information.',
      ],
    },
    {
      id: 'user-rights',
      heading: 'User Rights',
      paragraphs: ['You have the right to:'],
      bullets: [
        {
          lead: 'Request access',
          text: 'to your Personal Data (commonly known as a “Data Subject Access Request”). This enables you to receive a copy of the Personal Data we hold about you and to check that we are lawfully processing it.',
        },
        {
          lead: 'Request correction',
          text: 'of the Personal Data that we hold about you. This enables you to have any incomplete or inaccurate Personal Data we hold about you corrected, though we may need to verify the accuracy of the new Personal Data you provide to us.',
        },
        {
          lead: 'Request erasure',
          text: 'of your Personal Data. This enables you to ask us to delete or remove Personal Data where there is no good reason for us continuing to process it. You also have the right to ask us to delete or remove your Personal Data where you have successfully exercised your right to object to processing, where we may have processed your information unlawfully or where we are required to erase your Personal Data to comply with applicable laws. Note, however, that we may not always be able to comply with your request of erasure for specific legal reasons which will be notified to you, if applicable, at the time of your request.',
        },
        {
          lead: 'Object to processing',
          text: 'of your Personal Data where we are relying on a legitimate interest (or those of a third party) and there is something about your particular situation which makes you want to object to processing on this ground as you feel it impacts on your fundamental rights and freedoms. You also have the right to object where we are processing your Personal Data for direct marketing purposes. In some cases, we may demonstrate that we have compelling legitimate basis to process your information which override your rights and freedoms.',
        },
        {
          lead: 'Request the transfer',
          text: 'of your Personal Data to you or to a third party. We will provide to you, or a third party you have chosen, your Personal Data in a structured, commonly used, machine-readable format. Note that this right only applies to automated information which you initially provided consent for us to use or where we used the information to perform a contract with you.',
        },
        {
          lead: 'Withdraw consent at any time',
          text: 'where we are relying on consent to process your Personal Data. However, this will not affect the lawfulness of any processing carried out before you withdraw your consent. If you withdraw your consent, we may not be able to provide certain products or services to you. We will advise you if this is the case at the time you withdraw your consent.',
        },
        {
          lead: 'Automated processing:',
          text: 'not be subject to decisions based solely on automated processing, including profiling, that produce legal effects concerning you or similarly and significantly affect you, where Applicable Data Protection Law gives you this right.',
        },
        {
          lead: 'Lodge a complaint',
          text: 'with us or with the Supervisory Authority in your Country if you believe your Personal Data has been processed in breach of Applicable Data Protection Law.',
        },
      ],
      afterParagraphs: [
        'Parents and guardians may exercise these rights for students under 18. We may verify identity, and will respond to data subject access requests and other rights requests within the timeframe required by applicable law.',
        'As part of exercising your right to erasure, you may also delete your account yourself at any time from the settings on the Platform, provided that open projects and unpaid compensation have been finalised. Deleted account data is handled in line with the “Data Retention and Deletion” section of this Policy.',
      ],
    },
    {
      id: 'international-transfers',
      heading: 'International Data Transfers',
      paragraphs: [
        '12 Star Learning is based in New Jersey, United States, and personal data is stored and processed in the United States by our service providers. We do not otherwise transfer personal data abroad, except through a provider’s infrastructure elsewhere, in which case we require written agreements to protect the data, process it only on our instructions and apply the same safeguards to onward transfers.',
        'Data held in the United States may be accessible to U.S. authorities under U.S. law. We will challenge or limit requests where we lawfully can.',
      ],
    },
    {
      id: 'childrens-privacy',
      heading: 'Children’s Privacy',
      paragraphs: [
        'Students must be at least 14. We do not knowingly collect data from children under 13 and if you believe a child under 14 has registered, contact us, and we will promptly disable such account.',
        'Students under 18 must give a parent or guardian’s email address, and features requiring approval stay unavailable until the parent or guardian approves. That email is used only to request approval, send account notices and for safety and security. Parents and guardians may review their child’s data, approve or decline activities, withdraw consent, request correction or deletion, and close the account.',
        'We collect only what is reasonably necessary, never require optional information, show no advertising, and do not use students’ data for third-party marketing. We do not sell the data of students under 18 or use it for targeted advertising. Age is self-declared and we may ask for confirmation if we suspect it is misstated.',
      ],
    },
    {
      id: 'automated-decisions',
      heading: 'Automated Decision-Making',
      paragraphs: [
        'Project and career pathway suggestions may be generated automatically by comparing a student’s survey responses, focus, strengths and creative project with available companies, projects and pathways. We make no solely automated decisions with legal or similarly significant effects. A person decides whether a student is accepted onto a project or the Platform. We do not use automated profiling for advertising or to decide age or parental consent.',
        'You may request an explanation of suggestions, human review, or to contest an outcome, or opt out of profiling.',
      ],
    },
    {
      id: 'policy-updates',
      heading: 'Policy Updates',
      paragraphs: [
        'We may update this Policy and will post the revised version with a new “Last Update” date. For significant changes we will notify you, and parents and guardians of students under 18, before they take effect, and will seek fresh consent where the law requires.',
      ],
    },
    {
      id: 'contact',
      heading: 'Contact Us',
      paragraphs: [
        'If you have any questions or concerns regarding this Privacy Policy or the handling of your personal information, please contact us at privacy@12starlearning.com.',
      ],
    },
  ],
}

export const TERMS_OF_USE: LegalDocument = {
  title: 'Terms of Use',
  subtitle: 'Rules and conditions for using the 12 Star Learning platform.',
  lastUpdated: '17 December 2026',
  intro: [
    'These Terms of Use (the “Terms”) are a binding agreement between you and 12 Star Learning (“12 Star”, “we”, “us” or “our”), a company domiciled in the State of New Jersey, United States. This governs your access to and use of our online learning and work experience platform, including our websites, applications and related services (the “Platform”). Please read them together with our Privacy Policy, which explains how we handle personal data and forms part of these Terms.',
  ],
  sections: [
    {
      id: 'acceptance',
      heading: '1. Acceptance and Eligibility',
      paragraphs: [
        '1.1 By creating an account, ticking the box to accept these Terms, or using the Platform, you agree to be bound by them. If you do not agree, do not use the Platform. We will ask you to accept these Terms by an affirmative action (such as clicking “I agree”) at registration and will keep a record of your acceptance.',
        '1.2 Students must be at least 14 years old. Students under 18 may use the Platform only with the involvement of a parent or guardian as described in Section 3. By registering, you confirm that the information you give, including your date of birth, is accurate. We may ask you to confirm your age and may suspend or close an account if we reasonably believe it is misstated.',
        '1.3 Parents and guardians must be at least 18 and have legal authority over the student. Company representatives must be at least 18 and have authority to bind the company they represent.',
        '1.4 You may not use the Platform if you are barred from doing so under U.S. law, including if you are subject to U.S. sanctions or export restrictions, or if we have previously terminated your account for breach of these Terms.',
      ],
    },
    {
      id: 'platform-and-account',
      heading: '2. The Platform and Your Account',
      paragraphs: [
        '2.1 The Platform connects students with companies for educational work experience. Students can build a profile, complete a survey that helps us match them with suitable companies and projects, explore different career pathways, take part in projects offered by companies and be mentored while parents, guardians and companies manage their related activity. Participation in any project is subject to acceptance by the relevant company and, for students under 18, to parental approval where required. We do not guarantee that any student will be selected for, or complete, any project.',
        '2.2 You must provide accurate and current registration information and keep it up to date. You are responsible for keeping your password confidential and for all activity under your account. Inform us promptly through our contact details in the Privacy Policy if you suspect unauthorised access. You may not share your account or create an account for someone else, except that a parent or guardian may act for a student under 18 as set out in Section 3.',
        '2.3 The Platform has no free-form messaging between students and companies. You agree not to try to contact students, companies or mentors outside the Platform through information obtained from it, or to circumvent the approval workflows we provide. The only exception is that a company and a student may contact each other directly using the details provided for that purpose as needed to arrange and make payment of compensation for projects.',
        '2.4 Survey and Matching. Students complete a survey so that we can suggest companies and projects that fit their interests, skills and goals. Matches and suggestions are generated automatically from the survey answers and profile details, are offered only as suggestions and do not guarantee selection by any company. Survey answers are handled as described in our Privacy Policy.',
      ],
    },
    {
      id: 'students-under-18',
      heading: '3. Students Under 18, Parents and Guardians',
      paragraphs: [
        '3.1 A student under 18 must provide a parent or guardian’s email address at registration. Features requiring approval remain unavailable until the parent or guardian approves. By approving, the parent or guardian agrees to these Terms on the student’s behalf and accepts responsibility for the student’s use of the Platform.',
        '3.2 Parents and guardians may review their child’s information, approve or decline activities, withdraw consent, request correction or deletion of data, and close the account, as described in the Privacy Policy. Parental approval ends when the student turns 18, at which point the student is responsible for their own account and agrees to these Terms in their own right.',
        '3.3 We do not knowingly allow children under 14 to use the Platform. If you believe a child under 14 has registered, contact us and we will promptly delete the account. Nothing in these Terms limits the rights of a student, parent or guardian under the Children’s Online Privacy Protection Act (“COPPA”), the Family Educational Rights and Privacy Act (“FERPA”), or applicable state student-privacy laws.',
      ],
    },
    {
      id: 'companies',
      heading: '4. Companies',
      paragraphs: [
        '4.1 Companies may post projects, review student profiles made visible to them, and select students, in each case through the Platform. A company represents that the information it provides (including organisation details, logos and project descriptions) is accurate and that it has the right to provide it.',
        '4.2 Companies must treat students with care and in compliance with all applicable laws. In particular, a company must:',
      ],
      bullets: [
        {
          lead: '(a)',
          text: 'offer only lawful, age-appropriate projects that do not require students to perform work prohibited for minors under the Fair Labor Standards Act or New Jersey child-labor and wage laws;',
        },
        {
          lead: '(b)',
          text: 'not request or collect sensitive information such as health details, government ID numbers or home addresses except for the minimum information that the law requires a company to collect in order to pay and report compensation for work done, which must be used only for that purpose;',
        },
        {
          lead: '(c)',
          text: 'not contact students outside the Platform (except as needed to arrange and pay compensation) or use student information for marketing, advertising, resale or any purpose other than evaluating and administering the relevant project; and',
        },
        {
          lead: '(d)',
          text: 'delete or return student information when it is no longer needed for that purpose.',
        },
      ],
      afterParagraphs: [
        '4.3 Unless a separate written agreement says otherwise, the relationship between a company and a student is solely between them. 12 Star is not the employer, agent or representative of either, and does not supervise, direct or guarantee any project. Companies are responsible for complying with any employment, internship, intellectual-property and tax rules that apply to their projects. Companies are solely responsible for paying students directly the agreed compensation for work done and for withholding, reporting and paying any related taxes.',
        '4.4 Reviews. After a student has done work on a project, the company may provide a review of that work through the Platform. Reviews must be honest, fair, based on the work done, and free of discriminatory, defamatory or sensitive content. The review will be made available to the student (and to the parent or guardian of a student under 18), and the company permits the student to share it, unaltered and with the company’s name, on the student’s own social media profile or elsewhere. Whether to share a review is the student’s choice (together with a parent or guardian, for a student under 18), and the student is responsible for what they post. 12 Star does not post reviews on a student’s behalf. Reviews reflect the company’s own views; we do not verify or endorse them, and we may remove a review that breaches these Terms.',
      ],
    },
    {
      id: 'your-content',
      heading: '5. Your Content',
      paragraphs: [
        '5.1 “Your Content” means anything you submit to the Platform, including profile details, creative projects, photos and other uploads. You keep ownership of Your Content.',
        '5.2 You grant 12 Star a non-exclusive, worldwide, royalty-free licence to host, store, reproduce, display and transmit Your Content solely to operate, secure and provide the Platform, including displaying the profile details you choose to make visible to companies and approved parents or guardians. This licence ends when Your Content is deleted from the Platform, except for copies in backups kept for the limited period stated in our Privacy Policy and as needed to comply with law. We will not use Your Content for advertising.',
        '5.3 You confirm that you own Your Content or have the right to submit it, and that it does not infringe any person’s rights or break the law. Do not upload sensitive information such as health details, government ID numbers or home addresses. Where Your Content includes a creative project shown to companies, you decide what to share; sharing it does not transfer any ownership to a company unless you agree so in writing with that company.',
      ],
    },
    {
      id: 'acceptable-use',
      heading: '6. Acceptable Use',
      paragraphs: ['6.1 You agree not to:'],
      bullets: [
        { lead: '(a)', text: 'break any law or the rights of others;' },
        {
          lead: '(b)',
          text: 'harass, bully, threaten, discriminate against or exploit any person, or post content that is obscene, sexually explicit, hateful or defamatory;',
        },
        {
          lead: '(c)',
          text: 'impersonate anyone or misstate your age, identity or affiliation;',
        },
        {
          lead: '(d)',
          text: 'upload malware or content that infringes intellectual-property or privacy rights;',
        },
        {
          lead: '(e)',
          text: 'access accounts or data that are not yours, probe or test the Platform’s security, or bypass rate limits, upload limits, file-type checks or access controls;',
        },
        {
          lead: '(f)',
          text: 'scrape, harvest or copy Platform data by automated means, or use it to build a competing service;',
        },
        { lead: '(g)', text: 'interfere with the Platform’s operation;' },
        {
          lead: '(h)',
          text: 'use the Platform to advertise, solicit or sell anything not authorised by us; or',
        },
        { lead: '(i)', text: 'help anyone else do any of these things.' },
      ],
      afterParagraphs: [
        '6.2 We may investigate suspected breaches and cooperate with law enforcement. We may remove content or suspend or close accounts that we reasonably believe breach these Terms or the law, and we will give notice and an opportunity to respond where practicable. Concerns about a student’s safety may be reported through the contact details in our Privacy Policy.',
      ],
    },
    {
      id: 'fees-and-payments',
      heading: '7. Fees, Payments and Compensation for Work',
      paragraphs: [
        '7.1 Some features may require payment. Prices and billing terms will be shown before you pay, and payment is requested only after you have had an opportunity to review them. Payments are processed by Stripe. We do not store card numbers. By paying you authorise the charge and confirm that you are authorised to use the payment method. Students under 18 may pay only with a parent or guardian’s authorisation.',
        '7.2 Except as expressly required by applicable law or stated in these Terms, all orders, subscriptions, and fees are non-cancelable once submitted, and all payments made are non-refundable (including for non-use, partial use, or early termination). Nothing in this section limits any non-waivable statutory rights, implied warranties for defective goods, or remedies for services not delivered as described.',
        'If any fee renews automatically, we will clearly disclose the renewal terms before purchase, obtain your express consent, send any required reminders, and provide a simple way to cancel online, as required by applicable law, including the Restore Online Shoppers’ Confidence Act and state automatic-renewal laws. Nothing in these Terms limits any refund or chargeback right you have under law or your card issuer’s rules.',
        '7.3 Compensation for project work. Sections 7.1 and 7.2 apply only to fees paid to us. Where a company agrees to pay a student for work done on a project, the company pays the student directly, and payment takes place outside the Platform. 12 Star does not guarantee payment: we do not process, hold, collect or mediate it, we are not a party to the arrangement between the company and the student, and we do not guarantee that any company will pay. We are not responsible for any payment that is late, incomplete or never made, and we will not reimburse, compensate or indemnify any user for it. Students (and, for students under 18, their parents or guardians) should confirm the compensation terms with the company before starting work.',
      ],
    },
    {
      id: 'intellectual-property',
      heading: '8. Intellectual Property',
      paragraphs: [
        '8.1 The Platform, including its software, design, text, graphics, logos, trademarks and other materials (other than Your Content and content supplied by companies), is owned by or licensed to 12 Star and protected by U.S. and international intellectual-property laws. We grant you a limited, revocable, non-exclusive, non-transferable licence to use the Platform for its intended purposes in accordance with these Terms. All rights not expressly granted are reserved.',
        '8.2 Copyright complaints. We respect intellectual-property rights and respond to notices that comply with the Digital Millennium Copyright Act. If you believe content on the Platform infringes your copyright, send a written notice to us and we may remove the material and terminate repeat infringers’ accounts in appropriate circumstances. If you believe material was removed by mistake, you may send a counter-notice.',
        '8.3 If you send us feedback or suggestions, we may use them without obligation to you, but we will not publish your personal data or Your Content as part of doing so.',
      ],
    },
    {
      id: 'privacy',
      heading: '9. Privacy',
      paragraphs: [
        '9.1 Our collection and use of personal data is described in our Privacy Policy. We do not sell personal data, show advertising, or use students’ data for advertising. If these Terms and the Privacy Policy conflict on how personal data is handled, the Privacy Policy prevails.',
      ],
    },
    {
      id: 'third-party-services',
      heading: '10. Third-Party Services and Links',
      paragraphs: [
        '10.1 The Platform relies on third-party providers (such as Stripe for payments) and may link to third-party sites. Those parties’ own terms and privacy practices apply to your use of their services, and we are not responsible for their content or conduct, except to the extent the law makes us responsible for our service providers.',
      ],
    },
    {
      id: 'termination',
      heading: '11. Term, Suspension and Termination',
      paragraphs: [
        '11.1 You may close your account at any time from the Settings in the Platform. A parent or guardian may do so for a student under 18. We may suspend or terminate your access if you breach these Terms, if required by law, or to protect the safety and security of users or the Platform, and may discontinue the Platform on reasonable notice.',
        '11.2 On closure, your data will be handled in line with our Privacy Policy. Sections that by their nature should survive (including Sections 5.1, 7.3, 8, 12, 13, 14 and 15) will continue to apply.',
        '11.3 As part of exercising this right, all open projects and any unpaid compensation must be completed first. Before an account can be deleted, you must complete or formally close every open project you are part of and settle any compensation owed for work done, meaning it has been paid in full or otherwise resolved between the student and the company. Because payment is made outside the Platform (see Section 7.3), we may ask the student and the company to confirm that payment has been made. While projects or payment are outstanding, you may ask us to deactivate your account so that it is no longer visible to companies.',
      ],
    },
    {
      id: 'disclaimers',
      heading: '12. Disclaimers',
      paragraphs: [
        '12.1 The Platform is provided “as is” and “as available”. To the fullest extent permitted by law, we disclaim all warranties not expressly stated in these Terms, including implied warranties of merchantability, fitness for a particular purpose and non-infringement, and we do not guarantee that the Platform will be uninterrupted, secure or error-free, or that any project, company or opportunity will meet your expectations. We do not verify or endorse companies or projects beyond the checks described on the Platform, and project suggestions and survey-based matches are generated automatically, and these, the career-pathway information and any mentoring are not professional, career or educational advice. We do not guarantee that any company will pay a student for work done, or pay on time or in full; the company pays the student, outside the Platform.',
        '12.2 Nothing in these Terms excludes or limits any warranty, right or remedy that cannot be excluded or limited under applicable law, including consumer-protection law.',
      ],
    },
    {
      id: 'liability',
      heading: '13. Limitation of Liability and Indemnity',
      paragraphs: [
        '13.1 To the fullest extent permitted by law, 12 Star and its directors, officers, employees and service providers will not be liable for any indirect, incidental, special, consequential or punitive damages, or for loss of profits, data or goodwill, arising from your use of the Platform. Our total liability for any claim relating to the Platform will not exceed the amount you paid us in the month before the claim arose.',
        '13.2 These limits do not apply to liability for fraud, gross negligence, wilful misconduct, death or personal injury caused by our negligence, or any liability that cannot lawfully be limited. Some states do not allow certain limitations, so some of the above may not apply to you. In New Jersey, none of the limitations in Sections 12 and 13 is intended to waive any right that New Jersey or federal law gives you and they apply only to the extent those laws permit.',
        '13.3 Companies and other adult users agree to indemnify 12 Star against third-party claims arising from their breach of these Terms or the law, to the extent permitted by law. This Section 13.3 does not apply to students or to parents and guardians acting on a student’s behalf.',
        '13.4 To the fullest extent permitted by law, 12 Star has no liability to any user for compensation that a company fails to pay, or pays late or in part, and will not indemnify, reimburse or compensate any user for it. This does not affect any right a user has against the company.',
      ],
    },
    {
      id: 'governing-law',
      heading: '14. Governing Law and Disputes',
      paragraphs: [
        '14.1 These Terms shall be governed by and construed in accordance with the laws of the State of New Jersey and applicable federal laws of the United States, without regard to conflict-of-law principles. Any disputes arising under these Terms shall be subject to the jurisdiction of the competent courts of New Jersey, except where applicable law provides otherwise.',
        '14.2 Before starting a formal claim, contact us and give us 30 days to resolve the matter through negotiation. Nothing in these Terms prevents you from complaining to, or cooperating with, any government agency, including the New Jersey Attorney General or Division of Consumer Affairs or the U.S. Federal Trade Commission.',
        '14.3 A minor’s right to disaffirm a contract under applicable law is not affected by these Terms.',
      ],
    },
    {
      id: 'general',
      heading: '15. General',
      paragraphs: [
        '15.1 Changes: We may update these Terms. We will post the revised version with a new “Last Update” date and give you, and parents and guardians of students under 18, reasonable advance notice of material changes. Where the law requires, we will seek your fresh acceptance. Continued use after the effective date of a change means you accept it, unless the law requires otherwise. Previous versions are available on request.',
        '15.2 Entire agreement and severability: These Terms and the Privacy Policy are the entire agreement between you and us about the Platform. If a provision is found unenforceable, the remaining provisions stay in effect, and the unenforceable provision will be applied to the maximum extent the law permits. Our failure to enforce a right is not a waiver of it.',
        '15.3 Assignment: You may not transfer your rights under these Terms without our consent. We may assign ours in a merger, acquisition or sale of assets, with notice to you as described in the Privacy Policy.',
        '15.4 Electronic communications: You agree that we may give you notices and records electronically, including by email and on the Platform, in accordance with the federal E-SIGN Act and the New Jersey Uniform Electronic Transactions Act. For students under 18, important notices will also be sent to the parent or guardian.',
        '15.5 Contact: Questions about these Terms can be sent to privacy@12starlearning.com.',
      ],
    },
  ],
}
