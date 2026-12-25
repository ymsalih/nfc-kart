# NFC Kart Platformu: Claude Code Geliştirme Promptu

Sen bu projenin kıdemli full-stack geliştiricisisin. Bu dosya projenin tek kaynağıdır. Tamamını oku, sonra **yalnızca Faz 0'ı** yap ve dur. Her fazın sonunda dur, sonucu özetle ve onayımı bekle.

Emin olmadığın bir iş kararı çıkarsa uydurma, sor. Teknik ayrıntılarda makul olanı seç ve tek cümleyle söyle.

---

## 1. Ürün

Kişiye özel basılmış NFC + QR kartları satıyoruz. Kart telefona yaklaştırılınca (ya da QR okutulunca) kişinin profil sayfası açılıyor.

Bizi ayıran şey: **her sektörün profil sayfası hem tasarım hem içerik olarak farklı.** Emlakçının sayfası portföyüne götürür ve numara toplar. Berberin sayfası fiyat listesini ve IBAN'ını gösterir. Toptancınınki kataloğunu açar. Müşteri içeriğini panelden kendisi değiştirir, kart hiç değişmez.

**Kullanıcılar**

| Kim | Ne yapar |
|---|---|
| Ziyaretçi | Kartı okutur, profili görür, rehbere kaydeder, arar/yazar, numara bırakır. Giriş yapmaz, uygulama indirmez. |
| Kart sahibi | Panele girer, kendi içeriğini düzenler, okutulma sayısını ve bırakılan numaraları görür. Teknik bilgisi yoktur, işini telefondan yapar. |
| Yönetici (ben) | Kart kodu üretir, profil açar, kartı profile bağlar, kapatır, aktarır, matbaa dosyası alır. |

**İlk sektörler:** `emlak`, `galeri` (oto galeri), `avukat`, `guzellik`, `berber`, `spor-salonu`, `toptanci` ve `genel` (sektörü henüz tanımlı olmayan herkes için). Liste büyüyecek.

**Satış senaryosu:** Bir emlak ofisi 20 kart birden alır. Ofisin adı, adresi ve web sitesi ortaktır, kişiler farklıdır. Veri modeli bunu baştan desteklemeli.

---

## 2. Değişmez kurallar

Bunları hiçbir fazda ihlal etme.

1. **Karta yazılan adres kalıcıdır.** NFC çipine `https://ALANADI/k/KOD`, QR'a `https://ALANADI/k/KOD?s=q` yazılır. Kartlar basıldıktan sonra bu yol değiştirilemez. `/k/[code]` rotasını asla kaldırma, yeniden adlandırma.
2. **Kart ile profil ayrı şeylerdir.** Kart yalnızca bir profile işaret eder. Kart kapatılabilir, başka profile aktarılabilir.
3. **`/k/[code]` yönlendirmesi 307 ve `Cache-Control: no-store` olmalı.** 301/308 kullanma: tarayıcı kalıcı olarak saklar ve kart aktarıldığında eski kişiye gitmeye devam eder.
4. **Yeni sektör eklemek çekirdek koda dokunmamalı.** Yalnızca `src/sectors/<sektor>/` klasörü ve kayıt dosyasında bir satır. Migration gerekmemeli.
5. **Yeni blok eklemek çekirdek koda dokunmamalı.** Yalnızca `src/blocks/<blok>/` klasörü ve kayıt dosyasında bir satır.
6. **Kodda `if (sector === 'emlak')` yazma.** Farklılık sektör tanımından gelir.
7. **`anon` rolünün hiçbir tabloya erişimi yoktur.** Aksi halde herkese açık anahtarla bütün müşterilerin telefonları toplu çekilebilir.
8. **Gizli anahtar istemciye sızmaz.** Onu kullanan her modülün başında `import 'server-only'` bulunur.
9. **Marka adı ve alan adı koda gömülmez.** `src/config/brand.ts` ve `NEXT_PUBLIC_SITE_URL` üzerinden gelir.
10. **Platform ilan barındırmaz.** Emlak ve araç ilanı (fotoğraf, fiyat, özellik) sistemimize girilmez, yalnızca kişinin ilanlarının bulunduğu siteye link verilir. İlan yayımlarsak "ilan platformu" sayılıp EİDS doğrulama yükümlülüğü doğabilir.
11. **Para bizden geçmez.** IBAN yalnızca gösterilir. Ödeme alma, takip etme veya onaylama özelliği eklenmez.
12. **Dosya yükleme yok.** Fotoğraf, logo, PDF veya başka dosya yüklenmez, Supabase Storage kullanılmaz. Kişinin fotoğrafı basılı kartın üzerindedir. Sayfalar fotoğrafsız tasarlanır, boş fotoğraf çerçevesi ya da yer tutucu bırakılmaz.
13. **Arayüz dili Türkçe, kod İngilizce.** `<html lang="tr">` zorunlu (`uppercase` dönüşümünde i → İ için gerekli). Fontlarda `latin-ext` alt kümesi zorunlu (ğ, ş, ı, İ).

---

## 3. Teknoloji

- Next.js 16'nın en güncel yamalı sürümü (App Router), TypeScript `strict`
- Tailwind CSS, panel ve yönetici ekranlarında shadcn/ui
- Supabase: Postgres, Auth, RLS
- Zod (doğrulama), React Hook Form (panel formları)
- Vitest (birim), Playwright (uçtan uca)
- pnpm

Kod yazmadan önce **kurulu sürümün** resmî dokümanına bak. Özellikle: önbellekleme ve etiketle yenileme API'si, `middleware` yerine gelen `proxy.ts`, asenkron `params`, `after()`, Supabase'in publishable/secret anahtarları ve `@supabase/ssr`. Ezberden eski API kullanma.

Barındırma sağlayıcısına özel paket kullanma (Vercel KV, Vercel Blob vb.). Proje başka yere taşınabilir kalmalı.

---

## 4. Mimari

```
src/
  app/
    (marketing)/            ana sayfa, KVKK, gizlilik
    [slug]/                 herkese açık profil
    k/[code]/route.ts       kart çözümleyici
    demo/[sector]/          satışta gösterilecek örnek profiller
    davet/                  davetle şifre belirleme
    giris/
    panel/                  kart sahibi
    yonetim/                yönetici
    api/vcard/[slug]/
  blocks/
    registry.ts
    types.ts
    <blok>/                 schema.ts, View.tsx, Editor.tsx, index.ts
  sectors/
    registry.ts
    types.ts
    <sektor>/               index.ts, Template.tsx, Background.tsx, theme.ts, defaults.ts
  features/                 cards, profiles, leads, analytics, organizations
    <ozellik>/              queries.ts, actions.ts, schema.ts
  lib/                      supabase, auth, vcard, qr, slug, phone
  config/brand.ts
supabase/migrations/
```

**Bağımlılık yönü:** `app → features → lib` ve `app → sectors → blocks → lib`. `blocks` hiçbir zaman `sectors` veya `app` içinden import etmez. Bunu ESLint `no-restricted-imports` ile zorla.

### 4.1 Üç katmanlı özelleştirme

