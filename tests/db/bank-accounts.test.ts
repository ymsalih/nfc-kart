import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { type anon, cleanup, createOwner, db, must, newClient, OTHER_IBAN, type Owner, service, unique, VALID_IBAN } from "./helpers";

let a: Owner;
let b: Owner;
beforeAll(async () => {
  [a, b] = await Promise.all([createOwner("ayse"), createOwner("burak")]);
});
afterAll(async () => {
  await cleanup(a, b);
  await db.end();
});
beforeEach(async () => {
  const profiles = [[a.profile.id, b.profile.id]];
  await db.query("delete from public.bank_accounts where profile_id = any($1)", profiles);
  await db.query("update public.profiles set iban_locked_at = null where id = any($1)", profiles);
  await db.query("delete from private.credential_changes where user_id = any($1)", [[a.user.id, b.user.id]]);
});

/** Şifreyi doğrulamış server action'ın yaptığı ekleme. */
const add = (owner: Owner, iban = VALID_IBAN, createdBy = owner.user.id) =>
  service
    .from("bank_accounts")
    .insert({ profile_id: owner.profile.id, iban, holder_name: "Ayşe Yılmaz", created_by: createdBy })
    .select()
    .single();

describe("IBAN yetkileri", () => {
  it("sahibi okur, silince kayıt hiç kalmaz", async () => {
    const account = must(await add(a));
    expect(must(await a.client.from("bank_accounts").select("iban"))).toEqual([{ iban: VALID_IBAN }]);

    const { error } = await a.client.from("bank_accounts").delete().eq("id", account.id);
    expect(error).toBeNull();
    expect((await db.query("select 1 from public.bank_accounts where id = $1", [account.id])).rowCount).toBe(0);
  });

  it("A, B'nin kaydını okuyamaz, silemez ve ekleyemez", async () => {
    const account = must(await add(b));
    expect(must(await a.client.from("bank_accounts").select("id"))).toEqual([]);
    await a.client.from("bank_accounts").delete().eq("id", account.id);
    expect(must(await service.from("bank_accounts").select("id").eq("id", account.id))).toHaveLength(1);

    const insert = await a.client
      .from("bank_accounts").insert({ profile_id: b.profile.id, iban: OTHER_IBAN, holder_name: "Saldırgan" });
    expect(insert.error?.code).toBe("42501");
  });

  it("oturumu ele geçiren biri şifre sormadan doğrudan ekleyemez", async () => {
    const { error } = await a.client.from("bank_accounts").insert({
      profile_id: a.profile.id, iban: OTHER_IBAN, holder_name: "Saldırgan", created_by: a.user.id,
    });
    expect(error?.code).toBe("42501");
  });

  it("iban ve hesap sahibi güncellenemez (gizli anahtarla bile), gizli anahtar kaydı silemez", async () => {
    const account = must(await add(a));
    const byOwner = await a.client.from("bank_accounts").update({ iban: OTHER_IBAN }).eq("id", account.id);
    const iban = await service.from("bank_accounts").update({ iban: OTHER_IBAN }).eq("id", account.id);
    const holder = await service.from("bank_accounts").update({ holder_name: "Başkası" }).eq("id", account.id);
    const removeService = await service.from("bank_accounts").delete().eq("id", account.id);

    expect(byOwner.error?.code).toBe("42501");
    expect(iban.error?.code).toBe("42501");
    expect(holder.error?.code).toBe("42501");
    expect(removeService.error?.code).toBe("42501");
  });
});

