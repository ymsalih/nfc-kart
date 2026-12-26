@AGENTS.md

# NFC Kart Platformu

Tek kaynak `docs/SPEC.md`. Bir işe başlamadan ilgili bölümünü oku. Bölüm 12, onaylanmış değişikliklerdir ve önceki bölümlerin önüne geçer. Bu dosya yalnızca özüdür, çelişirse SPEC kazanır.

**Çalışma biçimi:** Yalnızca istenen fazı yap. Faz sonunda `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:db`, `pnpm build` temiz geçsin, commit at, özetle, **dur** ve onay bekle. İş kararı uydurma, sor. Uzak veritabanına onaysız hiçbir şey gönderme.

## Değişmez kurallar

1. Çipe `/k/KOD`, QR'a `/k/KOD?s=q` yazılır. `/k/[code]` rotası asla kaldırılmaz, yeniden adlandırılmaz.
2. Kart ile profil ayrıdır. Kart yalnızca profile işaret eder, kapatılabilir ve aktarılabilir.
3. `/k/[code]` yönlendirmesi 307 ve `Cache-Control: no-store`. 301/308 yasak.
4. Yeni sektör = `src/sectors/<sektor>/` + kayıt dosyasında bir satır. Çekirdek kod ve migration değişmez.
5. Yeni blok = `src/blocks/<blok>/` + kayıt dosyasında bir satır.
6. `if (sector === 'emlak')` yazılmaz. Farklılık sektör tanımından gelir.
7. `anon` rolünün hiçbir tabloya erişimi yoktur.
8. Gizli anahtar kullanan her modül `import 'server-only'` ile başlar.
9. Marka adı ve alan adı koda gömülmez: `src/config/brand.ts` ve `getSiteUrl()`.
10. İlan barındırılmaz (fotoğraf, fiyat, özellik). Yalnızca dış link.
11. Para bizden geçmez. IBAN yalnızca gösterilir.
12. Dosya yükleme ve Supabase Storage yok. İki istisna var: bilişimde CV (`cv_files`, kişi başına bir PDF, en fazla 3 MB) ve `hasPhoto` olan sektörde fotoğraf ya da logo (`profile_photos`, tarayıcıda küçültülmüş tek JPEG, en fazla 300 KB). Fotoğraf yoksa yer tutucu gösterilmez.
13. Arayüz Türkçe, kod İngilizce. `<html lang="tr">`, fontlarda `latin-ext` zorunlu.

Kapsam dışı (önerme, altyapısını da kurma): ödeme, mobil uygulama, yapay zekâ, çoklu dil, sürükle-bırak, randevu, galeri, web'den NFC yazma, organizasyon yöneticisi paneli.

## Teknoloji

Next.js 16 App Router, TypeScript strict, Tailwind 4, Supabase (Postgres, Auth, RLS), Zod, React Hook Form, Vitest, Playwright, pnpm. shadcn/ui yalnızca panel ve yönetimde. Barındırma sağlayıcısına özel paket yok.

Ezberden API yazma, kurulu sürümün dokümanına bak: `node_modules/next/dist/docs/`.

- `cacheComponents` açık: önbellek `'use cache'` + `cacheTag` + `cacheLife` ile. Server action'da `updateTag(tag)`, route handler'da `revalidateTag(tag, 'max')`.
- `middleware.ts` yok, `src/proxy.ts` var. `params` ve `searchParams` Promise'tir.
- TypeScript 6 ve ESLint 9'da kal: `eslint-config-next` daha yenisini henüz desteklemiyor.

## Mimari

Bağımlılık yönü: `app → features → sectors → blocks → lib`. ESLint zorlar (`eslint.config.mjs`), `tests/unit/boundaries.test.ts` denetler.

- `src/blocks/<blok>/`: `schema.ts`, `View.tsx`, `Editor.tsx`, `index.ts`
- `src/sectors/<sektor>/`: `index.ts`, `poster.tsx`, `print.tsx`, `theme.ts`, `defaults.ts`
- `src/features/<ozellik>/`: `queries.ts`, `actions.ts`, `schema.ts`
- `src/components/ui/`: shadcn bileşenleri. `src/config/`: marka ve site adresi, her katman okuyabilir.

**Bloklar:** `View` saf bileşendir, veri çekmez. `Editor` yalnızca panelde, `src/blocks/editors.tsx` üzerinden dinamik import ile yüklenir; blok tanımına konmaz, yoksa herkese açık pakete girer. Veritabanından gelen veri `schema.safeParse` ile okunur; bozuksa blok atlanır, loglanır, sayfa çökmez. Verisi değil sayfası uygun olmayan blok (dış link yasak, IBAN yok) `isAvailable` ile atlanır. Herkese açık sayfa önbellekten gelir: "bugün" ve "şu an" tarayıcıda `src/blocks/use-now.ts` ile, Türkiye saatine göre (`src/lib/week.ts`) hesaplanır. Renk ve font yalnızca CSS değişkenlerinden (istisna: Instagram gibi sitelerin simge rengi, `src/blocks/social/accounts.tsx`). Bloğun bölüm şeridindeki kısa adı `nav`, içindeki hesaplar `accounts` alanıdır.

