# NFC Kart Platformu

Kişiye özel NFC ve QR kartların açtığı profil sayfaları, kart sahibi paneli ve yönetici paneli.

- Ürün tanımı ve fazlar: [docs/SPEC.md](docs/SPEC.md)
- Geliştirme kuralları: [CLAUDE.md](CLAUDE.md)

## Kurulum

Node.js 22.13+ (veya 24+) ve pnpm gerekir.

```bash
pnpm install
cp .env.example .env.local
pnpm exec playwright install chromium
pnpm dev
```

## Komutlar

| Komut | Ne yapar |
|---|---|
| `pnpm dev` | Geliştirme sunucusu, http://localhost:3000 |
| `pnpm lint` | ESLint ve katman sınırları |
| `pnpm typecheck` | TypeScript denetimi |
| `pnpm test` | Birim testleri (Vitest) |
| `pnpm test:e2e` | Uçtan uca testler (Playwright, üretim derlemesiyle) |
| `pnpm build` | Üretim derlemesi |
