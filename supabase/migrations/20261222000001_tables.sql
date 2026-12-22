-- Tablolar ve indeksler (docs/SPEC.md, bölüm 5).
-- sector, palette ve blok type bilerek enum değildir: geçerliliği uygulamadaki kayıt dosyası denetler.

create schema if not exists private;

create function private.is_valid_tr_iban(value text) returns boolean
language sql immutable
set search_path = ''
as $$
  -- mod-97: ilk 4 karakter sona alınır, T=29 R=27 yazılır.
  select case
    when value ~ '^TR[0-9]{24}$'
      then (substr(value, 5) || '2927' || substr(value, 3, 2))::numeric % 97 = 1
    else false
  end
$$;

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  phone text check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  address text check (char_length(address) <= 300),
  maps_url text check (maps_url ~ '^https://' and char_length(maps_url) <= 2000),
  website text check (website ~ '^https://' and char_length(website) <= 2000),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  -- unique: bir kullanıcının tek profili olur.
  owner_id uuid unique references auth.users (id) on delete set null,
  organization_id uuid references public.organizations (id) on delete set null,
  sector text not null check (sector ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 2 and 60),
  palette text not null,
  full_name text not null check (char_length(full_name) between 1 and 80),
  title text check (char_length(title) <= 80),
  company text check (char_length(company) <= 120),
  phone text check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  whatsapp text check (whatsapp ~ '^\+[1-9][0-9]{7,14}$'),
  whatsapp_message text check (char_length(whatsapp_message) <= 300),
  -- Sayfada görünen iletişim adresi. Giriş e-postası auth.users içindedir.
  email text check (char_length(email) <= 254),
  is_published boolean not null default false,
  -- Doluysa IBAN gizlidir ve yenisi eklenemez. Yalnızca yönetici değiştirir.
  iban_locked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_organization_id_idx on public.profiles (organization_id);

create table public.profile_blocks (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type ~ '^[a-z0-9]+(_[a-z0-9]+)*$'),
  position integer not null default 0,
  is_visible boolean not null default true,
  data jsonb not null default '{}'
    check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 65536),
  schema_version integer not null default 1 check (schema_version > 0),
  -- contentWarnings ile eşleşen ifadeler. Yöneticiye gösterilir, sahibi değiştiremez.
  flagged_terms text[] not null default '{}',
  updated_at timestamptz not null default now(),
  unique (profile_id, type)
);
create index profile_blocks_profile_id_position_idx on public.profile_blocks (profile_id, position);

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  -- Karışan karakterler yok: 0/O, 1/I/L.
  code text not null unique check (code ~ '^[A-HJKMNP-Z2-9]{8}$'),
  -- Kart bağlıyken profil silinemez, önce kart ayrılmalı.
  profile_id uuid references public.profiles (id) on delete restrict,
  status text not null default 'unassigned' check (status in ('unassigned', 'active', 'disabled')),
  batch text check (char_length(batch) <= 80),
  note text check (char_length(note) <= 500),
  written_at timestamptz,
  created_at timestamptz not null default now(),
  constraint cards_status_matches_profile check (
    case status
      when 'active' then profile_id is not null
      when 'unassigned' then profile_id is null
      else true
    end
  )
);
create index cards_profile_id_idx on public.cards (profile_id);

create table public.scans (
  id bigint generated always as identity primary key,
  card_id uuid not null references public.cards (id) on delete restrict,
  -- Okutma anındaki profil: kart aktarılınca eski istatistik yeni kişiye geçmez.
  profile_id uuid not null references public.profiles (id) on delete cascade,
  source text not null check (source in ('nfc', 'qr')),
  device text not null check (device in ('ios', 'android', 'other')),
  visitor_hash text not null,
  created_at timestamptz not null default now()
);
create index scans_profile_id_created_at_idx on public.scans (profile_id, created_at);
create index scans_card_id_idx on public.scans (card_id);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  note text check (char_length(note) <= 500),
  status text not null default 'new' check (status in ('new', 'contacted')),
  notice_version text not null,
  created_at timestamptz not null default now()
);
create index leads_profile_id_created_at_idx on public.leads (profile_id, created_at);

create table public.bank_accounts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete restrict,
  iban text not null check (private.is_valid_tr_iban(iban)),
  holder_name text not null check (char_length(btrim(holder_name)) between 3 and 120),
  bank_name text check (char_length(bank_name) <= 80),
  is_active boolean not null default true,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  deactivated_at timestamptz
);
create index bank_accounts_profile_id_idx on public.bank_accounts (profile_id);

create table public.slug_history (
  slug text primary key,
  profile_id uuid not null references public.profiles (id) on delete cascade
);
create index slug_history_profile_id_idx on public.slug_history (profile_id);

-- Hız sınırı sayaçları: numara bırakma, IBAN gösterme, şifre denemesi.
create table public.rate_limits (
  key text primary key,
  hits integer not null,
  expires_at timestamptz not null
);
create index rate_limits_expires_at_idx on public.rate_limits (expires_at);

-- Şifre veya e-posta değişince 24 saatlik IBAN kilidi buradan hesaplanır.
create table private.credential_changes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  changed_at timestamptz not null
);
