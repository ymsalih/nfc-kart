import { AuthApiError, AuthRetryableFetchError } from "@supabase/supabase-js";
import { beforeEach, expect, it, vi } from "vitest";
import { getUser } from "./auth";

const ask = vi.hoisted(() => vi.fn());
vi.mock("./supabase/server", () => ({ createSessionClient: async () => ({ auth: { getUser: ask } }) }));
beforeEach(() => ask.mockReset());

const user = { id: "1" };
const offline = { data: { user: null }, error: new AuthRetryableFetchError("fetch failed", 0) };

it("bağlantı bir an koparsa yeniden sorar, oturumu düşmüş saymaz", async () => {
  ask.mockResolvedValueOnce(offline).mockResolvedValueOnce({ data: { user }, error: null });
  expect(await getUser()).toBe(user);
});

it("Supabase'e ulaşılamıyorsa hata verir, giriş sayfasına göndermez", async () => {
  ask.mockResolvedValue(offline);
  await expect(getUser()).rejects.toThrow("Oturum doğrulanamadı");
});

it("geçersiz oturum yeniden denenmeden reddedilir", async () => {
  ask.mockResolvedValue({ data: { user: null }, error: new AuthApiError("yok", 403, "session_not_found") });
  expect(await getUser()).toBeNull();
  expect(ask).toHaveBeenCalledTimes(1);
});