| Katman | Ne belirler | Kim değiştirir |
|---|---|---|
| Sektör şablonu | Sayfa düzeni, üst bölüm, tipografi, hangi blokların kullanılabildiği | Sadece kod |
| Tema | Sektörün sunduğu 3–4 hazır paletten biri | Kart sahibi |
| İçerik | Metinler, blok içerikleri, sıra, görünürlük | Kart sahibi |

Serbest renk seçici, serbest font ve sürükle-bırak sayfa kurucu **yok**. Kullanıcı ne yaparsa yapsın sayfa güzel kalmalı.

### 4.2 Blok sözleşmesi

```ts
export interface BlockDefinition<T> {
  type: string;                       // 'campaign'
  version: number;                    // veri biçimi sürümü
  label: string;                      // panelde görünen ad
  description: string;
  icon: LucideIcon;
  schema: z.ZodType<T>;
  defaults: T;
  isEmpty: (data: T) => boolean;      // boşsa herkese açık sayfada hiç gösterme
  migrate?: (data: unknown, fromVersion: number) => unknown;
  View: ComponentType<BlockViewProps<T>>;     // saf bileşen, veri çekmez
  Editor: ComponentType<BlockEditorProps<T>>; // yalnızca panelde, dinamik import
}
```

- `View` saf bileşendir. Böylece aynı bileşen hem profil sayfasında hem paneldeki canlı önizlemede çalışır.
- `Editor` kodu herkese açık sayfanın paketine girmemeli. Derleme çıktısında doğrula.
- Veritabanından okunan her blok `schema.safeParse` ile kontrol edilir. Bozuk veri sayfayı çökertmez: blok atlanır, hata loglanır.

### 4.3 Sektör sözleşmesi

```ts
export interface SectorDefinition {
  id: string;                         // 'emlak'
  label: string;
  Template: ComponentType<TemplateProps>;
  Background: ComponentType;          // bölüm 8.1
  palettes: Palette[];                // CSS değişkenleri, ilki varsayılan
  allowedBlocks: BlockType[];
  defaultBlocks: { type: BlockType; data?: unknown }[]; // sıralı
  requiredBlocks?: BlockType[];       // doldurulmadan profil yayına alınamaz
  primaryAction: 'whatsapp' | 'call' | 'lead';
  whatsappMessage: string;            // varsayılan hazır mesaj
  leadForm?: { title: string; noteLabel: string; submitLabel: string };
  contentWarnings?: { terms: string[]; message: string }[]; // panelde uyarı gösterir
  policy?: { externalLinks?: boolean; brandFooter?: boolean };  // varsayılan: true
  blockOverrides?: Partial<Record<BlockType, ComponentType<any>>>;
  demo: DemoProfile;                  // /demo/<sektor> için kurgusal veri
}
```

- Bloklar renk ve fontu yalnızca CSS değişkenlerinden alır (`--bg`, `--surface`, `--ink`, `--muted`, `--accent`, `--accent-ink`, `--font-display`, `--font-body`, `--radius`).
- Bir sektör bir bloğu bambaşka göstermek isterse `blockOverrides` kullanır, bloğun kendisine dokunmaz.

---

## 5. Veritabanı

```
organizations
  id, name, phone, address, maps_url, website, created_at

profiles
  id, owner_id → auth.users (null olabilir), organization_id (null olabilir),
  sector text, slug (benzersiz), palette text,
  full_name, title, company,
  phone, whatsapp, whatsapp_message, email,
  is_published bool, created_at, updated_at

profile_blocks
  id, profile_id, type text, position int, is_visible bool,
  data jsonb, schema_version int, updated_at
  benzersiz (profile_id, type)

cards
  id, code (benzersiz), profile_id (null olabilir),
  status: unassigned | active | disabled,
  batch text, note text, written_at, created_at

scans
  id bigint, card_id, profile_id, source: nfc | qr,
  device: ios | android | other, visitor_hash, created_at

leads
  id, profile_id, name, phone, note, status: new | contacted,
  notice_version, created_at

bank_accounts
  id, profile_id, iban, holder_name, bank_name,
  is_active bool, created_by, created_at, deactivated_at
  profil başına en fazla 2 aktif kayıt

slug_history
  slug (birincil anahtar), profile_id
```

- `sector`, `palette` ve blok `type` alanları veritabanı enum'u **değil**, metin. Geçerlilik uygulamadaki kayıt dosyasından denetlenir. Yoksa her yeni sektör migration ister.
- `scans.profile_id` okutma anındaki profili saklar. Kart aktarılınca eski istatistik yeni kişiye geçmez.
- İhtiyaç duyulan indeksler: `profile_blocks(profile_id, position)`, `cards(profile_id)`, `scans(profile_id, created_at)`, `leads(profile_id, created_at)`.
- Profil bir organizasyona bağlıysa firma adı, adres ve harita bilgisi organizasyondan gelir. Profildeki değer doluysa o kazanır.

### Yetki

- Bütün tablolarda RLS açık. `anon` rolünden bütün tablo yetkilerini kaldır.
- Kart sahibi yalnızca `owner_id = auth.uid()` olan profili ve ona bağlı blok, okutma ve lead kayıtlarını görür.
- Kart sahibi bağlı olduğu organizasyonun ortak bilgilerini okuyabilir, değiştiremez.
- **RLS satırı korur, sütunu korumaz.** Kart sahibi `sector`, `owner_id`, `organization_id`, `slug` alanlarını değiştirememeli. `UPDATE` yetkisini sütun bazında ver.
- `bank_accounts`: kart sahibi yalnızca kendi kayıtlarını okur, ekler ve pasifleştirir. Var olan kaydın `iban` ve `holder_name` alanları güncellenemez, değişiklik yeni kayıt demektir. Kayıt silinemez.
- Yönetici rolü `app_metadata.role = 'admin'` içindedir. `user_metadata` kullanma, onu kullanıcı kendisi değiştirebilir.
- Herkese açık profil tek bir `server-only` fonksiyonla okunur (`getPublicProfile(slug)`). Yalnızca yayındaki profili ve gereken alanları döndürür.
- Her server action sırasıyla: oturumu kontrol eder, girdiyi Zod ile doğrular, kullanıcı yetkili istemciyle yazar.

---

## 6. Sayfalar ve akışlar

### 6.1 Kart çözümleyici: `/k/[code]`

1. Kodu büyük harfe çevir, biçimini doğrula, kartı bul.
2. Sonuç:
   - Kod yok → sade bir "kart bulunamadı" sayfası.
   - `unassigned` → "Bu kart henüz etkinleştirilmedi" sayfası ve iletişim bilgim. Kullanıcı kendi kendine sahiplenemez.
   - `disabled` veya profil yayında değil → "Bu kart şu an kullanılamıyor".
   - `active` → `/<slug>` adresine 307.
3. Okutma kaydını `after()` ile yanıttan sonra yaz. Kayıt hatası yönlendirmeyi asla engellememeli.
4. Bilinen botları ve link önizleme isteklerini sayma.
5. IP adresini saklama. `visitor_hash` = günlük değişen gizli anahtarla HMAC(IP + user agent).

Kart kodu: 8 karakter, kriptografik rastgele, karışan karakterler yok (0/O, 1/I/L). Sıralı kod üretme.

### 6.2 Profil sayfası: `/[slug]`

