# Yayına alma listesi

Sırayla yapılır. **KARAR** yazanları yalnızca işletme sahibi verir, diğerleri teknik adımdır.

> **En önemli kural:** Alan adı ve `/k/KOD` yolu kartların içine kalıcı yazılır. 1. bölüm bitmeden tek kart bile basılmaz.

## 0. İnternetteki deneme sitesi

Siteyi telefondan görmek içindir, satış için değildir. Vercel'de çalışır, **deneme veritabanını** kullanır ve adresi hiçbir karta basılmaz. `TRIAL_SITE=1` olduğu için kart ekranlarında uyarı durur ve sayfalar arama motoruna girmez. Vercel'in ücretsiz planı ticari kullanıma kapalıdır: satışa başlarken ücretli plana ya da başka bir şirkete geçilir.

Vercel siteyi GitHub deposundan alır, depoya her gönderimde kendiliğinden günceller. Ayarları şu komut `.env.vercel` dosyasına yazar, dosyanın içeriği Vercel'in ayar ekranına (Environment Variables) yapıştırılır:

```powershell
pnpm deneme:ayarlar https://DENEME-ADRESİ
```

`vercel.json` yalnızca Vercel'e sunucunun Frankfurt'ta, veritabanının yanında çalışacağını söyler. Başka şirkete geçilirse silinir.

## 1. Karar verilecekler

- [x] **KARAR: Marka adı.** Dijital Profilim (`src/config/brand.ts` → `name`). Marka tescili ayrıca sorgulanır.
- [ ] **KARAR: Alan adı.** Satın alınır, otomatik yenileme açılır. Süresi dolarsa bütün kartlar ölür.
- [ ] **KARAR: WhatsApp hattı.** `src/config/brand.ts` → `whatsapp` (`+905xxxxxxxxx`). Boşken ana sayfada ve kapalı kart sayfasında iletişim düğmesi çıkmaz.
- [ ] **KARAR: Barındırma şirketi.** Node.js 22.18 ya da yenisini çalıştırmalı. Ziyaretçinin gerçek IP adresini `x-forwarded-for` başlığının başına kendisi yazmalı (bölüm 4).
- [ ] **KARAR: E-posta (SMTP) şirketi.** Şifre yenileme, IBAN bildirimi ve hata haberi bununla gider.
- [ ] **KARAR: Saklama süreleri.** Bırakılan numaralar, okutma kayıtları ve yedekler ne kadar durur? Süre dolunca silme işi şu an elle yapılır. Süreler belli olunca otomatik silme eklenir.

## 2. Hukuk

- [ ] `src/config/legal.ts` doldurulur: unvan, adres, e-posta, barındırma ve e-posta şirketi, saklama süreleri.
- [ ] Hukukçu `/kvkk` ve `/gizlilik` metinlerini inceler. `[DOLDURULACAK]` yazan yerleri tamamlar: hukuki sebep, yurt dışına aktarımın dayanağı, kart sahibi ile platformun rolleri.
- [ ] Metin değiştiyse `src/features/leads/notice.ts` → `NOTICE_VERSION` artırılır.
- [ ] Onaydan sonra `legal.ts` → `isDraft: false`. İki sayfada da sarı işaret kalmadığına bakılır.
- [ ] Hukukçuya ayrıca sorulur: VERBİS kaydı gerekiyor mu, kart sahipleriyle sözleşme gerekiyor mu?
- [ ] **Avukat sektörü açık yayınlanır.** Canlı ayarlara `OPEN_SECTORS=avukat` yazılır. Baro görüşü alınmadı; sorun çıkarsa satır boşaltılıp site yeniden derlenir, sektör kapanır. Baroya sorulabilecekler: sayfa "internet sitesi" mi "elektronik kartvizit" mi sayılır, karttaki kısa adres "yönlendiren kısayol" yasağına girer mi?
- [ ] **Doktor ve diyetisyen sektörleri** 12.11.2025 tarihli sağlık tanıtım yönetmeliğine göre hazırlandı (SPEC 12, madde 22), hukukçu görüşü alınmadı. İlk müşteriden önce il sağlık müdürlüğüne ya da meslek kuruluşuna sorulması iyi olur.

## 3. Canlı veritabanı

Deneme projesi canlı için kullanılmaz.

- [ ] Supabase'de yeni proje açılır, bölge **Frankfurt**. Başka bölge seçilirse gizlilik metni de değişir.
- [ ] Projede e-postayla dışarıdan üye olma kapatılır (Authentication ayarları). Hesapları yalnızca yönetici açar.
- [ ] `.env.example`, `.env.canli` adıyla kopyalanır ve canlı projenin bilgileriyle doldurulur. Bu dosya depoya girmez.
  - `VISITOR_HASH_SECRET` ve `BACKUP_PASSWORD` yeni üretilir, denemedekiler kullanılmaz.
  - `BACKUP_PASSWORD` bilgisayar dışında bir yerde de saklanır (şifre yöneticisi). Kaybolursa yedekler açılmaz.
- [ ] Tablolar kurulur. Önce ne yapacağına bakılır, sonra çalıştırılır:

  ```powershell
  pnpm canli:push --dry-run
  ```
  ```powershell
  pnpm canli:push
  ```
- [ ] Canlı veritabanına `deneme` işareti **konmaz**. Bu sayede testler orada hiç çalışmaz.

## 4. Siteyi yayına koyma

