# BrandPitch AI — Product Requirements Document

**Version:** 1.0  
**Product stage:** Beta / pre-production deployment  
**Document status:** Current-state specification  
**Last updated:** August 11, 2026  
**Source of truth:** Current BrandPitch application and `MIGRATION_CHECKLIST.md`

## 1. Product summary

BrandPitch AI is a creator-outreach web application that helps content creators write personalized brand partnership pitches, edit and reuse outreach content, send pitches through a dedicated BrandPitch Gmail mailbox, and track both sent messages and attributable replies.

Version 1 replaces the former Base44 runtime with an independent React and Supabase architecture. All core workflows are functional in the authenticated preview. Production hosting and production-domain configuration remain the final release steps.

## 2. Problem statement

Creators spend significant time researching how to approach brands, rewriting similar cold emails, managing media-kit attachments, and tracking outreach across disconnected tools. Generic outreach also underperforms when it does not reflect a creator's niche, audience, voice, or collaboration idea.

BrandPitch AI V1 addresses this by providing one guided workflow to:

1. Capture reusable creator context.
2. Generate a concise, tailored pitch with AI.
3. Edit, address, and attach supporting files to the message.
4. Send the pitch without leaving the application.
5. Reuse successful formats and review outreach history.
6. Import replies that can be attributed to an original pitch.

## 3. Product vision and V1 objective

### Vision

Make professional brand outreach fast and approachable for creators, so they can spend less time composing cold emails and more time creating and building partnerships.

### V1 objective

Deliver a secure, self-contained outreach workflow in which an authenticated creator can generate, customize, send, organize, and track brand pitches without any dependency on Base44.

### V1 release condition

The core product is functionally complete in preview. V1 is ready for public release when the independent app is deployed to a selected hosting provider and the production domain, environment variables, Supabase redirects, and Google OAuth origins are configured and revalidated end to end.

## 4. Target users

### Primary user: independent content creator

A creator or influencer who pitches brands for sponsorships, gifted collaborations, affiliate partnerships, campaigns, or other commercial opportunities. They need professional messaging but may not have a manager or dedicated sales support.

### User needs

- Create a credible pitch quickly.
- Personalize outreach using their actual niche, audience, location, and channels.
- Control the final wording before sending.
- Include a media kit, portfolio, or supporting imagery.
- Reuse effective pitch structures.
- Know what was sent, to whom, and when.
- See brand replies in the context of the original outreach.

## 5. Scope

### Included in V1

- Public marketing landing page.
- Email/password account creation and sign-in.
- Google single sign-on.
- Authenticated, responsive application shell and navigation.
- Creator profile creation and editing.
- AI-assisted pitch generation.
- Three selectable pitch tones.
- Editable recipient, subject, body, and attachment composition.
- Multiple recipients per send.
- Copy and regenerate actions.
- Template creation, editing, renaming, deletion, and reuse.
- Private attachment upload and owner-authorized download.
- Sending through one centrally configured BrandPitch Gmail mailbox.
- Automatic sent-message record creation.
- Sent-history review and brand-name correction.
- Gmail reply synchronization and attribution to original outreach.
- Reply search and read/unread state.
- Owner-isolated application data using row-level security.
- Product analytics for core generation, template, and sending events.
- Preservation of migrated legacy records and attachments.

### Present but not part of the primary V1 navigation

The codebase contains a Saved Emails workspace that supports listing, editing, copying, deleting, attaching files to, and sending saved drafts. It is retained for migrated data compatibility, but the current primary navigation emphasizes Templates instead and the generation flow does not expose a distinct “Save Email” action. V1 therefore treats Templates as the supported reusable-content workflow and Saved Emails as a legacy-compatible secondary capability.

### Excluded from V1

- A creator connecting and sending from their own Gmail or SMTP account.
- Automated reply polling or push notifications; reply sync is user initiated.
- Replying to brands from the in-app inbox.
- CRM pipelines, deal stages, tasks, reminders, or follow-up automation.
- Brand/contact discovery or email-address verification.
- Campaign performance, open, click, or conversion tracking.
- Team workspaces, shared assets, approvals, or collaboration.
- Subscription billing or usage plans.
- Native mobile applications.
- Production hosting until the deployment checklist is completed.

## 6. Core user journeys

### 6.1 Account access

1. A visitor opens the landing page and reviews the product proposition.
2. The visitor selects Log In, Get Started Free, or Sign In.
3. The visitor signs in with Google or uses email and password.
4. A new email/password user confirms their email when required.
5. An authenticated user is routed to Generate Pitch; an unauthenticated user cannot mount protected pages.
6. The user can log out from the application sidebar.

### 6.2 Creator setup