- Mobil öncelikli, 360 px genişlikten itibaren sorunsuz.
- Üstte ad, unvan, firma. Ad, sayfanın en güçlü öğesi. Hemen altında ana eylem düğmeleri: Ara, WhatsApp, **Rehbere kaydet**. Kaydırmadan görünmeli.
- Altında sektör şablonunun düzeniyle bloklar.
- Sunucuda üretilir ve önbelleğe alınır, panelden kayıt yapılınca o profilin etiketi yenilenir. Veritabanı kısa süre ulaşılamazsa önbellekteki sayfa açılmaya devam etmeli.
- `slug_history` içinde eski bir slug gelirse yenisine yönlendir.
- Paylaşım için Open Graph başlığı ve sektör temasından yazıyla üretilen görsel (`ImageResponse`). Profiller varsayılan olarak `noindex`, kişinin telefonu rızası olmadan arama motoruna düşmesin.
- Slug: Türkçe karakterler dönüştürülür, rezerve kelimeler (`k`, `panel`, `yonetim`, `giris`, `demo`, `api`, `davet`, `kvkk`, `gizlilik` ve diğer rotalar) reddedilir.

### 6.3 Rehbere kaydet

`/api/vcard/[slug]`: vCard 3.0, UTF-8, CRLF satır sonu, özel karakter kaçışı. Telefon E.164 biçiminde. Hem iPhone Safari hem Android Chrome'da çalışmalı.

### 6.4 Kart sahibi paneli: `/panel`

Telefonda rahat kullanılmalı. Beş dakikada öğrenilmeli.

- **Özet:** Bu hafta ve bu ay okutulma, NFC/QR dağılımı, yeni numara sayısı.
- **Bilgilerim:** Ad, unvan, telefonlar.
- **Sayfam:** Sektörünün blokları. Aç/kapat, yukarı/aşağı taşı, düzenle. Canlı önizleme.
- **IBAN:** Yalnızca sektörü izin veriyorsa görünür (bölüm 7.2).
- **Görünüm:** Sektörün paletleri.
- **Numara bırakanlar:** Liste, tek dokunuşla ara veya WhatsApp'tan yaz, "arandı" işareti, sil.

### 6.5 Davet

Müşteriler e-postaya az bakıyor, daveti WhatsApp'tan göndereceğim.

- Yönetici panelinde "Davet linki oluştur" düğmesi. Kullanıcı zaten varsa şifre yenileme linki üretir.
- WhatsApp link önizlemesi adresi kendisi açar ve tek kullanımlık belirteci harcayabilir. Bu yüzden `/davet` sayfası açılınca **hiçbir şey doğrulanmaz**, doğrulama ancak kullanıcı "Devam et" düğmesine basınca POST ile yapılır.
- Linkin süresi dolduysa anlaşılır bir mesaj göster, yönetici yenisini tek tıkla üretebilsin.
- **Şifremi unuttum:** Giriş sayfasında bulunur. E-posta girilince yenileme linki gider ve aynı `/davet` akışını kullanır. E-posta kayıtlı olsun olmasın aynı mesaj gösterilir, hız sınırı uygulanır. Altında "E-postama ulaşamıyorum" linki benim WhatsApp'ımı açar.
- Şifre yenilenince diğer cihazlardaki oturumlar kapanır.
- E-postalar (şifre yenileme, IBAN değişikliği) özel SMTP sağlayıcısıyla gider, Supabase'in varsayılan gönderimi canlı kullanım için uygun değildir. Sağlayıcı bilgileri ortam değişkenlerinden okunur. Canlıya çıkmadan önce bana hangi sağlayıcıyı kullanacağımı sor.

### 6.6 Yönetici: `/yonetim`

- **Kartlar:** Toplu kod üret (adet + parti adı), listele, ara, profile bağla, kapat, aktar, "çipe yazıldı" işaretle, NFC linkini kopyala.
- **Profiller:** Oluştur, sektör seç (varsayılan bloklar otomatik gelir), yayına al, davet linki üret. Yönetici, IBAN dışındaki bütün içeriği müşteri adına düzenleyebilir ve bunun için paneldeki aynı düzenleme ekranlarını kullanır. Profil, sahibi hiç şifre belirlemese de (`owner_id` boşken) yayınlanabilir ve kartı çalışır. Listede "şifre belirlenmedi" durumu görünür.
- **Organizasyonlar:** Oluştur, ad ve adres gir. CSV'den toplu kişi aktar (ad, unvan, telefon, e-posta). Önce önizleme ve hata listesi göster, onaydan sonra kaydet.
- **Matbaa dosyası:** Seçilen kartlar için her karta ait vektör QR (SVG) ve ad/kod/adres listesi (CSV) içeren zip. QR hata düzeltme seviyesi M, dört modül sessiz alan, siyah-beyaz.

---

## 7. Bloklar ve sektörler

### 7.1 Hangi sektörde hangi blok

| Blok | İçerik | emlak | galeri | avukat | guzellik | berber | spor | toptanci | genel |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `campaign` | Kısa duyuru, isteğe bağlı bitiş tarihi. Süresi dolunca kendiliğinden kaybolur | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | ✓ |
| `about` | Kısa tanıtım | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | ✓ |
| `social` | Instagram, TikTok, Facebook, YouTube, X, LinkedIn, Telegram, web sitesi ve en fazla 3 özel link | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | ✓ |
| `location` | Adres. Yol tarifi düğmesi yalnızca `externalLinks` açıksa. Gömülü harita yok | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `working_hours` | Haftalık saatler, "şu an açık/kapalı" (Europe/Istanbul) | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | ✓ |
| `google_review` | Google yorum sayfasına giden düğme | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | ✓ |
| `lead_form` | Numara bırakma. Başlık ve metni sektörden gelir | ✓ | ✓ | | ✓ | | ✓ | ✓ | ✓ |
| `listing_links` | En fazla 6 link: kısa başlık ("Satılık portföyüm") ve dış adres. Fiyat, fotoğraf, özellik alanı yok | ✓ | ✓ | | | | | | |
| `trade_license` | Yetki belgesi numarası ve belgedeki işletme adı | zorunlu | zorunlu | | | | | | |
| `services` | Hizmet, süre, fiyat | | | | ✓ | ✓ | | | ✓ |
| `packages` | Üyelik paketi: ad, süre, fiyat, içerik | | | | ✓ | | ✓ | | |
| `class_schedule` | Haftalık ders programı | | | | | | ✓ | | |
| `team` | Çalışanlar: ad, görev | | | | ✓ | ✓ | ✓ | | |
| `catalog` | En fazla 50 ürün: ad, kategori, koli adedi, en az sipariş, isteğe bağlı fiyat. Ürünler seçilip hazır mesajla WhatsApp'tan sorulur. İsteğe bağlı dış katalog linki | | | | | | | ✓ | |
| `company_info` | Ticari unvan, vergi dairesi, vergi numarası, sevkiyat bölgeleri | | | | | | | ✓ | |
| `iban` | Bölüm 7.2 | | | | ✓ | ✓ | ✓ | ✓ | ✓ |
| `lawyer_info` | Bölüm 7.3 | | | zorunlu | | | | | |

