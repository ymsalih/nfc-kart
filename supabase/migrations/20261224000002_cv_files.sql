-- Bilişim sektöründe CV (SPEC, bölüm 12, madde 15). Her profilin en fazla bir PDF'i olur.
-- Dosya profille aynı veritabanında durur: profil silinince onunla silinir ve şifreli yedeğe girer.

create table public.cv_files (
  profile_id uuid primary key references public.profiles on delete cascade,
  -- En fazla 3 MB ve gerçekten PDF ("%PDF-" ile başlar).
  content bytea not null check (octet_length(content) <= 3145728 and substring(content from 1 for 5) = '\x255044462d'::bytea),
  uploaded_at timestamptz not null default now()
);
-- PDF zaten sıkıştırılmıştır, yeniden sıkıştırmaya çalışılmasın.
alter table public.cv_files alter column content set storage external;

alter table public.cv_files enable row level security;
revoke all on public.cv_files from public, anon, authenticated, service_role;
grant select, insert, update, delete on public.cv_files to service_role, authenticated;
create policy "Kart sahibi kendi CV'sini yönetir" on public.cv_files
  for all to authenticated
  using (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())))
  with check (profile_id in (select p.id from public.profiles p where p.owner_id = (select auth.uid())));
