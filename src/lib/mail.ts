import "server-only";
import { createTransport } from "nodemailer";

/** Sağlayıcı ortam değişkenlerinden gelir. Ayarlı değilse false döner, çağıran karar verir. */
export async function sendMail(message: { to: string; subject: string; text: string }): Promise<boolean> {
  const { SMTP_HOST: host, SMTP_PORT, SMTP_USER: user, SMTP_PASSWORD: pass, SMTP_FROM: from } = process.env;
  if (!host || !from) return false;
  const port = Number(SMTP_PORT || 587);
  await createTransport({
    host, port, secure: port === 465, auth: user ? { user, pass } : undefined,
    connectionTimeout: 10_000,
    // Yerel deneme sunucusu dışında şifresiz gönderim yapılmaz.
    requireTLS: port !== 465 && !["localhost", "127.0.0.1"].includes(host),
  }).sendMail({ from, ...message });
  return true;
}