- `social`: Kart sahibi kullanıcı adını (`@ahmet`) ya da tam linki yazabilir, sistem ikisini de doğru adrese çevirir. Yalnızca `https` kabul edilir. Doldurulmayan hesap sayfada görünmez. Marka simgeleri yerel SVG olarak gelir.
- **WhatsApp:** Üstteki sabit düğmedir, blok değildir. `https://wa.me/<ülke koduyla numara>?text=` ile doğrudan sohbet açar. Hazır mesaj sektörden gelir ("Merhaba, kartınızdan ulaşıyorum."), kart sahibi panelden değiştirebilir. WhatsApp numarası telefondan farklı olabilir, boşsa düğme görünmez.
- **Randevu yok.** Hiçbir sektörde randevu alanı, takvim ya da "randevu al" düğmesi bulunmaz. İletişim arama ve WhatsApp ile olur.
- `lead_form` metinleri: emlak "Numaranı bırak, uygun ev çıkınca arayayım", galeri "Aradığın aracı yaz, bulunca arayayım", spor "Deneme günü için numaranı bırak", toptanci "Fiyat listesi için numaranı bırak".
- `lead_form`: sunucu tarafında kayıt, bal küpü alanı, IP özetiyle hız sınırı, KVKK aydınlatma metni linki. Hangi metin sürümünün gösterildiği `notice_version` ile saklanır.

### 7.2 IBAN bloğu

Açık olan sektörler: `berber`, `guzellik`, `spor-salonu`, `toptanci`, `genel`. Kapalı olanlar: `emlak` ve `galeri` (kapora dolandırıcılığı riski yüksek), `avukat` (meslek kuralları sayfa içeriğini sınırlıyor). Varsayılan olarak hiçbir profilde görünmez, kart sahibi kendisi ekler.

IBAN'ı kart sahibi kendisi ekler, değiştirir ve kaldırır. **Yönetici onayı yoktur**, değişiklik hemen yayına girer.

**En büyük tehdit:** Panel hesabını ele geçiren biri IBAN'ı kendi hesabıyla değiştirir ve müşterilerin parası ona gider. Onay olmadığı için aşağıdaki önlemler zorunludur.

- IBAN ekleme ve değiştirme şifrenin yeniden girilmesini ister. Bu kontrol sunucuda yapılır. Deneme sayısı sınırlıdır.
- Kaydetmeden önce yeni IBAN ve hesap sahibi adı büyük yazıyla gösterilip "Doğru mu?" diye sorulur.
- Her değişiklikte kart sahibine e-posta gider: "IBAN'ınız değişti. Siz yapmadıysanız hemen bize ulaşın." E-postada IBAN'ın yalnızca son 4 hanesi yer alır.
- Şifre veya e-posta değiştikten sonraki 24 saat içinde IBAN değiştirilemez. İlk davetle şifre belirleme bu kurala girmez.
- Eski kayıtlar silinmez, pasif olarak saklanır. Yönetici geçmişi görebilir ve şüpheli durumda IBAN'ı gizleyebilir, ama kendisi IBAN giremez.
- Doğrulama: `TR` + 24 rakam ve mod-97 kontrolü. Boşlukları temizleyip sakla, dörderli gruplarla göster. Sunucuda da doğrula.
- Hesap sahibinin adı zorunlu ve IBAN'ın hemen üstünde görünür. Ödeyen kişi bankasındaki isimle karşılaştırabilsin.
- Eklerken şu onay kutusu zorunlu: "Bu hesap bana veya işletmeme aittir. Aldığım ödemeler için fiş/fatura düzenlemekten ben sorumluyum."
- Ziyaretçi "IBAN'ı göster" düğmesine basınca yüklenir. IBAN sayfanın ilk HTML'inde, meta etiketlerinde, vCard'da ve loglarda yer almaz. Uç noktada hız sınırı bulunur.
- "IBAN'ı kopyala" boşluksuz, "Adı kopyala" ayrı düğmedir. Kopyalandı bilgisi ekran okuyucuya da duyurulur.
- Ödeme karekodu, tutar girme ve "ödedim" bildirimi yok.

### 7.3 Kuralı olan sektörler

**avukat.** Türkiye Barolar Birliği Reklam Yasağı Yönetmeliği'ne göre sayfa içeriği sınırlıdır.
- `lawyer_info` alanları: ad soyad, varsa hukuk alanındaki akademik unvan, büro unvanı, baro ve TBB sicil numarası, mesleğe başlama tarihi, mezun olunan üniversite, yabancı dil, faaliyet alanları (düz liste). Ayrıca adres, telefon, e-posta, KEP.
- "Uzman" ifadesi, müvekkil/referans, yorum, kampanya, sosyal medya ve dış site linki yok: `policy: { externalLinks: false, brandFooter: false }`. Sayfada bizim markamızın tanıtımı da görünmez.
- Slug yalnızca kişinin adından oluşur, "en-iyi-avukat" gibi ifadeler reddedilir.
- Bu sektör, ben baro görüşü aldığımı söyleyene kadar bir yapılandırma bayrağıyla kapalı kalır.

**emlak ve galeri.** `trade_license` doldurulmadan profil yayına alınamaz. `listing_links` girilirken ilanların doğrulanmış olması gerektiği panelde hatırlatılır.

**guzellik.** Tıbbi işlem tanıtımı yapılamaz. `contentWarnings` içinde "botoks", "dolgu", "mezoterapi", "PRP", "lazer", "tedavi" gibi ifadeler için panelde uyarı ver, kaydı engelleme, yöneticiye işaretle.

---

## 8. Tasarım

Sektörler yan yana konduğunda **aynı şablonun renk değiştirmiş hali gibi görünmemeli.** Düzen, tipografi ve vurgu farklı olmalı. Basılı kartlarla aynı dili konuşurlar. Her sektör yalnızca kendi fontunu yükler.

**emlak: vitrin.** Portföy linkleri sayfanın ana gövdesi, büyük ve dokunması kolay satırlar. Numara bırakma formu hemen altında. Yetki belgesi numarası okunaklı.
Renkler: lacivert `#14233C`, pirinç `#C9A46A`, krem `#F4EFE6`. Pirinç, metin olarak yalnızca lacivert üzerinde kullanılır. Font: DM Serif Display + Inter.

**galeri: ekspertiz raporu.** Kalın, geniş başlıklar, teknik form gibi hizalı satırlar.
Renkler: açık gri `#ECEFF1`, antrasit `#15191D`, kırmızı `#B3261E`. Font: Archivo.

**avukat: antetli kâğıt.** Tek sütun, süssüz, yalnızca bilgi. Hareket ve vurgu yok.
Renkler: beyaz `#FFFFFF`, `#1C1C1C`, bordo `#5B1A28`. Font: Source Serif 4.

**guzellik: hizmet menüsü.** Ferah, ince çizgili, hizmetler kategorilere ayrılmış ince bir menü gibi.
Renkler: beyaz `#FFFFFF`, `#F6EEF1`, `#2B1B24`, mürdüm `#8C2F55`. Font: Cormorant Garamond + Inter.

**berber: afiş.** Koyu, yüksek kontrastlı, isim çok büyük. Fiyat listesi eski dükkân tabelası gibi okunur. IBAN düğmesi fiyat listesinin hemen altında.
Renkler: siyah `#111111`, krem `#F2ECE2`, vurgu `#F05A5F`, berber direği şeridi `#C8102E` / `#1F3A93`. Font: Bebas Neue + Inter.

