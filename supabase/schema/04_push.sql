-- =====================================================================
--  Engine · part 4 (v6): Web Push notifications for the team
--  Recovered from the live C Plus database (migration "v6_push_notifications").
--  VAPID keys and the hook secret live in Supabase Vault; the notify Edge Function
--  creates the VAPID keys on first run (push_set_keys). Safe to re-run.
-- =====================================================================
create table if not exists public.push_subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  lang text not null default 'es',
  user_agent text,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions(user_id);
alter table public.push_subscriptions enable row level security;
drop policy if exists push_own_insert on public.push_subscriptions;
drop policy if exists push_own_select on public.push_subscriptions;
drop policy if exists push_own_update on public.push_subscriptions;
drop policy if exists push_own_delete on public.push_subscriptions;
create policy push_own_insert on public.push_subscriptions for insert to authenticated with check (user_id = auth.uid());
create policy push_own_select on public.push_subscriptions for select to authenticated using (user_id = auth.uid());
create policy push_own_update on public.push_subscriptions for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy push_own_delete on public.push_subscriptions for delete to authenticated using (user_id = auth.uid());
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- Secrets live in Vault. The hook secret is generated here and never leaves the database.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'notify_hook') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'notify_hook', 'DB trigger -> notify function');
  end if;
end $$;

create or replace function private.secret(n text) returns text language sql security definer set search_path = '' stable as
$$ select decrypted_secret from vault.decrypted_secrets where name = n limit 1 $$;
revoke all on function private.secret(text) from public, anon, authenticated;

-- Called only by the notify Edge Function (service role)
create or replace function public.push_config() returns json language plpgsql security definer set search_path = '' as $$
begin
  return json_build_object('hook', private.secret('notify_hook'), 'pub', private.secret('vapid_public'), 'priv', private.secret('vapid_private'));
end $$;
create or replace function public.push_set_keys(pub text, priv text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if private.secret('vapid_private') is not null then return; end if;
  perform vault.create_secret(priv, 'vapid_private', 'Web push private key');
  perform vault.create_secret(pub, 'vapid_public', 'Web push public key');
end $$;
revoke all on function public.push_config(), public.push_set_keys(text, text) from public, anon, authenticated;
grant execute on function public.push_config(), public.push_set_keys(text, text) to service_role;

-- Public key for the browser (safe to expose)
create or replace function public.push_public_key() returns text language sql security definer set search_path = '' stable as
$$ select private.secret('vapid_public') $$;
revoke all on function public.push_public_key() from public, anon;
grant execute on function public.push_public_key() to authenticated;

-- Queue a notification: recipients are team user ids; the actor is never notified about their own action
create or replace function private.notify(recipients uuid[], kind text, pid uuid, es_title text, es_body text, en_title text, en_body text)
returns void language plpgsql security definer set search_path = '' as $$
declare r uuid[];
begin
  select coalesce(array_agg(distinct u), '{}') into r from unnest(recipients) u
   where u is not null and u is distinct from auth.uid()
     and exists (select 1 from public.team t where t.user_id = u and t.active);
  if cardinality(r) = 0 or not exists (select 1 from public.push_subscriptions s where s.user_id = any(r)) then return; end if;
  perform net.http_post(
    url := '{{SUPABASE_URL}}/functions/v1/notify',
    headers := jsonb_build_object('content-type', 'application/json', 'x-hook', private.secret('notify_hook')),
    body := jsonb_build_object('users', to_jsonb(r), 'kind', kind,
      'url', 'admin.html' || case when pid is null then '' else '#' || pid::text end,
      'tag', kind || coalesce('-' || pid::text, ''),
      'es', jsonb_build_object('title', es_title, 'body', es_body),
      'en', jsonb_build_object('title', en_title, 'body', en_body)));
exception when others then
  raise warning 'notify failed: %', sqlerrm;   -- never block the user's save
end $$;
revoke all on function private.notify(uuid[], text, uuid, text, text, text, text) from public, anon, authenticated;

create or replace function private.staff_ids() returns uuid[] language sql security definer set search_path = '' stable as
$$ select coalesce(array_agg(user_id), '{}') from public.team where active and role in ('admin','manager') $$;

-- 1) Project received for review, 2) contractor assigned / added to crew
create or replace function private.trg_projects() returns trigger language plpgsql security definer set search_path = '' as $$
declare added uuid[];
begin
  if new.review_status = 'review' and (tg_op = 'INSERT' or old.review_status is distinct from 'review') then
    perform private.notify(private.staff_ids(), 'review', new.id,
      'Proyecto para revisar', coalesce(nullif(new.title,''),'Proyecto') || coalesce(' · ' || nullif(new.source_company,''), '') || ' · ' || to_char(coalesce(new.contract_amount,0), 'FM$999,999,990'),
      'Project to review', coalesce(nullif(new.title,''),'Project') || coalesce(' · ' || nullif(new.source_company,''), '') || ' · ' || to_char(coalesce(new.contract_amount,0), 'FM$999,999,990'));
  end if;
  if tg_op = 'UPDATE' and new.review_status = 'approved' and old.review_status = 'review' then
    perform private.notify(private.staff_ids() || array[new.assigned_to] || coalesce(new.crew,'{}'), 'approved', new.id,
      'Proyecto aprobado', coalesce(new.title,''), 'Project approved', coalesce(new.title,''));
  end if;
  if new.review_status = 'approved' then
    added := array(select u from unnest(array[new.assigned_to] || coalesce(new.crew,'{}')) u
                   where u is not null and (tg_op = 'INSERT' or old.review_status <> 'approved'
                     or not (u = any(array[old.assigned_to] || coalesce(old.crew,'{}')))));
    if cardinality(added) > 0 then
      perform private.notify(added, 'assigned', new.id, 'Te asignaron un proyecto', coalesce(new.title,'') || coalesce(' · ' || nullif(new.address,''), ''),
        'New project assigned to you', coalesce(new.title,'') || coalesce(' · ' || nullif(new.address,''), ''));
    end if;
  end if;
  return new;
