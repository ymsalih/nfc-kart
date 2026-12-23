import { afterEach, expect, it, vi } from "vitest";
import { resolveCard } from "./resolve";

const answer = vi.hoisted(() => ({ current: { data: null as unknown, error: null as { message: string } | null } }));

vi.mock("@/lib/supabase/service", () => {
  const query: Record<string, unknown> = {};
  for (const method of ["from", "select", "eq", "abortSignal"]) query[method] = () => query;
  query.maybeSingle = async () => answer.current;
  return { createServiceClient: () => query };
});

const down = { data: null, error: { message: "fetch failed" } };
const card = (status: string, isPublished = true) => ({
  data: { id: "k1", status, profiles: { id: "p1", slug: "sule", is_published: isPublished } }, error: null,
});

afterEach(() => vi.restoreAllMocks());

it("yayında olmayan profil ve kapalı kart kullanılamaz", async () => {
  answer.current = card("active", false);
  expect(await resolveCard("AAAAAAAA")).toEqual({ status: "disabled" });
  answer.current = card("disabled");
  expect(await resolveCard("AAAAAAAA")).toEqual({ status: "disabled" });
});

it("veritabanına ulaşılamazsa bilinen son hedefe gider, hiç bilinmeyen kart için söyler", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  answer.current = card("active");
  const target = await resolveCard("BBBBBBBB");
  expect(target).toEqual({ status: "active", cardId: "k1", profileId: "p1", slug: "sule" });
  answer.current = down;
  expect(await resolveCard("BBBBBBBB")).toEqual(target);
  expect(await resolveCard("CCCCCCCC")).toEqual({ status: "unreachable" });
});

it("kapatılan kart, sonradan bağlantı kesilse de eski profile gitmez", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  answer.current = card("active");
  await resolveCard("DDDDDDDD");
  answer.current = card("disabled");
  await resolveCard("DDDDDDDD");
  answer.current = down;
  expect(await resolveCard("DDDDDDDD")).toEqual({ status: "disabled" });
});
