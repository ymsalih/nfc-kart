-- İletişim sayfalarında isteğe bağlı fotoğraf ya da logo (SPEC, bölüm 12, madde 17). Kişi başına en fazla bir tane.
-- Dosya profille aynı veritabanında durur: profil silinince onunla silinir ve şifreli yedeğe girer.

create table public.profile_photos (
  profile_id uuid primary key references public.profiles on delete cascade,
  -- En fazla 300 KB ve gerçekten JPEG (FF D8 FF ile başlar). Tarayıcı göndermeden önce küçültür.
  content bytea not null check (octet_length(content) <= 307200 and substring(content from 1 for 3) = '\xffd8ff'::bytea),
  uploaded_at timestamptz not null default now()
);
-- JPEG zaten sıkıştırılmıştır, yeniden sıkıştırmaya çalışılmasın.
alter table public.profile_photos alter column content set storage external;

alter table public.profile_photos enable row level security;
revoke all on public.profile_photos from public, anon, authenticated, service_role;
grant select, insert, update, delete on public.profile_photos to service_role, authenticated;
create policy "Kart sahibi kendi fotoğrafını yönetir" on public.profile_photos
  for all to authenticated
  using (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())))
  with check (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())));
