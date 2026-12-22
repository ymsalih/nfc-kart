import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { cleanup, createOwner, db, must, type Owner, randomCode, service, unique } from "./helpers";

let a: Owner;
let b: Owner;
beforeAll(async () => {
  [a, b] = await Promise.all([createOwner("ayse"), createOwner("burak")]);
});
afterAll(async () => {
  await cleanup(a, b);
  await db.end();
});

describe("kartlar", () => {
  it.each(["ABCDEFG0", "ABCDEFGO", "ABCDEFG1", "ABCDEFGI", "ABCDEFGL", "abcdefgh", "ABCDEFG", "ABCDEFGHJ"])(
    "%s kodu reddedilir",
    async (code) => {
      expect((await service.from("cards").insert({ code })).error?.code).toBe("23514");
    },
  );

  it("aktif kart profilsiz, atanmamış kart profilli olamaz", async () => {
    const active = await service.from("cards").insert({ code: randomCode(), status: "active" });
    const unassigned = await service.from("cards").insert({ code: randomCode(), profile_id: a.profile.id });
    expect([active.error?.code, unassigned.error?.code]).toEqual(["23514", "23514"]);
  });

  it("kart aktarılınca eski okutmalar eski profilde kalır", async () => {
    must(await service.from("cards").update({ profile_id: b.profile.id }).eq("id", a.card.id).select());
    const scans = must(await a.client.from("scans").select("profile_id"));
    expect(scans).toEqual([{ profile_id: a.profile.id }]);
    must(await service.from("cards").update({ profile_id: a.profile.id }).eq("id", a.card.id).select());
  });
});

describe("slug", () => {
  it("değişince eskisi saklanır, başkası kullanamaz, sahibi geri alabilir", async () => {
    const [oldSlug, newSlug] = [a.profile.slug, unique("yeni")];
    const rename = (id: string, slug: string) => service.from("profiles").update({ slug }).eq("id", id).select("slug");
    const history = async () =>
      must(await service.from("slug_history").select("slug").eq("profile_id", a.profile.id)).map((r) => r.slug);

    must(await rename(a.profile.id, newSlug));
    expect(await history()).toEqual([oldSlug]);
    expect((await rename(b.profile.id, oldSlug)).error?.message).toBe("slug_reserved");
    must(await rename(a.profile.id, oldSlug));
    expect(await history()).toEqual([newSlug]);
  });
});

it("bir kullanıcının ikinci profili olamaz", async () => {
  const { error } = await service.from("profiles").insert({
    owner_id: a.user.id, sector: "genel", palette: "x", slug: unique("ikinci"), full_name: "İkinci",
  });
  expect(error?.code).toBe("23505");
});

it("hız sınırı aşılınca reddeder, süre dolunca sıfırlanır", async () => {
  const key = unique("test");
  const hit = async () =>
    must(await service.rpc("consume_rate_limit", { p_key: key, p_limit: 2, p_window_seconds: 60 }));
  expect([await hit(), await hit(), await hit()]).toEqual([true, true, false]);
  await db.query("update public.rate_limits set expires_at = now() where key = $1", [key]);
  expect(await hit()).toBe(true);
  await db.query("delete from public.rate_limits where key = $1", [key]);
});
