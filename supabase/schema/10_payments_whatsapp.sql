-- =====================================================================
-- 10: payments v2 and a separate WhatsApp number (Dec 2026, same as Sonec v11)
--  1. Each payment can say which stage it pays (milestone_id), how it was paid (method),
--     how much went to materials and to labor, and where its saved PDF receipt is (receipt_file).
--     A payment smaller than its stage leaves the stage "partly paid".
--  2. settings.whatsapp: WhatsApp-only number. settings.phone stays the number to call.
--  3. client_project returns contact.whatsapp and, per payment, its stage and method.
--     The client never sees the materials/labor split or the receipt path.
-- Run after 01..09. Safe to run twice.
-- =====================================================================

alter table payments add column if not exists milestone_id uuid references milestones on delete set null;
alter table payments add column if not exists method text default '';
alter table payments add column if not exists material_amount numeric default 0;
alter table payments add column if not exists labor_amount numeric default 0;
alter table payments add column if not exists receipt_file text default '';
create index if not exists payments_milestone_idx on payments (milestone_id);

do $$ begin
  alter table payments add constraint payments_split_ok check (material_amount >= 0 and labor_amount >= 0 and material_amount + labor_amount <= amount + 0.01);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table payments add constraint payments_method_len check (length(method) <= 40);
exception when duplicate_object then null; end $$;
-- the receipt must live in this project's own folder of the private docs bucket
do $$ begin
  alter table payments add constraint payments_receipt_path check (receipt_file = '' or receipt_file like project_id::text || '/%');
exception when duplicate_object then null; end $$;

alter table settings add column if not exists whatsapp text default '';

create or replace function client_project(tok text)
returns json language plpgsql security definer set search_path = public as $$
declare p projects; r json;
begin
  select * into p from projects where client_token = tok;
  if p.id is null then return null; end if;
  select json_build_object(
    'project', json_build_object('id', p.id, 'client_name', p.client_name, 'title', p.title, 'details', p.details, 'service', p.service,
       'address', p.address, 'start_date', p.start_date, 'end_date', p.end_date,
       'status', p.status, 'tax_rate', p.tax_rate),
    'contact', (select json_build_object('company', s.company, 'name', s.contact_name, 'phone', s.phone, 'whatsapp', s.whatsapp, 'email', s.email,
                'legal_name', s.legal_name, 'license_no', s.license_no, 'address', s.address)
                from settings s where s.owner = p.owner),
    'items', coalesce((select json_agg(i order by i.sort, i.description) from (select id, kind, description, qty, price, sort from items where project_id = p.id) i), '[]'),
    'materials', coalesce((select json_agg(m order by m.sort, m.name) from (select id, name, qty, unit, purchased, purchased_on, sort from materials where project_id = p.id) m), '[]'),
    'steps', coalesce((select json_agg(s order by s.sort, s.due_date) from (select id, title, done, due_date, sort from steps where project_id = p.id) s), '[]'),
    'updates', coalesce((select json_agg(u order by u.created_at desc) from (select id, body, photos, created_at from updates where project_id = p.id) u), '[]'),
    'photos', coalesce((select json_agg(x order by x.taken_at desc) from (select id, path, caption, kind, taken_at from photos where project_id = p.id and shared) x), '[]'),
    'payments', coalesce((select json_agg(x order by x.paid_on) from (select id, paid_on, note, amount, milestone_id, method from payments where project_id = p.id) x), '[]'),
    'milestones', coalesce((select json_agg(x order by x.sort) from (select id, label, amount, sort from milestones where project_id = p.id) x), '[]'),
    'change_orders', coalesce((select json_agg(x order by x.created_at desc) from (select id, title, details, kind, amount, status, decided_by, decided_at, created_at from change_orders where project_id = p.id and status <> 'draft') x), '[]'),
    'comments', coalesce((select json_agg(x order by x.created_at) from (select id, author, name, body, created_at from comments where project_id = p.id) x), '[]'),
    'documents', coalesce((select json_agg(x order by x.created_at desc) from (select id, kind, lang, snapshot, total, status, signed_by, signed_on, file, created_at from documents where project_id = p.id and status in ('sent','signed')) x), '[]')
  ) into r;
  return r;
end $$;
revoke all on function client_project(text) from public;
grant execute on function client_project(text) to anon, authenticated;
