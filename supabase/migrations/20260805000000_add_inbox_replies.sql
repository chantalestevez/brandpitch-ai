alter table public.sent_emails
  add column if not exists gmail_message_id text,
  add column if not exists gmail_thread_id text;

create unique index if not exists sent_emails_gmail_message_id_idx
  on public.sent_emails (gmail_message_id) where gmail_message_id is not null;
create index if not exists sent_emails_gmail_thread_id_idx
  on public.sent_emails (gmail_thread_id) where gmail_thread_id is not null;

create table if not exists public.inbox_replies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sent_email_id uuid not null references public.sent_emails(id) on delete cascade,
  gmail_message_id text not null unique,
  gmail_thread_id text,
  from_email text not null,
  from_name text,
  subject text not null,
  snippet text,
  body_text text not null default '',
  received_at timestamptz not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inbox_replies_user_received_idx
  on public.inbox_replies (user_id, received_at desc);
create index if not exists inbox_replies_sent_email_idx
  on public.inbox_replies (sent_email_id);

alter table public.inbox_replies enable row level security;

create policy "Users can read their attributed replies"
on public.inbox_replies for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can update their attributed replies"
on public.inbox_replies for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

grant select, update on public.inbox_replies to authenticated;
revoke all on public.inbox_replies from anon;