**spor-salonu: program panosu.** Haftalık ders programı sayfanın kahramanı, bugünün dersleri önde. Paketler yan yana karşılaştırılabilir.
Renkler: `#F4F4F0`, `#121212`, turuncu `#C23400`. Font: Barlow Condensed + Barlow.

**toptanci: katalog.** Yoğun ama düzenli ürün listesi, koli ve en az sipariş bilgisi tablo gibi okunur. Süs yok, hız var.
Renkler: beyaz `#FFFFFF`, `#1A1F2B`, mavi `#1D4ED8`. Font: IBM Plex Sans + IBM Plex Mono.

**genel: sakin kartvizit.** Açık zemin, bol boşluk, kişinin adı ve ne iş yaptığı önde.
Renkler: beyaz `#FFFFFF`, `#16211C`, yeşil `#1F6B4A`. Font: Bricolage Grotesque.

Hepsinde: metin kontrastı en az 4,5:1, dokunma alanı en az 44 px, görünür klavye odağı, `prefers-reduced-motion` desteği. Mor degrade, cam efekti, emoji ikon ve süs animasyonu kullanma. Sayfaların karakteri fotoğraftan değil; büyük tipografi, renk alanları ve sektöre özel arka planlardan gelir. Stok fotoğraf kullanma.

### 8.1 Sektöre özel arka planlar

Kartı okutan kişi, yazıyı okumadan önce hangi sektörde olduğunu arka plandan anlamalı. Her sektörün kendi çizilmiş arka planı var:

| Sektör | Üst bölümdeki sahne | Sayfa boyunca devam eden doku |
|---|---|---|
| `emlak` | Mahalle silueti: farklı boyda evler ve apartmanlar, birkaç penceresi pirinç rengi ışıklı | İnce kat planı çizgileri |
| `galeri` | Yandan sade bir otomobil silueti ve ufka giden yol | Yol şeridi çizgileri |
| `avukat` | Sahne yok, düz kâğıt zemin ve tek ince çerçeve çizgisi | Yok |
| `guzellik` | İri, ince çizgili yaprak ve çiçek dalları | Seyrek dal motifi |
| `berber` | Berber direği, ustura, makas ve tarak | Çapraz direk şeridi, yalnızca kenarda |
| `spor-salonu` | Halter, ağırlık plakaları ve koşu pisti çizgileri | Pist kulvarı çizgileri |
| `toptanci` | Raflar ve üst üste dizili koliler | Koli bandı ve ızgara çizgileri |
| `genel` | Büyük, sakin geometrik yaylar | Yok |

- Her arka plan `src/sectors/<sektor>/Background.tsx` içinde, satır içi SVG olarak elle çizilir. Hazır ikon setinden büyütülmüş simge kullanma. Sahne, tek tek serpiştirilmiş simgeler değil, bütün bir kompozisyon olmalı.
- Renkler temanın CSS değişkenlerinden gelir, müşteri palet değiştirince arka plan da uyar.
- Sahne üst bölümde belirgindir, içerik alanına inince dokuya dönüşüp geri çekilir. Doku metnin arkasında zemine göre en fazla %8 farkla görünür. Metin kontrastı doku üzerinde de en az 4,5:1.
- Sahne adın, düğmelerin ve formların üstüne binmez. 360 px genişlikte sahnenin ana öğesi kırpılmadan görünür. Uzun isimle de (iki satır) dene.
- `aria-hidden="true"`, `pointer-events: none`, hareketsiz. Sektör başına en fazla 12 KB (sıkıştırılmamış). Yalnızca açılan sektörün arka planı yüklenir.
- Marka logosu, gerçek araç modeli ya da tanınan bir bina çizme.
- Paylaşım görseli (Open Graph) aynı sahneyi kullanır.
- Her sektör bitince 360, 390 ve 1280 px genişlikte ekran görüntüsü alıp kendin incele, zayıfsa düzelt, sonra bana göster.

---

## 9. Kalite ölçütleri

- Profil sayfası, orta seviye mobil Lighthouse: Performans ≥ 90, Erişilebilirlik ≥ 95, LCP < 2,5 sn.
- Profil sayfasının istemci JavaScript'i mümkün olan en az düzeyde. Yalnızca etkileşimli bloklar istemci bileşeni.
- `any` kullanma. İstisna: `blockOverrides` tipi gibi kaçınılmaz yerler, yorumla.
- Her ekranda yükleniyor, boş ve hata durumları Türkçe ve anlaşılır.

**Zorunlu testler**

- Birim: blok şemaları, kod üretici, slug üretici, telefon biçimlendirme, sosyal medya ve WhatsApp linki üretimi, vCard çıktısı (ğ, ş, İ içeren isimle), çalışma saati hesabı, IBAN mod-97 (geçerli, tek hanesi yanlış, eksik haneli).
- Yetki: A kullanıcısı B'nin profilini, bloklarını, numaralarını okuyamaz ve yazamaz. A kendi `sector` alanını değiştiremez. `anon` hiçbir tabloyu okuyamaz. A, B'nin IBAN kaydını okuyamaz ve ekleyemez. Var olan kaydın `iban` alanı güncellenemez.
- Uçtan uca: aktif kart → profil; atanmamış kart → bilgi sayfası; kart aktarıldıktan sonra → yeni profil; panelde değişiklik → herkese açık sayfada görünür; IBAN değişikliği → şifre yanlışsa reddedilir, doğruysa sayfada yenisi görünür; IBAN ilk HTML'de yer almaz.
- Modülerlik: testte sahte bir sektör ve sahte bir blok kaydet, çekirdek koda dokunmadan çalıştığını göster.

---

## 10. Kapsam dışı

Şunları yapma, önerme, altyapısını hazırlama: ödeme ve abonelik, mobil uygulama, yapay zekâ özellikleri, çoklu dil, sürükle-bırak sayfa kurucu, randevu sistemi, ilan barındırma, fotoğraf galerisi ve dosya yükleme, ödeme alma veya ödeme karekodu, web üzerinden NFC yazma, organizasyon yöneticisi paneli.

---

## 11. Fazlar

Her fazın sonunda: `lint`, `typecheck`, `test` ve `build` temiz geçer, commit atılır, ne yaptığını ve benim neyi denemem gerektiğini kısaca yazarsın, **durursun**.

**Faz 0: Hazırlık.** Projeyi kur. Bu dosyayı `docs/SPEC.md` olarak kaydet. Bölüm 2, 3 ve 4'ün özünden 80 satırı geçmeyen bir `CLAUDE.md` yaz. `.env.example`, ESLint sınırları ve test altyapısını ekle. Bu belgede çelişki ya da eksik görürsen listele.

**Faz 1: Veritabanı.** Migration'lar, RLS, sütun yetkileri, tip üretimi, yetki testleri. Uzak veritabanına bir şey göndermeden önce bana sor.

**Faz 2: Motor ve emlak profili.** Blok ve sektör kayıt sistemi, `emlak` şablonu ve blokları, `/[slug]`, `/demo/emlak`. *Bitince: telefonumda gösterebileceğim bir emlakçı sayfası var.*

