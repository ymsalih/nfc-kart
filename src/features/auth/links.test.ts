import { expect, it } from "vitest";
import { accessLink, readAccessLink } from "./links";

const token = "a1b2c3d4e5".repeat(5);

it("belirteç sunucuya gitmeyen # bölümünde taşınır ve geri okunur", () => {
  const url = new URL(accessLink("https://ornek.com", "invite", token));
  expect(url.pathname + url.search).toBe("/davet");
  expect(readAccessLink(url.hash)).toEqual({ type: "invite", token });
});

it("eksik ya da bozuk linki reddeder", () => {
  for (const hash of ["", "#", "#invite.", `#signup.${token}`, "#recovery.kisa", `#invite.${token}<script>`]) {
    expect(readAccessLink(hash)).toBeNull();
  }
});
