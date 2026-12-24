import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anon, cleanup, createOwner, db, must, type Owner, unique } from "./helpers";

const TABLES = [
  "organizations", "profiles", "profile_blocks", "cards", "scans",
  "leads", "bank_accounts", "slug_history", "rate_limits", "cv_files", "profile_photos",
] as const;
const DENIED = "42501"; // insufficient_privilege

let a: Owner;
let b: Owner;
beforeAll(async () => {
  [a, b] = await Promise.all([createOwner("ayse"), createOwner("burak")]);
});
afterAll(async () => {
  await cleanup(a, b);
  await db.end();
});

describe("genel kurallar (tablo eklendikçe kendiliğinden denetlenir)", () => {
  it("bütün tablolarda RLS açık", async () => {
    const { rows } = await db.query(
      `select relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname in ('public', 'private') and c.relkind in ('r', 'p') and not c.relrowsecurity`,
    );
    expect(rows).toEqual([]);
  });

  it("testteki tablo listesi güncel", async () => {
    const { rows } = await db.query<{ tablename: string }>(
      "select tablename from pg_tables where schemaname = 'public' order by 1",
    );
    expect(rows.map((r) => r.tablename)).toEqual([...TABLES].sort());
  });

  it("anon rolünün hiçbir tabloda ve sütunda yetkisi yok", async () => {
    const { rows } = await db.query(
      `select table_name, column_name, privilege_type from information_schema.column_privileges
       where table_schema in ('public', 'private') and grantee in ('anon', 'PUBLIC')
       union all
       select table_name, null, privilege_type from information_schema.table_privileges
       where table_schema in ('public', 'private') and grantee in ('anon', 'PUBLIC')`,
    );
    expect(rows).toEqual([]);
  });

  it("anon ve kart sahibi public şemasında fonksiyon çalıştıramaz", async () => {
    const { rows } = await db.query(
      `select p.proname, r.role from pg_proc p join pg_namespace n on n.oid = p.pronamespace,
              unnest(array['anon', 'authenticated']) as r(role)
       where n.nspname = 'public' and has_function_privilege(r.role, p.oid, 'execute')`,
    );
    expect(rows).toEqual([]);
  });
});

describe("anon", () => {
  it.each(TABLES)("%s tablosunu okuyamaz", async (table) => {
    const { data, error } = await anon.from(table).select("*").limit(1);
    expect(error?.code).toBe(DENIED);
    expect(data).toBeNull();
  });
});

