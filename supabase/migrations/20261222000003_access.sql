-- Yetkiler: önce her şey kapatılır, sonra gereken tek tek açılır.
--   anon          : hiçbir şey
--   authenticated : kart sahibi, yalnızca kendi kayıtları, yalnızca izinli sütunlar
--   service_role  : gizli anahtar, yalnızca `server-only` modüller
-- Yönetici de `authenticated` olduğu için sütun yetkileri ona da uygulanır. Bu yüzden
-- yönetici işlemleri, rol sunucuda denetlendikten sonra service_role ile yapılır.

revoke all on all tables in schema public from public, anon, authenticated, service_role;
revoke all on all sequences in schema public from public, anon, authenticated, service_role;
revoke all on all functions in schema public from public, anon, authenticated, service_role;
revoke all on schema private from public, anon, authenticated;

-- Sonradan eklenecek tablolar da kapalı doğsun.
alter default privileges in schema public revoke all on tables from anon, authenticated, service_role;
alter default privileges in schema public revoke all on sequences from anon, authenticated, service_role;
alter default privileges in schema public revoke all on functions from anon, authenticated, service_role;
alter default privileges revoke execute on functions from public;

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_blocks enable row level security;
alter table public.cards enable row level security;
alter table public.scans enable row level security;
alter table public.leads enable row level security;
alter table public.bank_accounts enable row level security;
alter table public.slug_history enable row level security;
alter table public.rate_limits enable row level security;
alter table private.credential_changes enable row level security;

-- service_role ---------------------------------------------------------------

grant select, insert, update, delete on
  public.organizations, public.profiles, public.profile_blocks, public.cards,
  public.scans, public.leads, public.slug_history, public.rate_limits
  to service_role;
-- IBAN kaydı gizli anahtarla bile silinemez.
grant select, insert, update on public.bank_accounts to service_role;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;

-- organizations: bağlı olduğu ofisi okur --------------------------------------

grant select on public.organizations to authenticated;
create policy "Kart sahibi kendi ofisini okur" on public.organizations
  for select to authenticated
  using (id in (select p.organization_id from public.profiles p where p.owner_id = (select auth.uid())));

-- profiles: sector, owner_id, organization_id, slug, is_published, iban_locked_at yönetimde ---

grant select on public.profiles to authenticated;
grant update (palette, full_name, title, company, phone, whatsapp, whatsapp_message, email)
  on public.profiles to authenticated;
create policy "Kart sahibi kendi profilini okur" on public.profiles
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "Kart sahibi kendi profilini düzenler" on public.profiles
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

-- profile_blocks: flagged_terms yazılamaz --------------------------------------

grant select, delete on public.profile_blocks to authenticated;
grant insert (profile_id, type, position, is_visible, data, schema_version)
  on public.profile_blocks to authenticated;
grant update (position, is_visible, data, schema_version) on public.profile_blocks to authenticated;
create policy "Kart sahibi kendi bloklarını yönetir" on public.profile_blocks
  for all to authenticated
  using (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())))
  with check (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())));

-- scans: visitor_hash ve card_id gösterilmez -----------------------------------

grant select (id, profile_id, source, device, created_at) on public.scans to authenticated;
create policy "Kart sahibi kendi okutmalarını görür" on public.scans
  for select to authenticated
  using (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())));

-- leads: okur, "arandı" işaretler, siler. Ekleme yalnızca sunucudan. -------------

grant select, delete on public.leads to authenticated;
grant update (status) on public.leads to authenticated;
create policy "Kart sahibi kendi numaralarını yönetir" on public.leads
  for all to authenticated
  using (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())))
  with check (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())));

-- bank_accounts: okur ve pasifleştirir ------------------------------------------
-- INSERT bilerek verilmedi: oturumu çalan biri API'yi doğrudan çağırıp şifre sorusunu
-- atlayabilirdi. Ekleme, şifreyi doğrulayan server action içinden service_role ile yapılır.

grant select on public.bank_accounts to authenticated;
grant update (is_active) on public.bank_accounts to authenticated;
create policy "Kart sahibi kendi IBAN kayıtlarını okur" on public.bank_accounts
  for select to authenticated
  using (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())));
create policy "Kart sahibi kendi IBAN kaydını pasifleştirir" on public.bank_accounts
  for update to authenticated
  using (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())))
  with check (not is_active
    and profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())));

-- cards, slug_history, rate_limits: politika yok, kart sahibine tamamen kapalı.