describe("IBAN kuralları", () => {
  it.each([
    ["tek hanesi yanlış", "TR330006100519786457841327"],
    ["eksik haneli", "TR33000610051978645784132"],
    ["boşluklu", "TR33 0006 1005 1978 6457 8413 26"],
    ["başka ülke", "DE89370400440532013000"],
  ])("%s IBAN reddedilir", async (_label, iban) => {
    expect((await add(a, iban)).error?.code).toBe("23514");
  });

  it("en fazla 2 kayıt olur, silince yer açılır", async () => {
    const first = must(await add(a));
    must(await add(a, OTHER_IBAN));
    expect((await add(a)).error?.message).toBe("bank_account_limit");
    must(await a.client.from("bank_accounts").delete().eq("id", first.id).select());
    expect((await add(a)).error).toBeNull();
  });

  it("aynı anda gelen eklemeler sınırı aşamaz", async () => {
    const results = await Promise.all(Array.from({ length: 6 }, () => add(a)));
    expect(results.filter((r) => !r.error)).toHaveLength(2);
  });

  it("sahibi olmayan biri adına (yönetici dahil) eklenemez", async () => {
    expect((await add(a, VALID_IBAN, b.user.id)).error?.message).toBe("bank_account_not_owner");
  });

  it("yönetici gizleyince yenisi eklenemez", async () => {
    must(await service.from("profiles").update({ iban_locked_at: new Date().toISOString() }).eq("id", a.profile.id).select());
    expect((await add(a)).error?.message).toBe("bank_account_locked");
  });

  it("şifre veya e-posta değiştikten sonra 24 saat eklenemez", async () => {
    const newPassword = randomBytes(18).toString("base64url");
    must(await service.auth.admin.updateUserById(a.user.id, { password: newPassword }));
    expect((await add(a)).error?.message).toBe("bank_account_cooldown");

    await db.query(
      "update private.credential_changes set changed_at = now() - interval '24 hours 1 minute' where user_id = $1",
      [a.user.id],
    );
    expect((await add(a)).error).toBeNull();

    must(await service.auth.admin.updateUserById(a.user.id, { email: `${unique("yeni")}@example.test`, email_confirm: true }));
    expect((await add(a)).error?.message).toBe("bank_account_cooldown");
  });

  it("davet linkiyle ilk şifreyi belirlemek kilit başlatmaz, sonraki değişiklik başlatır", async () => {
    const email = `${unique("davetli")}@example.test`;
    const { user, properties } = must(await service.auth.admin.generateLink({ type: "invite", email }));
    const setPassword = (client: typeof anon) => client.auth.updateUser({ password: randomBytes(18).toString("base64url") });
    const locks = () => db.query("select 1 from private.credential_changes where user_id = $1 and changed_at is not null", [user.id]);
    try {
      // Link açılınca Supabase hesaba geçici bir şifre yazar, kişi kendininkini ondan sonra belirler.
      const guest = newClient();
      must(await guest.auth.verifyOtp({ type: "invite", token_hash: properties.hashed_token }));
      must(await setPassword(guest));
      expect((await locks()).rowCount).toBe(0);

      must(await setPassword(guest));
      expect((await locks()).rowCount).toBe(1);
    } finally {
      await service.auth.admin.deleteUser(user.id);
    }
  });

  it("profil başka birine geçince eski IBAN silinir", async () => {
    const account = must(await add(a));
    must(await service.from("profiles").update({ owner_id: null }).eq("id", a.profile.id).select());
    expect(must(await service.from("bank_accounts").select("id").eq("id", account.id))).toEqual([]);
    must(await service.from("profiles").update({ owner_id: a.user.id }).eq("id", a.profile.id).select());
  });
  it("profil silinince IBAN'ı da silinir", async () => {
    const owner = await createOwner("silinen");
    try {
      const account = must(await add(owner));
      must(await service.from("cards").update({ profile_id: null, status: "disabled" }).eq("profile_id", owner.profile.id).select());
      must(await service.from("profiles").delete().eq("id", owner.profile.id).select());
      expect((await db.query("select 1 from public.bank_accounts where id = $1", [account.id])).rowCount).toBe(0);
    } finally {
      await cleanup(owner);
      await db.query("delete from public.cards where id = $1", [owner.card.id]);
    }
  });
});
