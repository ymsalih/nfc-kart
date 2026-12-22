import { brand } from "@/config/brand";

// Geçici sayfa. Asıl ana sayfa Faz 7'de yapılacak.
export default function HomePage() {
  return (
    <main className="grid min-h-dvh place-content-center gap-2 p-6 text-center">
      <h1 className="text-3xl font-semibold">{brand.name}</h1>
      <p>{brand.description}. Sitemiz hazırlanıyor.</p>
    </main>
  );
}