1. The creator opens Profile.
2. They enter their first name and niche, which are required.
3. They may add last name, audience description, location, contact details, social channels, website, and a custom signature.
4. The app saves one primary profile for the authenticated owner.
5. Future generation requests use relevant profile data to improve personalization, and the signature is appended to generated outreach.

### 6.3 Generate and customize a pitch

1. The creator enters a required brand name.
2. They optionally describe a campaign or collaboration idea.
3. They select Friendly, Professional, or Luxury / Editorial tone.
4. The app submits the prompt and available profile context to the protected AI generation service.
5. The service returns a structured subject and body; the body is targeted to remain below 200 words and must not invent missing creator details.
6. The creator edits the recipients, subject, or body; adds or removes attachments; copies the full message; or regenerates it from the same inputs.
7. The creator may save the current edited version as a reusable template or continue to send.

### 6.4 Send a pitch

1. The creator adds at least one valid recipient and reviews the final message.
2. The creator opens a confirmation dialog showing recipients, subject, and attachments.
3. The app validates the message and sends it through the configured BrandPitch Gmail mailbox.
4. The app displays a success confirmation including the sending mailbox.
5. The system stores a sent-email record with the final content, recipients, pitch metadata, delivery status, Gmail message/thread identifiers, and attachments.

### 6.5 Reuse a template

1. The creator saves an edited generated pitch as a named template.
2. In Templates, they expand a template to edit its subject, body, and attachments.
3. They can rename, save, delete, or choose Use Template.
4. Use Template loads the content into Generate Pitch for further customization and sending.

### 6.6 Track sent outreach and replies

1. The creator reviews Sent Emails in reverse chronological order.
2. They expand a record to see recipients, subject, body, tone, timestamp, and downloadable attachments.
3. They may correct the displayed brand name or delete a history record.
4. In Inbox, they select Check for replies.
5. The system scans recent Gmail inbox messages, imports only previously unseen messages attributable to an outbound pitch, and links each reply to that pitch.
6. The creator can search replies by sender, sender email, subject, or brand; opening a reply marks it read.
7. The reply view shows the response and the associated original outreach.

## 7. Functional requirements

### FR-1 Authentication and session management

- The system shall support email/password sign-up and sign-in through Supabase Auth.
- The system shall support Google OAuth sign-in.
- The system shall preserve and react to authenticated session state.
- The system shall redirect authenticated landing-page visitors to Generate Pitch.
- The system shall redirect unauthenticated access attempts to Landing.
- The system shall support logout and return the user to Landing.

### FR-2 Creator profile

- The system shall allow an authenticated user to create or update one primary creator profile.
- First name and niche shall be required.
- Optional fields shall include last name, audience description, location, contact email, phone, Instagram, TikTok, YouTube, Twitter/X, website, and email signature.
- The generation workflow shall use only supplied creator details and shall still work when no profile exists.
- The system shall warn users without a profile that personalization will be limited.

### FR-3 AI pitch generation

- Brand name and tone shall be required inputs.
- Campaign idea shall be optional; when omitted, the AI may propose a collaboration concept.
- Supported tones shall be Friendly, Professional, and Luxury / Editorial.
- The AI service shall return separate, non-empty `subject` and `body` values in a structured response.
- The prompt shall request concise content below 200 words, clear collaboration intent, and no invented creator details.
- The AI shall omit the sign-off because the application processes and appends creator signature information separately.
- A failed generation shall not erase the user's inputs and shall produce an actionable error message.
- Regeneration shall reuse the most recent brand, campaign idea, and tone.

### FR-4 Email composition

- The generated subject and body shall be editable before saving or sending.
- The composer shall support adding, validating, deduplicating, and removing recipient email addresses.
- The UI shall accept recipients entered individually or pasted with comma, semicolon, or line-break separators.
- The send service shall accept 1–25 valid recipients per message.
- The subject shall not exceed 250 characters and the body shall not exceed 50,000 characters at send time.
- The creator shall be able to copy the current subject and body to the clipboard.

### FR-5 Attachments

- Authenticated users shall be able to upload multiple PDF, PNG, JPG, or JPEG files from the composer.
- Uploaded files shall be stored in a private Supabase Storage bucket under an owner-specific path.
- Persisted records shall store stable private storage paths rather than expiring signed URLs.
- The send service shall include up to 10 attachments and shall only download files whose paths belong to the authenticated user.
- Users shall be able to remove attachments before saving or sending.
- Users shall be able to open or download attachments from supported records using time-limited signed URLs.

### FR-6 Templates

- The creator shall be able to save the current edited subject, body, tone, campaign idea, and attachments as a template.
- The system shall create a default template name using the brand and current date.
- Templates shall be listed newest first.
- The creator shall be able to expand, rename, edit, save, delete, and reuse a template.
- Reusing a template shall load its content and attachments into the generation/composition workspace.

### FR-7 Gmail delivery

