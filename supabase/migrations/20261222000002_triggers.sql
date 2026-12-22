-- Uygulama kodundan bağımsız, veritabanının kendisinin garanti ettiği kurallar.
-- Hata mesajları sabit kodlardır, uygulama bunları Türkçe metne çevirir.

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger touch_updated_at before update on public.profiles
  for each row execute function private.touch_updated_at();
create trigger touch_updated_at before update on public.profile_blocks
  for each row execute function private.touch_updated_at();

-- Slug: eski adresler saklanır, başkasının eski adresi yeniden kullanılamaz.
create function private.guard_slug() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if exists (
    select 1 from public.slug_history h where h.slug = new.slug and h.profile_id <> new.id
  ) then
    raise exception 'slug_reserved' using errcode = 'unique_violation';
  end if;
  return new;
end $$;

create trigger guard_slug before insert or update of slug on public.profiles
  for each row execute function private.guard_slug();

create function private.record_slug_change() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.slug_history where slug = new.slug;
  insert into public.slug_history (slug, profile_id) values (old.slug, new.id)
    on conflict (slug) do nothing;
  return null;
end $$;

create trigger record_slug_change after update of slug on public.profiles
  for each row when (old.slug is distinct from new.slug)
  execute function private.record_slug_change();

-- Şifre / e-posta değişimi. İlk davetle şifre belirleme (eski şifre boş) sayılmaz.
create function private.record_credential_change() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (coalesce(old.encrypted_password, '') <> ''
      and new.encrypted_password is distinct from old.encrypted_password)
    or (coalesce(old.email, '') <> '' and new.email is distinct from old.email)
  then
    insert into private.credential_changes (user_id, changed_at) values (new.id, now())
      on conflict (user_id) do update set changed_at = excluded.changed_at;
  end if;
  return null;
end $$;

create trigger record_credential_change after update on auth.users
  for each row execute function private.record_credential_change();

-- IBAN kuralları (bölüm 7.2).
create function private.guard_bank_account_insert() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  owner uuid;
  locked_at timestamptz;
begin
  -- for update: aynı anda gelen iki ekleme 2 hesap sınırını aşamasın.
  select p.owner_id, p.iban_locked_at into owner, locked_at
    from public.profiles p where p.id = new.profile_id for update;

  -- IBAN'ı yalnızca profilin sahibi girebilir, yönetici giremez.
  if owner is null or new.created_by is distinct from owner then
    raise exception 'bank_account_not_owner';
  end if;
  if locked_at is not null then
    raise exception 'bank_account_locked';
  end if;
  if exists (
    select 1 from private.credential_changes c
    where c.user_id = owner and c.changed_at > now() - interval '24 hours'
  ) then
    raise exception 'bank_account_cooldown';
  end if;
  if (select count(*) from public.bank_accounts b
      where b.profile_id = new.profile_id and b.is_active) >= 2 then
    raise exception 'bank_account_limit';
  end if;

  new.is_active := true;
  new.created_at := now();
  new.deactivated_at := null;
  return new;
end $$;

create trigger guard_bank_account_insert before insert on public.bank_accounts
  for each row execute function private.guard_bank_account_insert();

create function private.guard_bank_account_update() returns trigger
language plpgsql set search_path = ''
as $$
begin
  -- Tek geçerli değişiklik pasifleştirmedir (ve hesap silinince created_by'ın boşalması).
  if (new.id, new.profile_id, new.iban, new.holder_name, new.bank_name, new.created_at)
       is distinct from
     (old.id, old.profile_id, old.iban, old.holder_name, old.bank_name, old.created_at)
    or (new.created_by is distinct from old.created_by and new.created_by is not null)
    or (new.is_active and not old.is_active)
  then
    raise exception 'bank_account_immutable';
  end if;
  new.deactivated_at := case
    when old.is_active and not new.is_active then now()
    else old.deactivated_at
  end;
  return new;
end $$;

create trigger guard_bank_account_update before update on public.bank_accounts
  for each row execute function private.guard_bank_account_update();

-- Profil başka birine geçerse (ya da sahibinin hesabı silinirse) eski kişinin IBAN'ı yayında kalmasın.
create function private.deactivate_bank_accounts() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.bank_accounts set is_active = false
    where profile_id = new.id and is_active;
  return null;
end $$;

create trigger deactivate_bank_accounts after update of owner_id on public.profiles
  for each row when (old.owner_id is not null and old.owner_id is distinct from new.owner_id)
  execute function private.deactivate_bank_accounts();

-- Sayacı bir artırır, sınır aşılmadıysa true döner.
create function public.consume_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql set search_path = ''
as $$
declare
  current_hits integer;
begin
  delete from public.rate_limits where key in (
    select r.key from public.rate_limits r
    where r.expires_at < now() - interval '1 hour'
    limit 20 for update skip locked
  );

  insert into public.rate_limits as r (key, hits, expires_at)
    values (p_key, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update set
    hits = case when r.expires_at <= now() then 1 else r.hits + 1 end,
    expires_at = case when r.expires_at <= now() then excluded.expires_at else r.expires_at end
  returning r.hits into current_hits;

  return current_hits <= p_limit;
end $$;