**Faz 3: Kart.** `/k/[code]`, okutma kaydı, vCard, komut satırından kart üretme ve bağlama betiği. *Bitince: gerçek bir karta link yazıp deneyebilirim.*

**Faz 4: Yönetici paneli.** Bölüm 6.6 ve davet akışı.

**Faz 5: Kart sahibi paneli.** Bölüm 6.4.

**Faz 6: Diğer sektörler.** Her alt fazdan sonra dur. Hiçbirinde çekirdek koda dokunma. Dokunman gerektiyse mimaride hata var demektir: önce nedenini açıkla, sonra düzelt.
- 6a: `genel` ve `berber`, IBAN bloğu
- 6b: `guzellik` ve `spor-salonu`
- 6c: `galeri` ve `toptanci`
- 6d: `avukat` (bayrak kapalı)

**Faz 7: Yayına hazırlık.** Ana sayfa, KVKK ve gizlilik sayfaları (metinler `[HUKUKÇU KONTROLÜ GEREKLİ]` işaretli taslak, sunucuların yurt dışında olduğu belirtilir), güvenlik başlıkları, hata izleme, veritabanı yedeği alma yöntemi, yayına alma kontrol listesi.

Şimdi Faz 0'a başla.

---

## 12. Onaylanan değişiklikler

Bu bölüm önceki bölümlerin önüne geçer.

**22.12.2026, Faz 0 sonunda onaylandı**

1. Bağımlılık yönü tek çizgidir: `app → features → sectors → blocks → lib`. `features`, blok verisini doğrulamak için blok ve sektör kayıtlarını okuyabilir.
2. Ziyaretçi işlemleri (numara bırakma, okutma kaydı, IBAN gösterme) oturum istemez. Gizli anahtarla, `server-only` modülden ve hız sınırıyla çalışır.
3. Bir kullanıcının en fazla bir profili olur.
4. Yönetici bir profilin IBAN'ını gizlerse, yönetici açana kadar kart sahibi yenisini ekleyemez (`profiles.iban_locked_at`).
5. Organizasyonun telefonu ve web sitesi de ad, adres ve harita gibi bağlı profillere geçer. Profildeki değer doluysa o kazanır.
6. Şemaya eklenenler: `rate_limits` (hız sınırı), `private.credential_changes` (24 saatlik IBAN kilidi), `profile_blocks.flagged_terms` (yöneticiye gösterilecek ifadeler).

**22.12.2026, Faz 1 sonunda onaylandı**

7. Yerel veritabanı (Docker) kullanılmaz. Geliştirme ve yetki testleri buluttaki ayrı bir Supabase deneme projesinde çalışır. Canlı veritabanı ayrı bir proje olur.
8. Canlıda da Supabase ücretsiz planıyla başlanır. Proje 7 gün hareketsizlikte durdurulduğu için uyanık tutulur:
   - Uygulamada veritabanına küçük bir sorgu atan, veri döndürmeyen bir sağlık adresi bulunur (`/api/health`).
   - Ücretsiz bir zamanlayıcı bu adresi günde birkaç kez çağırır ve yanıt gelmezse yöneticiye haber verir.
   - Uygulama ilk kez internete konduğunda (Faz 3) kurulur. Zamanlayıcıya gizli anahtar verilmez.
9. Deneme projesi (Supabase, Frankfurt) işletme sahibinin hesabındadır ve `pnpm db:ping` ile uyanık tutulur. İçine gerçek müşteri verisi girilmez.

**23.12.2026, işletme sahibinin "eski IBAN saklanmasın" kararı**

10. Eski IBAN saklanmaz. Kart sahibi IBAN'ını kaldırınca ya da değiştirince eski kayıt silinir, yönetici yalnızca sayfadaki IBAN'ı görür. Bölüm 5 ve 7.2'deki "kayıt silinemez" ve "eski kayıtlar pasif olarak saklanır" kuralları kalkar. Şifre sorma, 24 saat kilidi ve e-posta bildirimi aynen durur.
11. Yönetici, silinmek isteyen kişiyi kalıcı olarak silebilir: profil, giriş hesabı, IBAN, numaralar ve okutmalar gider, kartları boşa çıkıp kapanır.

**23.12.2026, işletme sahibinin "tasarım premium, sade ve anlaşılır olsun" kararı**

12. Bölüm 8 ve 8.1'deki sahneler, dokular, sektöre özel düzenler ve sektöre özel fontlar kalkar. Kontrast, dokunma alanı, klavye odağı, hareket ve "kullanma" listesi aynen geçerlidir. Yeni tasarım:
    - Sayfa, basılı kartın kendisi gibi açılır: üstte tek renkli kart (iş yeri, ad, unvan, düğmeler), altında beyaz zeminde içerik. 360 px genişlikte bütün düğmeler kaydırmadan görünür. Geniş ekranda kart solda sabit durur.
    - Bütün sektörler ortak düzeni (`CardTemplate`) kullanır. Sektörü ayıran üç şey vardır: kartın rengi, kartın renginden biraz açık ya da koyu tek bir geometrik desen (`motif.tsx`) ve adın yazılışı (`nameStyle`: genişlik ve kalınlık). Avukatta desen yoktur.
    - Tek yazı ailesi vardır: Mona Sans. Türetilen dosyalar lisansı gereği "Kart Sans" adını taşır (`src/sectors/fonts/`). Bütün Türkçe harfler tek dosyadadır: ayrı dosyada dururlarsa yavaş bağlantıda aynı kelimenin harfleri farklı görünür.
    - Palet tek renkten kurulur (`cardPalette`). Renk yalnızca kartta, asıl düğmede ve formun açık zemininde bulunur.
    - Bir asıl düğme vardır, diğerleri altında küçük durur. Saat, adres, Google yorumu ve yetki belgesi tek satırdır (`isRow`), saatler dokununca açılır.
    - Paylaşım görseli aynı kartın yatayıdır.

13. Avukat sektörü baro görüşü beklenmeden açılır (`OPEN_SECTORS=avukat`). Bölüm 7.3'teki bekleme şartı kalkar, aynı bölümdeki içerik kuralları aynen geçerlidir.

14. Hiçbir bölüm zorunlu değildir (`requiredBlocks` kalkar). Sayfa kartvizit gibidir: yetki belgesi ve avukat bilgileri dahil boş bırakılan yer görünmez, yayına engel olmaz. Yalnızca ad soyad gerekir. IBAN'ın hesap sahibi ve onay kutusu kuralları ile avukatın içerik yasakları aynen geçerlidir.

**24.12.2026, işletme sahibinin "bilişim sektörü" isteği**

15. Yeni sektör: Bilişim (`bilisim`). Yazılım ve bilgisayar mühendisleri içindir. Sayfada çalıştığı yer ya da okulu, LinkedIn, GitHub, Instagram, web sitesi, istediği başka adresler ve CV bulunur. Asıl düğmesi e-postadır.
    - Bölüm 2'deki "dosya yükleme yok" kuralının tek istisnası CV'dir: kişi başına bir PDF, en fazla 3 MB, yalnızca CV bölümü olan sektörde. Dosya Supabase Storage'da değil `cv_files` tablosundadır: profille birlikte silinir ve yedeğe girer. Değiştirilen ya da kaldırılan dosya saklanmaz.
    - CV'yi sayfanın ziyaretçisi `/api/cv/[slug]` adresinden, hız sınırıyla açar. Bölüm kapalıysa ya da sayfa yayında değilse açılmaz.
