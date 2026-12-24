import { afterAll, beforeAll, expect, it } from "vitest";
import { cleanup, createOwner, db, must, type Owner } from "./helpers";

const DENIED = "42501";
const jpeg = (text: string) => `\\xffd8ff${Buffer.from(text).toString("hex")}`;

let a: Owner;
let b: Owner;
beforeAll(async () => {
  [a, b] = await Promise.all([createOwner("foto-a"), createOwner("foto-b")]);
  must(await b.client.from("profile_photos").insert({ profile_id: b.profile.id, content: jpeg("b") }).select("profile_id"));
});
afterAll(async () => {
  await cleanup(a, b);
  await db.end();
});

it("kart sahibi fotoğrafını yükler, yenisi eskisinin yerine geçer, kaldırır", async () => {
  for (const text of ["bir", "iki"]) {
    must(await a.client.from("profile_photos").upsert({ profile_id: a.profile.id, content: jpeg(text) }).select("profile_id"));
  }
  expect(must(await a.client.from("profile_photos").select("content"))).toEqual([{ content: jpeg("iki") }]);
  expect(must(await a.client.from("profile_photos").delete().eq("profile_id", a.profile.id).select("profile_id"))).toHaveLength(1);
});

it("başkasının fotoğrafını okuyamaz, değiştiremez, silemez, onun adına yükleyemez", async () => {
  const table = () => a.client.from("profile_photos");
  expect(must(await table().select("profile_id").eq("profile_id", b.profile.id))).toEqual([]);
  expect(must(await table().update({ content: jpeg("kötü") }).eq("profile_id", b.profile.id).select("profile_id"))).toEqual([]);
  expect(must(await table().delete().eq("profile_id", b.profile.id).select("profile_id"))).toEqual([]);
  expect((await table().upsert({ profile_id: b.profile.id, content: jpeg("kötü") })).error?.code).toBe(DENIED);
  expect(must(await b.client.from("profile_photos").select("content"))).toEqual([{ content: jpeg("b") }]);
});

it("JPEG olmayan ya da 300 KB'ı aşan dosya veritabanına da giremez", async () => {
  const insert = (content: string) => a.client.from("profile_photos").insert({ profile_id: a.profile.id, content });
  expect((await insert(`\\x${Buffer.from("<svg>").toString("hex")}`)).error?.code).toBe("23514");
  expect((await insert(jpeg("x".repeat(300 * 1024)))).error?.code).toBe("23514");
});