- [ ] Kod, gizli (private) bir Git deposuna gönderilir. Depoda `.env` dosyası olmadığı görülür.
- [ ] Barındırma paneline şu değişkenler girilir: `NEXT_PUBLIC_SITE_URL` (https ile), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `VISITOR_HASH_SECRET`, `OPEN_SECTORS`, `SMTP_*`, `ALERT_EMAIL`. `TRIAL_SITE` canlıya **girilmez**.
- [ ] `SUPABASE_DB_URL` ve `BACKUP_PASSWORD` barındırmaya **girilmez**, yalnızca bilgisayarda durur.
- [ ] Derleme komutu `pnpm build`, çalıştırma `pnpm start`.
- [ ] Alan adı bağlanır, `www` ile yazan da aynı siteye gelir, https çalışır.
- [ ] Barındırma `x-forwarded-for` başlığını kendisi mi yazıyor, dokümanından doğrulanır. Ziyaretçinin gönderdiğini olduğu gibi geçiriyorsa hız sınırları aşılabilir.
- [ ] Yönetici hesabı açılır, çıkan link bir kez kullanılır:

  ```powershell
  pnpm canli:yonetici ad@ornek.com
  ```

## 5. İzleme

- [ ] `ALERT_EMAIL` doludur ve bu adrese hata haberi geldiği bir kez denenir: `SMTP_PASSWORD` doğruyken `/giris/sifremi-unuttum` ile e-posta gelmesi yeterlidir, aynı yoldan gider.
- [ ] Ücretsiz bir zamanlayıcı `https://ALANADI/api/health` adresini günde birkaç kez çağırır, 200 gelmezse e-posta atar. Veritabanını da uyanık tutar. Zamanlayıcıya gizli anahtar verilmez.
- [ ] Alan adının ve https sertifikasının bitiş tarihi takvime yazılır.

Hata haberi: sunucuda bir şey bozulunca `ALERT_EMAIL` adresine e-posta gelir. Aynı hata saatte bir kez bildirilir. E-postada telefon, IBAN ve e-posta adresi yer almaz. Site tümüyle çökerse haberi zamanlayıcı verir.

## 6. Yedek

Supabase'in ücretsiz planında yedek yoktur. Kart ile sayfa arasındaki bağ yalnızca veritabanındadır: kaybolursa basılmış kartlar çalışmaz.

- [ ] İlk yedek alınır, sonra her hafta ve her kart partisinden sonra tekrarlanır:

  ```powershell
  pnpm canli:yedek
  ```
- [ ] `yedekler/` klasöründeki dosya bilgisayar dışında bir yere de kopyalanır. Dosya şifrelidir.
- [ ] Dosyanın açıldığı ara sıra denetlenir:

  ```powershell
  pnpm canli:yedek-kontrol yedekler/DOSYA.yedek
  ```
- [ ] Eski yedekler silinir. Silinmesini isteyen kişinin bilgisi eski yedekte de kalmamalı; saklama süresine yedekler de dahildir.

**Geri yükleme:** Yeni bir Supabase projesi açılır, `.env.canli` onun bilgileriyle güncellenir, `pnpm canli:push` ile tablolar kurulur, sonra:

```powershell
pnpm canli:geri-yukle yedekler/DOSYA.yedek
```

Komut yalnızca boş veritabanına yazar. Kart sahiplerinin şifreleri korunur, yeniden giriş yapmaları gerekir. Barındırmadaki Supabase değişkenleri de yeni projeninkilerle değiştirilir.

## 7. İlk kartı satmadan önce

- [ ] Gerçek telefonlarla denenir: bir iPhone ve bir Android, hem NFC hem QR. Sayfa açılıyor, rehbere Türkçe harflerle kaydediliyor, IBAN kopyalanıp banka uygulamasına yapışıyor.
- [ ] Çipe `https://ALANADI/k/KOD`, QR'a `https://ALANADI/k/KOD?s=q` yazıldığı tek tek kontrol edilir. Çip, denendikten sonra yazmaya karşı kilitlenir (kilit geri alınamaz).
- [ ] Yönetimden kart kapatılır, başka profile aktarılır, telefon hemen yeni sonucu gösterir.
- [ ] Kart sahibi gibi davet linkinden girilip fiyat değiştirilir, sayfa hemen güncellenir.
- [ ] Numara bırakılır, panelde görünür, silinir.
- [ ] Şifre yenileme e-postası gelir ve istenmeyen kutusuna düşmez.
- [ ] Bir profil sayfasında Lighthouse (mobil) çalıştırılır: Performans en az 90, Erişilebilirlik en az 95. LCP satırı tahminidir ve 2,8 saniyeye kadar yazabilir; yavaşlatılmış bağlantıyla gerçek ölçüm 1 saniye civarıdır.
- [ ] Deneme kayıtları canlıdan silinir.

## Bilgilerinin silinmesini isteyen kart sahibi

Yönetimde kişinin profili açılır, en alttaki **Kalıcı silme** bölümüne sayfa adresi yazılıp onaylanır. Sayfası, giriş hesabı, IBAN'ı, numaraları ve okutmaları silinir, geri alınamaz. Kartları kapanır, istenirse sonra başka profile bağlanır. Eski yedek dosyalarında bilgisi durur: yeni yedek alınıp eskileri silinir.

## Sonraki güncellemeler

Her değişiklikten önce `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:db`, `pnpm test:e2e` ve `pnpm build` temiz geçer. Yeni migration varsa önce yedek alınır, sonra `pnpm canli:push`, en son site yayınlanır.
