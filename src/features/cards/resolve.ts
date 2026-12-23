import "server-only";
import { reportError } from "@/lib/report-error";
import { createServiceClient } from "@/lib/supabase/service";

export type CardTarget =
  | { status: "active"; cardId: string; profileId: string; slug: string }
  | { status: "missing" | "unassigned" | "disabled" | "unreachable" };

/**
 * Kart her okutmada veritabanından okunur: kapatma ve aktarma anında geçerli olmalı.
 * Buradaki kopya yalnızca veritabanına ulaşılamazsa kullanılır.
 */
const lastKnown = new Map<string, CardTarget>();
const MAX_REMEMBERED = 5000;

export async function resolveCard(code: string): Promise<CardTarget> {
  try {
    const target = await readCard(code);
    if (target.status !== "missing") {
      lastKnown.delete(code);
      lastKnown.set(code, target);
      if (lastKnown.size > MAX_REMEMBERED) lastKnown.delete(lastKnown.keys().next().value!);
    }
    return target;
  } catch (error) {
    reportError(error, "Kart okutma");
    return lastKnown.get(code) ?? { status: "unreachable" };
  }
}

async function readCard(code: string): Promise<CardTarget> {
  const { data: card, error } = await createServiceClient()
    .from("cards")
    .select("id, status, profiles (id, slug, is_published)")
    .eq("code", code)
    .abortSignal(AbortSignal.timeout(5000))
    .maybeSingle();
  if (error) throw new Error(`Kart okunamadı: ${error.message}`);

  if (!card) return { status: "missing" };
  if (card.status === "unassigned") return { status: "unassigned" };
  const profile = card.profiles;
  if (card.status !== "active" || !profile?.is_published) return { status: "disabled" };
  return { status: "active", cardId: card.id, profileId: profile.id, slug: profile.slug };
}
