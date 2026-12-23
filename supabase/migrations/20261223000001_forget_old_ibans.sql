-- Eski IBAN saklanmaz (SPEC, bölüm 12): kaldırılan ya da değiştirilen kayıt gerçekten silinir.
-- Böylece profil de bütünüyle silinebilir.

delete from public.bank_accounts where not is_active;

drop policy "Kart sahibi kendi IBAN kaydını pasifleştirir" on public.bank_accounts;
drop trigger guard_bank_account_update on public.bank_accounts;
drop function private.guard_bank_account_update();
drop trigger deactivate_bank_accounts on public.profiles;
drop function private.deactivate_bank_accounts();

alter table public.bank_accounts
  drop column is_active,
  drop column deactivated_at,
  drop constraint bank_accounts_profile_id_fkey,
  add constraint bank_accounts_profile_id_fkey
    foreign key (profile_id) references public.profiles (id) on delete cascade,
  drop constraint bank_accounts_created_by_fkey,
  add constraint bank_accounts_created_by_fkey
    foreign key (created_by) references auth.users (id) on delete cascade;

-- Kayıt hiç güncellenemez, değişiklik yeni kayıttır. Silmeyi yalnızca sahibi yapar.
revoke update on public.bank_accounts from authenticated, service_role;
grant delete on public.bank_accounts to authenticated;
create policy "Kart sahibi kendi IBAN kaydını siler" on public.bank_accounts
  for delete to authenticated
  using (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())));

-- Profil başka birine geçerse (ya da sahibinin hesabı silinirse) eski kişinin IBAN'ı kalmasın.
create function private.delete_bank_accounts() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.bank_accounts where profile_id = new.id;
  return null;
end $$;

create trigger delete_bank_accounts after update of owner_id on public.profiles
  for each row when (old.owner_id is not null and old.owner_id is distinct from new.owner_id)
  execute function private.delete_bank_accounts();

create or replace function private.guard_bank_account_insert() returns trigger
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
  if (select count(*) from public.bank_accounts b where b.profile_id = new.profile_id) >= 2 then
    raise exception 'bank_account_limit';
  end if;

  new.created_at := now();
  return new;
end $$;