end $$;
drop trigger if exists notify_projects on public.projects;
create trigger notify_projects after insert or update of review_status, assigned_to, crew on public.projects for each row execute function private.trg_projects();

-- 3) Budget category crosses 90% or 100%
create or replace function private.trg_expenses() returns trigger language plpgsql security definer set search_path = '' as $$
declare cap numeric; cat text; total numeric; before numeric; ttl text; lvl int;
begin
  if new.budget_id is null or new.project_id is null then return new; end if;
  select amount, category into cap, cat from public.budget where id = new.budget_id;
  if coalesce(cap,0) <= 0 then return new; end if;
  select coalesce(sum(amount),0) into total from public.expenses where budget_id = new.budget_id;
  before := total - new.amount + case when tg_op = 'UPDATE' and old.budget_id = new.budget_id then old.amount else 0 end;
  lvl := case when total > cap and before <= cap then 100 when total >= cap*0.9 and before < cap*0.9 then 90 else 0 end;
  if lvl = 0 then return new; end if;
  select title into ttl from public.projects where id = new.project_id;
  perform private.notify(private.staff_ids(), 'budget', new.project_id,
    case lvl when 100 then 'Presupuesto rebasado' else 'Presupuesto al 90%' end,
    coalesce(ttl,'') || ' · ' || cat || ': ' || to_char(total,'FM$999,999,990') || ' de ' || to_char(cap,'FM$999,999,990'),
    case lvl when 100 then 'Over budget' else 'Budget at 90%' end,
    coalesce(ttl,'') || ' · ' || cat || ': ' || to_char(total,'FM$999,999,990') || ' of ' || to_char(cap,'FM$999,999,990'));
  return new;
end $$;
drop trigger if exists notify_expenses on public.expenses;
create trigger notify_expenses after insert or update of amount, budget_id on public.expenses for each row execute function private.trg_expenses();

-- 4) Client message
create or replace function private.trg_comments() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.author <> 'client' then return new; end if;
  perform private.notify(private.staff_ids(), 'msg', new.project_id,
    'Mensaje de ' || coalesce(nullif(new.name,''), 'cliente'), left(new.body, 140),
    'Message from ' || coalesce(nullif(new.name,''), 'client'), left(new.body, 140));
  return new;
end $$;
drop trigger if exists notify_comments on public.comments;
create trigger notify_comments after insert on public.comments for each row execute function private.trg_comments();

-- 5) Task assigned
create or replace function private.trg_tasks() returns trigger language plpgsql security definer set search_path = '' as $$
declare ttl text;
begin
  if new.assigned_to is null or (tg_op = 'UPDATE' and old.assigned_to is not distinct from new.assigned_to) then return new; end if;
  select title into ttl from public.projects where id = new.project_id;
  perform private.notify(array[new.assigned_to], 'task', new.project_id, 'Tarea nueva', new.title || ' · ' || coalesce(ttl,''), 'New task', new.title || ' · ' || coalesce(ttl,''));
  return new;
end $$;
drop trigger if exists notify_tasks on public.tasks;
create trigger notify_tasks after insert or update of assigned_to on public.tasks for each row execute function private.trg_tasks();

-- 6) Quote request from the website
create or replace function private.trg_leads() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform private.notify(private.staff_ids(), 'lead', null, 'Nueva solicitud de cotización', coalesce(new.name,'') || coalesce(' · ' || nullif(new.service,''), '') || coalesce(' · ' || nullif(new.city,''), ''),
    'New quote request', coalesce(new.name,'') || coalesce(' · ' || nullif(new.service,''), '') || coalesce(' · ' || nullif(new.city,''), ''));
  return new;
end $$;
drop trigger if exists notify_leads on public.leads;
create trigger notify_leads after insert on public.leads for each row execute function private.trg_leads();

-- 7) Daily log from the field
create or replace function private.trg_logs() returns trigger language plpgsql security definer set search_path = '' as $$
declare ttl text;
begin
  select title into ttl from public.projects where id = new.project_id;
  perform private.notify(private.staff_ids(), 'log', new.project_id, 'Bitácora: ' || coalesce(ttl,''), left(coalesce(new.by_name || ': ', '') || coalesce(new.work_done,''), 140),
    'Daily log: ' || coalesce(ttl,''), left(coalesce(new.by_name || ': ', '') || coalesce(new.work_done,''), 140));
  return new;
end $$;
drop trigger if exists notify_logs on public.daily_logs;
create trigger notify_logs after insert on public.daily_logs for each row execute function private.trg_logs();

-- Test button: a signed-in team member sends a test notification to their own devices
-- (recovered from migration "v6_push_test")
create or replace function public.push_test() returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.team where user_id = auth.uid() and active) then raise exception 'not on the team'; end if;
  perform net.http_post(
    url := '{{SUPABASE_URL}}/functions/v1/notify',
    headers := jsonb_build_object('content-type', 'application/json', 'x-hook', private.secret('notify_hook')),
    body := jsonb_build_object('users', jsonb_build_array(auth.uid()), 'url', 'admin.html', 'tag', 'test',
      'es', jsonb_build_object('title', 'HD Painting', 'body', 'Las notificaciones funcionan en este dispositivo.'),
      'en', jsonb_build_object('title', 'HD Painting', 'body', 'Notifications work on this device.')));
end $$;
revoke all on function public.push_test() from public, anon;
grant execute on function public.push_test() to authenticated;
