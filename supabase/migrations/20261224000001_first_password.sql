-- İlk davetle şifre belirlemek 24 saatlik IBAN kilidini başlatmaz (SPEC, bölüm 7.2).
-- Supabase davet linki açılınca hesaba kimsenin bilmediği geçici bir şifre yazar. Kişinin kendi
-- belirlediği ilk şifre bu yüzden "şifre değişti" sayılıyordu. Geçici şifre artık ayrıca işaretlenir.

alter table private.credential_changes
  alter column changed_at drop not null,
  add column awaits_first_password boolean not null default false;

create or replace function private.record_credential_change() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  had_password boolean := coalesce(old.encrypted_password, '') <> '';
  is_password_changed boolean := new.encrypted_password is distinct from old.encrypted_password;
  is_email_changed boolean := coalesce(old.email, '') <> '' and new.email is distinct from old.email;
  is_first_password boolean := false;
begin
  if is_password_changed and not had_password and new.invited_at is not null then
    insert into private.credential_changes (user_id, awaits_first_password) values (new.id, true)
      on conflict (user_id) do update set awaits_first_password = true;
  elsif is_password_changed and had_password then
    update private.credential_changes set awaits_first_password = false
      where user_id = new.id and awaits_first_password;
    is_first_password := found;
  end if;

  if is_email_changed or (is_password_changed and had_password and not is_first_password) then
    insert into private.credential_changes (user_id, changed_at) values (new.id, now())
      on conflict (user_id) do update set changed_at = excluded.changed_at;
  end if;
  return null;
end $$;

-- Bu hata yüzünden başlamış kilitler: şifre, davet açıldıktan sonraki 30 dakika içinde belirlenmiş.
delete from private.credential_changes c using auth.users u
  where u.id = c.user_id and u.invited_at is not null
    and c.changed_at between u.email_confirmed_at and u.email_confirmed_at + interval '30 minutes';
