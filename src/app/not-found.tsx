import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sayfa bulunamadı" };

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center gap-2 p-6 text-center">
      <h1 className="text-2xl font-semibold">Sayfa bulunamadı</h1>
      <p>Aradığınız sayfa kaldırılmış ya da adresi yanlış yazılmış olabilir.</p>
    </main>
  );
}