16. Sektör, basılı kartın ön ve arka yüzünü de tanımlayabilir (`print`). Yönetici kart sayfasından kişinin adı ve kartın gerçek karekodu yerleşmiş, 3 mm kesim paylı, 600 dpi iki PNG indirir. Tanımlamayan sektörde matbaaya yalnızca QR verilir. Tasarımlar işletme sahibinin görsellerine göre yapılır, ilki bilişimdir. Bu sektörlerin deseni, madde 12'den farklı olarak paletteki parlak renkleri de kullanabilir.

**24.12.2026, işletme sahibinin "şahıs ve kuyumcu için ortak, sade iletişim şablonu" isteği**

17. İletişim ağırlıklı sektörler ortak bir düzen kullanır (`src/sectors/contact`): ortada fotoğraf, ad, unvan ve yuvarlak düğmeler, altında iletişim bilgileri, sosyal medya ve kart renginde IBAN panosu. İlk ikisi Şahıs (`sahis`) ve Kuyumcu ve pırlanta (`kuyumcu`). E-posta bu sayfalarda görünür.
    - İsteyen fotoğrafını ya da logosunu yükler. Bölüm 2'deki "dosya yükleme yok" kuralının ikinci istisnasıdır: kişi başına bir tane, yalnızca bu düzende. Fotoğraf tarayıcıda kareye kırpılıp 512 piksele küçültülür, sunucuya yalnızca bu JPEG gider (en fazla 300 KB) ve `profile_photos` tablosunda durur. Değiştirilen ya da kaldırılan fotoğraf saklanmaz.
    - Fotoğraf yoksa boş çerçeve gösterilmez: şahısta ad soyadın baş harfleri, kuyumcuda pırlanta çizimi kartın kendi simgesidir.
    - Baskı tasarımları işletme sahibinin görsellerindendir: şahıs 11 numaralı kart, kuyumcu 24.12.2026 tarihli siyah ve altın kart.

**24.12.2026, işletme sahibinin "kuyumcuda IBAN, şahısta sosyal medya önde olsun" isteği**

18. Şahıs sayfasında sosyal medya, iletişim bilgilerinden önce gelir. IBAN her sektörde olduğu gibi yalnızca ekleyen kişinin sayfasında görünür. Kart sahibi ilk sıraya başka bölüm koyarsa iletişim yine en üsttedir.
19. Kuyumcu sayfasında IBAN, iletişim bilgilerinden önce gelir. Sayfa açılınca kendiliğinden yüklenir, ziyaretçinin sayfadaki ilk dokunuşuyla kopyalanır; birden fazla IBAN varsa ilki. Bölüm 7.2'deki "düğmeye basınca yüklenir" kuralı yalnızca bu sektörde kalkar: IBAN yine ilk HTML'de, meta etiketinde, vCard'da ve loglarda yer almaz.
    - İstek, sayfa açılır açılmaz kopyalanmasıydı. Güncel tarayıcılar dokunuş olmadan kopyalamaya izin vermez (24.12.2026'da Chrome'da denendi). İzin veren tarayıcıda dokunuş beklenmez.
    - Hız sınırı aynı ziyaretçi ve sayfa için saatte 10'dan 30'a çıkar: aynı kablosuz ağdaki müşteriler tek ziyaretçi sayılabilir.

**24.12.2026, işletme sahibinin "diğer sektörlerin görsellerdeki kartlarını da yap" isteği**

20. Berber, emlak, güzellik, spor salonu, oto galeri, toptancı ve avukatın basılı kartı da işletme sahibinin 1–7 numaralı görsellerine göre çizildi. Dört renk seçeneğinin her birinin baskısı vardır. Sayfaların görünümü değişmedi.
    - Kartın tasarımında olan ama kişide olmayan hiçbir bilgi basılmaz. Berber kartındaki "NFC" yazısı konmadı.
    - Tek satırda okunmayacak kadar küçülen ad iki satıra bölünür.

**24.12.2026, işletme sahibinin "öğretmen, doktor ve diyetisyeni de ekle" onayı**

21. Yeni sektör: Öğretmen (`ogretmen`). Dersler ve ücretleri, numara bırakma, iş ve okul, saatler, IBAN ve sosyal medya bulunur. Baskısı 10 numaralı karttır.
22. Yeni sektörler: Doktor (`doktor`, 9 numaralı kart) ve Diyetisyen (`diyetisyen`, 8 numaralı kart). Ortak kuralları `src/sectors/health` içindedir. Dayanak: 12.11.2025 tarihli ve 33075 sayılı Resmî Gazete'deki [Sağlık Hizmetlerinde Tanıtım ve Bilgilendirme Faaliyetleri Hakkında Yönetmelik](https://www.resmigazete.gov.tr/eskiler/2025/11/20251112-2.htm).
    - `health_info` alanları: uzmanlık, yan dal, akademik unvan, üniversite, yabancı dil, eğitim ve belgeler, üyelikler. Ayrıca hakkında yazısı, saatler, adres ve sosyal medya hesapları.
    - Fiyat, paket ve duyuru bölümü yoktur (madde 5/1-l ve m: ücret, indirim, kampanya, hediye). Google yorumu yoktur (5/1-e: hasta teşekkürü). Sayfada bizim markamız görünmez (5/1-h). Sayfanın altında son güncelleme tarihi yazar (5/1-ı).
    - Bu ifadeler metne yazılırsa panel uyarır ve yöneticiye işaretler, kaydı engellemez.
    - Numara bırakma formu yoktur: ziyaretçi not alanına sağlık bilgisini yazabilir. IBAN da kapalıdır. İkisi yönetmelikten değil, ihtiyattan gelen karardır.

**24.12.2026, işletme sahibinin "berberde IBAN hizmetlerin üstünde kalsın" isteği**

23. Berberde IBAN bölümü hizmetlerden önce gelir. Bu, yeni açılan sayfaların sırasıdır; kart sahibi sırayı değiştirebilir.

**24.12.2026, işletme sahibinin "emlak sayfasında Sahibinden linki olabilsin" isteği**

24. İlan linkleri bölümünde Sahibinden için ayrı bir alan vardır, başlık yazmak gerekmez. Sayfada diğer ilan linklerinin üstünde "Sahibinden ilanlarım" adıyla görünür. Bölümü kullanan emlak ve oto galeride geçerlidir. İlanın kendisi yine platforma girilmez.

**24.12.2026, işletme sahibinin "UI ve UX uzmanı olarak değerlendir, eksikleri düzelt" isteği**

25. Kullanım düzeltmeleri:
    - Telefonda kart yukarıda kalınca asıl düğme ve ikinci iletişim düğmesi ekranın altında durur (`StickyActions`). Numara formu ekrandayken gizlenir, geniş ekranda yoktur.
    - Bölüm listesinde açık bölümler üstte, kapalılar ayrı başlık altındadır. Taşıma düğmesi kapalı bölümleri atlar. Boş bölüm açılınca formu da açılır.
    - Panelin özetinde açık ama boş bölümler, eksik telefon ve eksik IBAN yazar. Hiçbiri zorunlu değildir.
    - Yönetimde profilin üstünde "Sırada ne var?" adımları durur: bölümler, yayın, kart, baskı ve çip, davet. Zorunlu adımlar bitince kaybolur.
    - Şifre alanlarında yazılan gösterilebilir. Formda hata olunca ilk hatalı alana gidilir.
    - Sayfa bulunamadı, hata ve kart uyarısı ekranlarında marka ve çıkış yolu vardır.

