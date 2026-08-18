# BrandPitch AI — Base44 Migration Checklist

Use this as the working checklist for completing the move away from Base44.

## Completed

- [x] Eject the BrandPitch AI source and resources from Base44.
- [x] Preserve the exported Base44 schemas, functions, Gmail connector config, and logo locally.
- [x] Set up Supabase Auth with email/password and a Google SSO button in the UI.
- [x] Allow the local preview URL in Supabase Auth redirect settings.
- [x] Create Supabase tables for creator profiles, templates, saved emails, sent emails, and user roles.
- [x] Apply owner-based RLS policies to user data and attachments.
- [x] Replace Base44 data calls with Supabase client calls.
- [x] Create private Supabase Storage for attachments.
- [x] Deploy the JWT-protected `generate-pitch` Supabase Edge Function.
- [x] Configure the `OPENAI_API_KEY` Supabase secret and verify live AI pitch generation.
- [x] Remove Base44 runtime dependencies, Vite plugin, client bootstrap, environment variable, and remote logo reference.
- [x] Export and archive Base44 records in `migration-archive/base44-records.json`.
- [x] Import 2 creator profiles, 7 templates, 1 saved email, and 29 sent emails into Supabase.
- [x] Set Chantal Estevez as the primary imported creator profile.
- [x] Verify the production build succeeds.

## Remaining work

### 1. Activate AI generation

- [x] Create or locate an OpenAI API key.
- [x] Store it as the `OPENAI_API_KEY` Supabase secret.
- [x] Confirm the deployed function returns a structured subject and body.
- [x] Test a generated pitch in the signed-in preview.
- [x] Confirm generated subject/body are saved and displayed correctly.

Success: a signed-in user can generate a structured outreach email without any Base44 request.

### 2. Configure Google SSO

- [x] Create a Google OAuth Web application in Google Cloud.
- [x] Add `http://127.0.0.1:5173` as an authorized JavaScript origin for local development.
- [x] Add Supabase's Google callback URL as an authorized redirect URI.
- [x] Add the Google Client ID and Client Secret in Supabase Auth → Google provider.
- [x] Test **Continue with Google** from the local preview.

Success: a new or returning user can sign in and land back in BrandPitch AI.

### 3. Reconnect Gmail sending

- [x] Use one dedicated BrandPitch mailbox for sending.
- [x] Create the matching Google OAuth credentials and consent screen.
- [x] Add the required Gmail secrets to Supabase.
- [x] Deploy the `send-pitch-email` Supabase Edge Function.
- [x] Test a send to a controlled recipient with one attachment.
- [x] Verify the sent-email record is created in Supabase.

Success: an authenticated user can send a pitch through Gmail and see it in Sent Emails.

### 4. Move legacy attachments to Supabase Storage

- [x] Download every attachment referenced by the Base44 export.
- [x] Upload each file to the private `attachments` Supabase bucket.
- [x] Replace the legacy Base44 URLs in imported templates and emails with Supabase storage paths.
- [x] Verify signed attachment download links work for the account owner.

Success: no saved record references `base44.app` or `media.base44.com`.

### 5. End-to-end quality check

- [x] Test email/password sign-up and sign-in.
- [x] Test Google SSO.
- [x] Test profile editing, template management, saved emails, sent-email history, and attachment uploads.
- [x] Test AI generation and Gmail delivery.
- [x] Run the production build.
- [x] Re-run Supabase security advisors and resolve actionable findings available on the current plan.

Note: Supabase's leaked-password protection requires a Pro plan. The remaining GraphQL notices are expected because authenticated users need table access; owner-based RLS restricts each account to its own data.

Success: all core flows work in the preview with no Base44 network requests.

### 6. Deploy the independent app

- [ ] Choose a hosting provider and production domain.
- [ ] Add production environment variables and Supabase redirect URLs.
- [ ] Update Google OAuth origins and redirect URIs for the production domain.
- [ ] Deploy and repeat the end-to-end quality check.

Success: BrandPitch AI is live and operates independently of Base44.
