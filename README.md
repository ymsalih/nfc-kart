# NFC Kart Platformu

Kişiye özel NFC ve QR kartların açtığı profil sayfaları, kart sahibi paneli ve yönetici paneli.

- Ürün tanımı ve fazlar: [docs/SPEC.md](docs/SPEC.md)
- Geliştirme kuralları: [CLAUDE.md](CLAUDE.md)

## Kurulum

Node.js 22.18+ (veya 24+), pnpm ve bulutta bir Supabase **deneme** projesi gerekir. Docker gerekmez.

```bash
pnpm install
cp .env.example .env.local
pnpm exec playwright install chromium
pnpm dev
```

`.env.local` içindeki Supabase değerlerini deneme projesinden doldurun. Yeni bir deneme projesinde bir kez:

1. `pnpm db:push` ile tabloları gönderin.
2. SQL Editor'de `comment on schema private is 'deneme';` çalıştırın. Testler veri sildiği için yalnızca bu işareti taşıyan veritabanında çalışır. **Canlı veritabanına bu işareti koymayın.**

## Komutlar

| Komut | Ne yapar |
|---|---|
| `pnpm dev` | Geliştirme sunucusu, http://localhost:3000 |
| `pnpm lint` | ESLint ve katman sınırları |
| `pnpm typecheck` | TypeScript denetimi |
| `pnpm test` | Birim testleri (Vitest) |
| `pnpm test:db` | Veritabanı yetki testleri (deneme projesine karşı) |
| `pnpm test:e2e` | Uçtan uca testler (Playwright, üretim derlemesiyle) |
| `pnpm build` | Üretim derlemesi |
| `pnpm yonetici <e-posta>` | Yönetici hesabı açar, şifre belirleme linkini yazdırır |
| `pnpm db:ping` | Ücretsiz deneme projesi durdurulmasın diye veritabanına küçük istekler atar |
| `pnpm db:push` | Yeni migration'ları `.env.local` içindeki veritabanına gönderir |
| `pnpm db:types` | Şemadan TypeScript tiplerini üretir |
