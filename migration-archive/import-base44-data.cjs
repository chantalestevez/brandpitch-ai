const fs = require('fs');

const data = JSON.parse(fs.readFileSync('migration-archive/base44-records.json', 'utf8'));
const userId = '7c0d8c93-fd80-4d78-bd06-2e872a1f36db';
const b64 = (rows) => Buffer.from(JSON.stringify(rows), 'utf8').toString('base64');
const records = (rows, definition) => `jsonb_to_recordset(convert_from(decode('${b64(rows)}', 'base64'), 'UTF8')::jsonb) as x(${definition})`;

const profiles = data.CreatorProfile.map((r) => ({
  first_name: r.first_name, last_name: r.last_name || null, niche: r.niche,
  audience_description: r.audience_description || null, location: r.location || null,
  instagram: r.instagram || null, tiktok: r.tiktok || null, youtube: r.youtube || null,
  twitter: r.twitter || null, website: r.website || null, contact_email: r.contact_email || null,
  phone: r.phone || null, signature: r.signature || null,
  is_primary: r.contact_email === 'chantalestevez@gmail.com' || r.first_name === 'Chantal',
  created_at: r.created_date, updated_at: r.updated_date,
}));

const templates = data.Template.map((r) => ({
  name: r.name, subject: r.subject, body: r.body, tone: r.tone || 'friendly',
  campaign_idea: r.campaign_idea || null, attachments: r.attachments || [],
  created_at: r.created_date, updated_at: r.updated_date,
}));

const saved = data.SavedEmail.map((r) => ({
  brand_name: r.brand_name, recipient_email: r.recipient_email || null, campaign_idea: r.campaign_idea || null,
  tone: r.tone || 'friendly', email_subject: r.email_subject || null, email_body: r.email_body,
  creator_name: r.creator_name || null, creator_niche: r.creator_niche || null,
  attachments: r.attachments || [], created_at: r.created_date, updated_at: r.updated_date,
}));

const sent = data.SentEmail.map((r) => ({
  brand_name: r.brand_name || 'Unknown Brand', recipient_email: r.recipient_email,
  email_subject: r.email_subject, email_body: r.email_body, tone: r.tone || 'friendly',
  creator_name: r.creator_name || null, creator_niche: r.creator_niche || null,
  campaign_idea: r.campaign_idea || null, delivery_status: r.delivery_status || 'sent',
  attachments: r.attachments || [], created_at: r.created_date, updated_at: r.updated_date,
}));

const sql = `begin;
insert into public.creator_profiles (user_id, first_name, last_name, niche, audience_description, location, instagram, tiktok, youtube, twitter, website, contact_email, phone, signature, is_primary, created_at, updated_at)
select '${userId}'::uuid, first_name, last_name, niche, audience_description, location, instagram, tiktok, youtube, twitter, website, contact_email, phone, signature, is_primary, created_at, updated_at
from ${records(profiles, 'first_name text, last_name text, niche text, audience_description text, location text, instagram text, tiktok text, youtube text, twitter text, website text, contact_email text, phone text, signature text, is_primary boolean, created_at timestamptz, updated_at timestamptz')};
insert into public.email_templates (user_id, name, subject, body, tone, campaign_idea, attachments, created_at, updated_at)
select '${userId}'::uuid, name, subject, body, tone, campaign_idea, attachments, created_at, updated_at
from ${records(templates, 'name text, subject text, body text, tone text, campaign_idea text, attachments jsonb, created_at timestamptz, updated_at timestamptz')};
insert into public.saved_emails (user_id, brand_name, recipient_email, campaign_idea, tone, email_subject, email_body, creator_name, creator_niche, attachments, created_at, updated_at)
select '${userId}'::uuid, brand_name, recipient_email, campaign_idea, tone, email_subject, email_body, creator_name, creator_niche, attachments, created_at, updated_at
from ${records(saved, 'brand_name text, recipient_email text, campaign_idea text, tone text, email_subject text, email_body text, creator_name text, creator_niche text, attachments jsonb, created_at timestamptz, updated_at timestamptz')};
insert into public.sent_emails (user_id, brand_name, recipient_email, email_subject, email_body, tone, creator_name, creator_niche, campaign_idea, delivery_status, attachments, created_at, updated_at)
select '${userId}'::uuid, brand_name, recipient_email, email_subject, email_body, tone, creator_name, creator_niche, campaign_idea, delivery_status, attachments, created_at, updated_at
from ${records(sent, 'brand_name text, recipient_email text, email_subject text, email_body text, tone text, creator_name text, creator_niche text, campaign_idea text, delivery_status text, attachments jsonb, created_at timestamptz, updated_at timestamptz')};
update public.sent_emails set saved_email_id = (select id from public.saved_emails where user_id = '${userId}'::uuid and brand_name = 'Monos 2' limit 1) where user_id = '${userId}'::uuid and brand_name = 'Monos 2' and saved_email_id is null;
commit;`;

process.stdout.write(sql);
