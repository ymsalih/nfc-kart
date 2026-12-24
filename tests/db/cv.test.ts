import { afterAll, beforeAll, expect, it } from "vitest";
import { cleanup, createOwner, db, must, type Owner } from "./helpers";

const DENIED = "42501";
const hex = (text: string) => `\\x${Buffer.from(text).toString("hex")}`;

let a: Owner;
let b: Owner;
beforeAll(async () => {
  [a, b] = await Promise.all([createOwner("cv-a"), createOwner("cv-b")]);
  must(await b.client.from("cv_files").insert({ profile_id: b.profile.id, content: hex("%PDF-1.7 b") }).select("profile_id"));
});
afterAll(async () => {
  await cleanup(a, b);
  await db.end();
});

it("kart sahibi CV'sini yükler, yenisi eskisinin yerine geçer, kaldırır", async () => {
  for (const text of ["%PDF-1.7 bir", "%PDF-1.7 iki"]) {
    must(await a.client.from("cv_files").upsert({ profile_id: a.profile.id, content: hex(text) }).select("profile_id"));
  }
  expect(must(await a.client.from("cv_files").select("content"))).toEqual([{ content: hex("%PDF-1.7 iki") }]);
  expect(must(await a.client.from("cv_files").delete().eq("profile_id", a.profile.id).select("profile_id"))).toHaveLength(1);
});

it("başkasının CV'sini okuyamaz, değiştiremez, silemez, onun adına yükleyemez", async () => {
  const table = () => a.client.from("cv_files");
  expect(must(await table().select("profile_id").eq("profile_id", b.profile.id))).toEqual([]);
  expect(must(await table().update({ content: hex("%PDF-kötü") }).eq("profile_id", b.profile.id).select("profile_id"))).toEqual([]);
  expect(must(await table().delete().eq("profile_id", b.profile.id).select("profile_id"))).toEqual([]);
  expect((await table().upsert({ profile_id: b.profile.id, content: hex("%PDF-kötü") })).error?.code).toBe(DENIED);
  expect(must(await b.client.from("cv_files").select("content"))).toEqual([{ content: hex("%PDF-1.7 b") }]);
});

it("PDF olmayan ya da 3 MB'ı aşan dosya veritabanına da giremez", async () => {
  expect((await a.client.from("cv_files").insert({ profile_id: a.profile.id, content: hex("<html>") })).error?.code).toBe("23514");
  await expect(db.query(
    "insert into cv_files (profile_id, content) values ($1, convert_to('%PDF-' || repeat('x', 3145728), 'UTF8'))", [a.profile.id],
  )).rejects.toMatchObject({ code: "23514" });
});

it("profil silinince CV de silinir (sonunda geri alınır)", async () => {
  const client = await db.connect();
  try {
    await client.query("begin");
    await client.query("delete from scans where profile_id = $1", [b.profile.id]);
    await client.query("delete from cards where profile_id = $1", [b.profile.id]);
    await client.query("delete from profiles where id = $1", [b.profile.id]);
    expect((await client.query("select 1 from cv_files where profile_id = $1", [b.profile.id])).rowCount).toBe(0);
  } finally {
    await client.query("rollback");
    client.release();
  }
});