describe("kart sahibi kendi kayıtlarında", () => {
  it("yalnızca kendi verisini görür", async () => {
    const profiles = must(await a.client.from("profiles").select("id"));
    const blocks = must(await a.client.from("profile_blocks").select("id"));
    const leads = must(await a.client.from("leads").select("id"));
    const scans = must(await a.client.from("scans").select("id, profile_id, source, device, created_at"));
    const organizations = must(await a.client.from("organizations").select("id"));

    expect(profiles).toEqual([{ id: a.profile.id }]);
    expect(blocks).toEqual([{ id: a.block.id }]);
    expect(leads).toEqual([{ id: a.lead.id }]);
    expect(scans.map((s) => s.profile_id)).toEqual([a.profile.id]);
    expect(organizations).toEqual([{ id: a.organization.id }]);
  });

  it("bilgilerini, bloğunu ve numara durumunu değiştirir", async () => {
    const profile = await a.client
      .from("profiles").update({ full_name: "Ayşe Yılmaz" }).eq("id", a.profile.id).select("full_name");
    expect(must(profile)).toEqual([{ full_name: "Ayşe Yılmaz" }]);

    const block = await a.client
      .from("profile_blocks").update({ data: { text: "yeni" }, position: 3 }).eq("id", a.block.id).select("position");
    expect(must(block)).toEqual([{ position: 3 }]);

    const lead = await a.client
      .from("leads").update({ status: "contacted" }).eq("id", a.lead.id).select("status");
    expect(must(lead)).toEqual([{ status: "contacted" }]);
  });

  it("blok ekler ve siler", async () => {
    const added = must(
      await a.client.from("profile_blocks").insert({ profile_id: a.profile.id, type: "social" }).select("id").single(),
    );
    expect(must(await a.client.from("profile_blocks").delete().eq("id", added.id).select("id"))).toHaveLength(1);
  });

  it.each([
    ["sector", { sector: "avukat" }],
    ["slug", { slug: "yeni-adres" }],
    ["owner_id", { owner_id: null }],
    ["organization_id", { organization_id: null }],
    ["is_published", { is_published: true }],
    ["iban_locked_at", { iban_locked_at: null }],
  ])("profilinin %s alanını değiştiremez", async (_column, change) => {
    const { error } = await a.client.from("profiles").update(change).eq("id", a.profile.id);
    expect(error?.code).toBe(DENIED);
  });

  it("uyarı işaretini, bırakılan numarayı ve ofis bilgisini değiştiremez", async () => {
    const results = await Promise.all([
      a.client.from("profile_blocks").update({ flagged_terms: [] }).eq("id", a.block.id),
      a.client.from("leads").update({ phone: "+905000000000" }).eq("id", a.lead.id),
      a.client.from("organizations").update({ name: "x" }).eq("id", a.organization.id),
    ]);
    expect(results.map((r) => r.error?.code)).toEqual([DENIED, DENIED, DENIED]);
  });

  it("profil, kart, okutma veya numara oluşturamaz", async () => {
    const results = await Promise.all([
      a.client.from("profiles").insert({ sector: "emlak", palette: "x", slug: unique("x"), full_name: "x" }),
      a.client.from("cards").insert({ code: "ABCDEFGH" }),
      a.client.from("scans").insert({
        card_id: a.card.id, profile_id: a.profile.id, source: "qr", device: "ios", visitor_hash: "x",
      }),
      a.client.from("leads").insert({
        profile_id: a.profile.id, name: "x", phone: "+905321234567", notice_version: "x",
      }),
    ]);
    expect(results.map((r) => r.error?.code)).toEqual([DENIED, DENIED, DENIED, DENIED]);
  });

  it("kartları, eski adresleri, sayaçları ve ziyaretçi özetini okuyamaz", async () => {
    const results = await Promise.all([
      a.client.from("cards").select("id"),
      a.client.from("slug_history").select("slug"),
      a.client.from("rate_limits").select("key"),
      a.client.from("scans").select("visitor_hash"),
    ]);
    expect(results.map((r) => r.error?.code)).toEqual([DENIED, DENIED, DENIED, DENIED]);
  });
});

describe("A, B'nin kayıtlarına erişemez", () => {
  it("okuyamaz", async () => {
    const results = await Promise.all([
      a.client.from("profiles").select("id").eq("id", b.profile.id),
      a.client.from("profile_blocks").select("id").eq("profile_id", b.profile.id),
      a.client.from("leads").select("id").eq("profile_id", b.profile.id),
      a.client.from("scans").select("id").eq("profile_id", b.profile.id),
      a.client.from("organizations").select("id").eq("id", b.organization.id),
    ]);
    expect(results.map(must)).toEqual([[], [], [], [], []]);
  });

  it("değiştiremez ve silemez", async () => {
    const results = await Promise.all([
      a.client.from("profiles").update({ full_name: "x" }).eq("id", b.profile.id).select("id"),
      a.client.from("profile_blocks").update({ position: 9 }).eq("id", b.block.id).select("id"),
      a.client.from("profile_blocks").delete().eq("id", b.block.id).select("id"),
      a.client.from("leads").update({ status: "contacted" }).eq("id", b.lead.id).select("id"),
      a.client.from("leads").delete().eq("id", b.lead.id).select("id"),
    ]);
    expect(results.map(must)).toEqual([[], [], [], [], []]);

    const { rows } = await db.query(
      `select p.full_name, b.position, l.status from public.profiles p
       join public.profile_blocks b on b.profile_id = p.id join public.leads l on l.profile_id = p.id
       where p.id = $1`,
      [b.profile.id],
    );
    expect(rows).toEqual([{ full_name: "burak Kişi", position: 0, status: "new" }]);
  });

  it("B'nin profiline blok ekleyemez", async () => {
    const { error } = await a.client.from("profile_blocks").insert({ profile_id: b.profile.id, type: "social" });
    expect(error?.code).toBe(DENIED);
  });
});
