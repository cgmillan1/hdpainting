-- =====================================================================
--  Engine · part 2 (v4): photos on the quote form and an email alert per request
--  Recovered from the live C Plus database (migration "lead_photos_and_alerts"),
--  plus the two columns the lead-alert function needs. Safe to re-run.
-- =====================================================================
create extension if not exists pg_net;

alter table leads add column if not exists photos text[] default '{}';
alter table leads add column if not exists notified_at timestamptz;
alter table settings add column if not exists notify_email text default '';

-- private settings no one can read through the API
create table if not exists private_config (key text primary key, value text not null);
alter table private_config enable row level security;
revoke all on private_config from anon, authenticated;
insert into private_config (key, value) values ('hook_secret', encode(extensions.gen_random_bytes(24), 'hex')) on conflict (key) do nothing;

-- photos customers attach to the quote form: private, images only, 8 MB max
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lead_photos', 'lead_photos', false, 8388608, array['image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists app_leadphotos_insert on storage.objects;
drop policy if exists app_leadphotos_staff on storage.objects;
drop policy if exists app_leadphotos_staff_del on storage.objects;
create policy app_leadphotos_insert on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'lead_photos' and name like 'new/%' and array_length(storage.foldername(name), 1) = 2);
create policy app_leadphotos_staff on storage.objects for select to authenticated
  using (bucket_id = 'lead_photos' and public.is_staff());
create policy app_leadphotos_staff_del on storage.objects for delete to authenticated
  using (bucket_id = 'lead_photos' and public.is_staff());

drop function if exists submit_lead(text, text, text, text, text, text, text);
create or replace function submit_lead(who text, tel text, mail text, town text, svc text, msg text, lng text, pics text[] default '{}')
returns void language plpgsql security definer set search_path = public as $$
declare o uuid; p text; clean text[] := '{}';
begin
  o := company_owner();
  if o is null then raise exception 'not configured'; end if;
  if coalesce(trim(who), '') = '' or (coalesce(trim(tel), '') = '' and coalesce(trim(mail), '') = '') then
    raise exception 'invalid';
  end if;
  if (select count(*) from leads where created_at > now() - interval '1 hour') >= 30 then
    raise exception 'too many requests';
  end if;
  foreach p in array coalesce(pics, '{}') loop
    exit when cardinality(clean) >= 5;
    if p like 'new/%' and exists (select 1 from storage.objects s where s.bucket_id = 'lead_photos' and s.name = p) then
      clean := clean || p;
    end if;
  end loop;
  insert into leads (owner, name, phone, email, city, service, message, lang, photos)
  values (o, left(trim(who), 120), left(coalesce(tel, ''), 40), left(coalesce(mail, ''), 160),
          left(coalesce(town, ''), 120), left(coalesce(svc, ''), 80), left(coalesce(msg, ''), 2000),
          case when lng = 'en' then 'en' else 'es' end, clean);
end $$;
revoke all on function submit_lead(text, text, text, text, text, text, text, text[]) from public;
grant execute on function submit_lead(text, text, text, text, text, text, text, text[]) to anon, authenticated;

-- every new quote request calls the lead-alert function, which emails the team
create or replace function public.notify_new_lead() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform net.http_post(
    url := '{{SUPABASE_URL}}/functions/v1/lead-alert',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', (select value from private_config where key = 'hook_secret')),
    body := jsonb_build_object('lead_id', new.id));
  return new;
exception when others then return new;
end $$;
revoke all on function public.notify_new_lead() from public, anon, authenticated;
drop trigger if exists leads_alert on leads;
create trigger leads_alert after insert on leads for each row execute function public.notify_new_lead();