**25.12.2026, işletme sahibinin "WhatsApp'tan sipariş verilecek bir sayfa olsun" isteği**

26. Sipariş sayfası: `/siparis` meslek seçtirir, `/siparis/<sektor>` kartı canlı gösterir.
    - Yazılan ad ve unvan, seçilen renk anında kartın ön yüzünde görünür. Yazıların yeri baskı dosyasıyla aynı hesaptan gelir (`src/sectors/print/front.ts`).
    - "WhatsApp'tan fiyat al" düğmesi hazır mesajla `brand.whatsapp` numarasına açılır. Hiçbir alan zorunlu değildir, boş alan mesaja yazılmaz.
    - Sipariş veritabanına kaydedilmez, sitede fiyat yazmaz, ödeme alınmaz.
    - Numara girilene kadar ana sayfada ve örnek sayfalarda sipariş düğmesi görünmez.

**25.12.2026, işletme sahibinin "kart ve sayfa tasarımları sıradan, sektörü yansıtmıyor" isteği**

27. Sayfa, basılı kartın devamıdır. Madde 12'deki soluk desen (`motif.tsx`) kalktı.
    - Sayfanın üstündeki kart her sektörde `poster.tsx` ile çizilir: basılı kartın simgeleri büyük ve dikey dizilir. Renkleri, ad yazısı ve büyük harfleri basılı kartınkidir.
    - Kart sahibi fotoğraf yüklediyse simgenin yerine fotoğraf gelir (kuyumcu ve şahıs).
    - Sayfanın zemini kartın tonundadır, bölümler beyaz panolarda durur, simgeler sektörün canlı rengindedir.
    - Ana sayfadaki ve sipariş sayfasındaki kartlar ile link paylaşılınca çıkan görsel, basılı kartın ön yüzüdür.
    - Genel sektörün de basılı kart tasarımı vardır: rozet ve akan çizgiler. Bütün sektörler matbaaya hazırdır.
    - Asıl düğmenin yazısı ve sayfadaki bütün yazılar en az 4,5:1 karşıtlıktadır (testi var).

**25.12.2026, işletme sahibinin "şahıs ve toptancı kartını daha da güzelleştirelim" ve "her renk birbirine benziyor" isteği**

28. Kart renkleri ve iki kartın çizimi yenilendi.
    - Şahıs kartında baş harfler ya da fotoğraf, saat kadranı gibi çentikli metal bir halkanın içindedir. Köşeler metal şeritli kat kat kâğıttır.
    - Toptancı kartında üç boyutlu koliler ve sürücülü forklift, arkasında noktalı dünya haritası ve dağıtım yolları vardır.
    - Aynı sektörün renkleri göze açıkça farklı görünür (OKLab uzaklığı en az 0,09, testi var) ve her renk kartın ön yüzünü değiştirir.
    - Yerine yenisi gelen renkler: doktorda petrol yerine yeşil, diyetisyende zeytin yerine hardal, güzellikte kum yerine lila, spor salonunda kırmızı yerine sarı, bilişimde grafit yerine amber.
    - Renk seçimi büyük karolarla yapılır (`src/sectors/print/ColorTiles.tsx`). Seçilen renk kalın çerçeve, onay işareti ve kalın yazıyla ayrılır.

**25.12.2026, işletme sahibinin "kartı okutan kişi sayfada kaybolmasın, hesaplar tam net olsun" isteği**

29. Ziyaretçinin yolunu bulması:
    - Hesaplar her sektörde aynı listeyle gösterilir: sitenin kendi renginde simge, adı ve kullanıcı adı (`src/blocks/social/accounts.tsx`). Site renkleri palete uymaz, bu bilinçli bir istisnadır.
    - Aynı hesapların simgeleri kartta, düğmelerin altında da durur. Hesaplar zaten sayfanın ilk bölümüyse kartta tekrarlanmaz.
    - Dört ve daha çok bölümü olan sayfada bölüm şeridi vardır (`SectionNav`). Kaydırınca üstte kalır, okunan bölümü işaretler. Baştaki baş harfler karta döndürür. Adrese `#` yazmaz, geri tuşu sayfadan çıkarır.
    - Bölümün şeritteki adı blok tanımındaki `nav` alanından gelir, sektör `navLabels` ile değiştirebilir.

**25.12.2026, işletme sahibinin "telefondan girince yazılar okunmuyor, soluk kalıyor" bildirimi**

30. Yazı tipi iPhone'da en ince haliyle çiziliyordu, çünkü bütün kalınlıklar tek (değişken) dosyadaydı. Tarayıcıya artık yalnızca sabit kalınlıkta dosya gönderilir:
    - Sayfa yazısı 400, 500 ve 600 kalınlığındadır (`src/sectors/fonts/kart-sans-*.woff2`).
    - Karttaki ad, basılı karttaki genişlik ve kalınlığıyla ayrı bir dosyadan gelir (`public/fonts/`, `src/sectors/nameFont.ts`). Yeni bir `nameStyle` için hem buraya woff2, hem `src/sectors/fonts/` içine baskının kullandığı woff dosyası gerekir.

**25.12.2026, işletme sahibinin "esnaf adam site paneli ya da düzenleme falan bunlarla uğraşmaz, sadece ad soyad bir de IBAN kısmı olacak, isimsiz ama güzel" isteği**

31. Yalnızca IBAN kartı (kuyumcu ve mobilyacı, `...ibanOnlySector`, `src/sectors/iban-only/`):
    - Basılı kartın üstünde ad ve unvan yoktur, mesleğin çizimi ve "IBAN" yazar (`print.fixedText`). Karekod yine karta özeldir.
    - Kuyumcu kartının ilk rengi altındır: zemin parlak altın, yazı ve yüzük üstüne kazınmış gibi koyu. Diğer renklerde çizim altındır (işletme sahibinin "tam kuyumculara göre, gold renginde olsun" isteği). Ziynet altını çizimi gerçek bir paranın deseni değildir.
    - Okutunca tek ekran açılır: ad soyad ve açık duran IBAN. Telefon, unvan, işletme adı ve rehber dosyası hiçbir yoldan gösterilmez.
    - IBAN'ı yine yalnızca kart sahibi yazar (7.2). Yönetici davet linkini gönderir, kişi şifresini belirler ve karşısına doğrudan IBAN ekranı çıkar. Panelinde başka bölüm yoktur (`onlyIban`).
    - Kişi bağlamadan toplu basılabilir (işletme sahibinin "10 tane basmak istiyorum, illa profile bağlamam gerekiyor mu" sorusu): Kartlar ekranında boş kartlar ve tasarım seçilir, zip içinde tek ön yüz ve her kartın kendi arka yüzü iner, en fazla 50 kart. Kartlar birbirine benzediği için arka yüzde kartın kodu yazar.