**Sektörler:** Bloğu farklı göstermek için `blockOverrides`. Ad, unvan ve adres kuralı için `checkProfile`. `needsApproval` olan sektör (avukat) `OPEN_SECTORS` ile açılır, bayrak yoksa sektör yok sayılır. Kullanıcı avukatı 23.12.2026'da açtırdı. `sector`, `palette` ve blok `type` veritabanında enum değil metindir.

**Tasarım (SPEC 12, madde 12):** Bütün sektörler `CardTemplate` düzenini ve tek yazı ailesini kullanır; sektörü rengi (`cardPalette`), basılı kartı (`print.tsx`) ve sayfanın üstündeki çizimi (`poster.tsx`, 12. bölüm madde 27) ayırır. Sayfanın CSS değişkenlerini `pageVariables` basılı kartın renklerinden kurar. Aynı sayfada birden çok çizim olabildiği için adları `scopeIds` ayırır. `nameStyle` için `src/sectors/fonts/` (baskı, woff) ve `public/fonts/` (sayfa, woff2) içinde hazır bir `kart-sans-*` dosyası gerekir. Tarayıcıya değişken yazı tipi gönderilmez: iPhone en ince haliyle çizer. İletişim ağırlıklı sektör (şahıs, kuyumcu) `...contactSector` ile başlar, düzeni `src/sectors/contact/` içindedir. Üstünde ad yazmayan esnaf kartı (kuyumcu-iban, mobilya-iban) `...ibanOnlySector` ile başlar (`src/sectors/iban-only/`): `onlyIban` sayfayı ad ve IBAN'a, paneli tek IBAN ekranına indirir, `print.fixedText` kartta ad yerine sabit yazı basar. Sağlık mesleği (doktor, diyetisyen) `...healthSector` ile başlar: reklam yasağı nedeniyle fiyat, kampanya, yorum, numara formu ve IBAN yoktur, sayfanın altında son güncelleme tarihi yazar. Tek satırlık bilgi bloğu `isRow` ve `InfoRow` ile yazılır. Basılı kartın ön ve arka yüzü sektörün `print` alanındadır, `src/sectors/printImage.tsx` 600 dpi PNG üretir. Ortak çizimler `src/sectors/print/` içindedir, baskıya özel renkler `print.colors` ile verilir.

**Server action sırası:** oturumu kontrol et → Zod ile doğrula → kullanıcı yetkili istemciyle yaz. Gizli anahtar yalnızca şu yollarda kullanılır: herkese açık profil okuma, ziyaretçi işlemleri (numara, okutma, IBAN gösterme, CV açma; hepsi `consume_rate_limit` ile sınırlı), şifresi doğrulanmış IBAN ekleme, bloktaki sakıncalı ifade işareti (`flagged_terms`) ve rolü sunucuda denetlenmiş yönetici işlemleri. Düzenleme ekranları ve işlemleri yönetim ile panelde ortaktır; profili `loadForEdit` açar, kart sahibine RLS altında yalnızca kendisininkini verir. Yönetici rolü `app_metadata.role`, asla `user_metadata`.

**Veritabanı:** Uygulanmış migration değiştirilmez, yenisi eklenir. Yeni tablo hiçbir role açık doğmaz: RLS'i ve her yetkiyi migration'da yaz, `tests/db/access.test.ts` ve `scripts/backup-data.mts` listelerine ekle, `pnpm db:types` çalıştır. Docker yok: geliştirme ve `pnpm test:db` buluttaki deneme projesini kullanır. Testler yalnızca `private` şemasında `deneme` işareti olan veritabanında çalışır, bu işaret canlıya asla konmaz.

**Herkese açık profil** yalnızca `server-only` `getPublicProfile(slug)` ile okunur. IBAN ilk HTML'de, meta etiketinde, vCard'da ve loglarda yer almaz. Sayfaya yalnızca `hasIban` gider, IBAN'ı `src/features/bank-accounts/reveal.ts` düğmeye basınca, `OpenIbanPanel` kullanan sektörde (kuyumcu) sayfa açılınca verir.

**Yayın:** Adımlar `docs/YAYIN.md` içindedir. Canlı bilgileri yalnızca `.env.canli` dosyasında durur ve `canli:` komutlarıyla kullanılır; kullanıcı açıkça istemeden bu komutları çalıştırma. Sunucuda yakalanan hata `reportError` ile bildirilir.

## Kod

`any` yok (kaçınılmazsa yorumla). Birim testler dosyanın yanında `*.test.ts`, uçtan uca testler `tests/e2e/`. Her ekranda Türkçe yükleniyor, boş ve hata durumu bulunur. Panel ve yönetimde her sayfanın kendi `loading.tsx` dosyası olur (`PageLoading`).
