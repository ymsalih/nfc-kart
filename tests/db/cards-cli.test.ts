import { execFile } from "node:child_process";
import { afterAll, expect, it } from "vitest";
import { db, unique } from "./helpers";

const batch = unique("cli");
const slugs: string[] = [];

function kart(...args: string[]) {
  return new Promise<{ code: number; output: string }>((resolve) => {
    execFile(process.execPath, ["scripts/cards.mts", ...args], (error, stdout, stderr) =>
      resolve({ code: error ? 1 : 0, output: stdout + stderr }),
    );
  });
}

const readCard = async (code: string) =>
  (await db.query("select c.status, p.slug, c.written_at from cards c left join profiles p on p.id = c.profile_id where code = $1", [code])).rows[0];

afterAll(async () => {
  await db.query("delete from cards where batch = $1", [batch]);
  await db.query("delete from profiles where slug = any($1)", [slugs]);
});

it("kart üretir, bağlar, izinsiz aktarmaz, kapatır, açar, ayırır", async () => {
  const suffix = batch.replace(/\D/g, "").padEnd(3, "0");
  for (const name of [`Şule Deneme ${suffix}`, `Çağrı Deneme ${suffix}`]) {
    const result = await kart("profil", name, "0500 000 00 07");
    expect(result.output).toContain("Profil açıldı");
    slugs.push(/bagla <KOD> (\S+)/.exec(result.output)![1]!);
  }
  const [first, second] = slugs as [string, string];
  expect(first).toBe(`sule-deneme-${suffix}`);

  const made = await kart("uret", "2", "--parti", batch);
  const codes = [...made.output.matchAll(/^([A-Z2-9]{8})$/gm)].map((match) => match[1]!);
  expect(codes).toHaveLength(2);
  const code = codes[0]!;
  expect(made.output).toContain(`/k/${code}?s=q`);

  expect((await kart("bagla", code.toLowerCase(), first)).code).toBe(0);
  expect(await readCard(code)).toMatchObject({ status: "active", slug: first });

  const refused = await kart("bagla", code, second);
  expect(refused.code).toBe(1);
  expect(refused.output).toContain("--aktar");
  expect((await kart("bagla", code, second, "--aktar")).code).toBe(0);
  expect(await readCard(code)).toMatchObject({ status: "active", slug: second });

  await kart("kapat", code);
  expect(await readCard(code)).toMatchObject({ status: "disabled", slug: second });
  expect((await kart("bagla", code, first, "--aktar")).code).toBe(1);
  await kart("ac", code);
  expect(await readCard(code)).toMatchObject({ status: "active", slug: second });
  await kart("yazildi", code);
  expect((await readCard(code)).written_at).not.toBeNull();
  await kart("ayir", code);
  expect(await readCard(code)).toMatchObject({ status: "unassigned", slug: null });
});