- Only an authenticated user shall be able to invoke sending.
- Sending shall occur through one server-configured BrandPitch Gmail identity, not through the user's personal mailbox.
- The system shall generate a properly encoded HTML MIME email with real file attachments.
- The confirmation dialog shall show final recipients, subject, and attachments before send.
- The system shall provide safe, user-facing errors for expired sessions, missing Gmail configuration, invalid input, expired Gmail authorization, rejected delivery, and sent-record persistence failure.
- On successful delivery, the system shall capture Gmail message and thread identifiers for later reply attribution.

### FR-8 Sent-email history

- Each successful send shall create an owner-associated sent-email record.
- The record shall include brand, recipients, final subject and body, tone, creator context, campaign idea, delivery status, Gmail identifiers, attachments, and timestamps.
- Sent records shall be listed newest first and formatted in the viewer's browser timezone.
- The creator shall be able to expand a record, correct its brand name, download attachments, and delete it.

### FR-9 Reply inbox

- An authenticated creator shall be able to initiate a Gmail reply sync.
- Sync shall inspect up to 100 inbox messages from the previous 90 days, excluding messages sent by the BrandPitch mailbox.
- Already imported Gmail message IDs shall not be duplicated.
- Replies shall be attributed primarily by Gmail thread ID, with sender/recipient, normalized subject, and chronological checks as a fallback for eligible legacy records.
- Unattributed Gmail messages shall not appear in the BrandPitch inbox.
- Replies shall show sender name/email, subject, preview/body, received time, read status, associated brand, and original outreach.
- The creator shall be able to search replies and opening an unread reply shall mark it read.

### FR-10 Data isolation and migration compatibility

- Creator profiles, templates, saved emails, sent emails, inbox replies, and attachments shall be owner scoped.
- Postgres row-level security shall prevent authenticated users from reading or changing another user's records.
- Anonymous access to private reply data shall be revoked.
- Legacy Base44 records and attachments imported into Supabase shall remain accessible to their assigned owner.
- No active core flow shall make a Base44 network request or depend on the Base44 runtime.

### FR-11 Navigation and responsive experience

- Authenticated primary navigation shall expose Generate Pitch, Templates, Inbox, Sent, and Profile.
- The app shall provide a persistent desktop sidebar and a mobile menu/header pattern.
- Loading, empty, success, and error states shall be present for data-backed core workflows.
- The UI shall identify the product as BrandPitch Beta and display the signed-in creator identity when available.

### FR-12 Product analytics

- The app shall identify authenticated users to the configured analytics platform.
- The app shall record at minimum pitch generation, template creation/use, and pitch send events.
- Analytics failures shall not block the core outreach workflow.

## 8. Data requirements

| Entity | Purpose | Key information |
|---|---|---|
| User / role | Authentication and authorization identity | Supabase user ID, email, metadata, role |
| Creator profile | Personalization and signature source | Name, niche, audience, location, contact fields, social links, signature, primary flag |
| Email template | Reusable pitch format | Name, subject, body, tone, campaign idea, attachments, owner, timestamps |
| Saved email | Legacy-compatible editable draft | Brand, recipient, campaign, tone, subject, body, creator snapshot, attachments |
| Sent email | Immutable delivery snapshot with limited metadata edits | Final recipients/content, pitch context, status, Gmail IDs, attachments, timestamps |
| Inbox reply | Attributed inbound Gmail message | Original sent-email link, Gmail IDs, sender, subject, body, received time, read state |
| Attachment | Private file reference | Owner-prefixed storage path, original name, MIME type, size |

## 9. Non-functional requirements

### Security and privacy

- AI generation, Gmail send, and Gmail sync services shall run server-side as Supabase Edge Functions.
- OpenAI, Gmail OAuth, and Supabase service credentials shall never be exposed to the browser.
- Sensitive functions shall validate the caller's authenticated Supabase session.
- User data and storage objects shall be protected by owner-based access controls.
- Email headers and attachment filenames shall be sanitized before MIME construction.

### Reliability and integrity

- Successful Gmail delivery and sent-record persistence shall be treated as distinct outcomes; if persistence fails after delivery, the user shall be told that the email was sent but history could not be saved.
- Gmail reply messages shall be deduplicated by message ID.
- Expiring signed attachment URLs shall not be persisted.
- Missing attachments shall not prevent unrelated records from loading.

### Performance and usability

- The UI shall provide immediate loading indicators during authentication, data loading, AI generation, upload, send, and Gmail sync operations.
- Core pages shall be usable on desktop and mobile browser layouts.
- Lists shall load newest records first.
- Dates in Sent and Inbox shall display in the user's browser timezone.

### Maintainability and portability

- The frontend shall build independently with React and Vite.
- Application data, authentication, storage, and protected backend logic shall be hosted in Supabase.
- The app shall not require Base44 packages, plugins, environment variables, or hosted assets at runtime.

## 10. Success criteria and acceptance tests

V1 meets its product requirements when all of the following are true:

1. A new user can sign up with email/password, confirm when required, sign in, and log out.
2. A new or returning user can complete Google sign-in and return to BrandPitch.
3. A signed-out visitor cannot access authenticated product pages or owner data.
4. A creator can save a valid profile and see its information influence a generated pitch.
5. A signed-in creator can generate a structured subject and body with no Base44 request.
6. A creator can edit the generated content, add valid recipients, and attach a supported private file.
7. A creator can save and later edit/reuse a template.
8. A creator can send a controlled pitch through the BrandPitch Gmail mailbox and receive success confirmation.
9. The corresponding sent-email record appears with final content and a working attachment link.
10. A reply to that message can be synchronized, attributed to the original pitch, displayed in Inbox, searched, and marked read.
11. One user cannot access another user's profiles, templates, emails, replies, or attachments.
12. The production build succeeds and no core flow makes a Base44 network request.
13. After deployment, the production domain passes the same authentication, generation, upload, send, history, and reply-sync checks.

## 11. Product success metrics

The current application instruments several core events but does not yet define numeric targets. V1 should establish baselines for:

- **Activation rate:** percentage of registered users who generate their first pitch.
- **Profile completion rate:** percentage of active users with a valid creator profile.
- **Generation success rate:** successful pitch generations divided by generation attempts.
- **Template adoption:** percentage of active creators who create or reuse a template.
- **Send conversion:** percentage of generated pitches that are sent.
- **Delivery success rate:** successful Gmail sends divided by send attempts.
- **Reply rate:** attributable replies divided by sent pitches after an agreed observation window.
- **Time to first send:** median time from registration to first successful send.
- **Repeat usage:** percentage of creators generating or sending again within 7 and 30 days.

Initial numeric targets should be set after beta usage provides a reliable baseline.

## 12. Dependencies and operational configuration

- **Frontend:** React 18, Vite, React Router, TanStack Query, Tailwind CSS.
- **Backend:** Supabase Auth, Postgres, Storage, and Edge Functions.
- **AI:** OpenAI structured generation via the `generate-pitch` function.
- **Email:** Gmail API using centrally managed OAuth credentials and a dedicated BrandPitch mailbox.
- **Analytics:** PostHog when configured.
- **Required production configuration:** Supabase URL/publishable key, OpenAI secret, Gmail sender/OAuth secrets, hosting provider, production domain, Supabase production redirects, and Google OAuth production origins/redirects.

## 13. Known constraints and release risks

- Production deployment is not yet completed; the product is currently validated in preview.
- All users send from the same BrandPitch mailbox. Sender reputation, quota, consent, abuse prevention, and operational access to that mailbox are therefore shared product concerns.
- Reply synchronization is manual and limited to recent Gmail inbox messages; it is not a real-time mailbox.
- The recipient composer permits up to 50 entries in the interface, while the backend allows at most 25 per send. The backend limit is authoritative for V1 and the UI should be aligned before production release.
- The Profile page still labels personal Gmail/SMTP connection as “Coming Soon,” which is correct for user-owned mailboxes even though centralized Gmail sending is active.
- Saved Emails remains in the codebase but is not in primary navigation and has no current first-class draft-save entry point.
- Supabase leaked-password protection is plan dependent. Current row-level policies and available security-advisor findings have otherwise been addressed according to the migration checklist.
- Gmail and OpenAI quotas, credentials, and third-party availability can interrupt core workflows and require operational monitoring.

## 14. Production launch checklist

- Select the hosting provider and production domain.
- Configure production frontend environment variables.
- Add the production site and redirect URLs in Supabase Auth.
- Add the production origin and redirect URI in Google OAuth.
- Deploy the current production build.
- Re-run authentication, profile, generation, templates, attachment, Gmail send, sent-history, reply-sync, and access-control tests on the production domain.
- Resolve the recipient-limit UI mismatch before launch.
- Confirm analytics configuration and establish baseline dashboards for the V1 success metrics.
- Document Gmail mailbox ownership, credential rotation, quota monitoring, and incident recovery.

## 15. Future opportunities beyond V1

- Let creators connect and send from their own email accounts.
- Add verified brand contact discovery and CRM-style relationship tracking.
- Support scheduled sends, follow-up sequences, reminders, and reusable campaign workflows.
- Add in-app reply composition and full conversation threads.
- Add real-time reply ingestion and notifications.
- Add team workspaces, approvals, and shared templates.
- Add engagement analytics and experimentation across subjects, tones, and formats.
- Add plans, billing, quotas, and abuse controls appropriate for public scale.

---

This PRD documents BrandPitch AI Version 1 as represented by the current application and completed migration work. Future behavior should be tracked in a new requirements version rather than silently changing this current-state baseline.
