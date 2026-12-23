import { createServer } from "node:net";
import { setTimeout } from "node:timers/promises";

/**
 * `to` adresine gelen ilk e-postayı döndüren, yalnızca testte kullanılan küçük SMTP sunucusu.
 * Kapı tektir: aynı anda çalışan başka bir test kullanıyorsa boşalmasını bekler.
 */
export async function receiveMail(to: string, port = 3125) {
  const all: string[] = [];
  let found: (mail: string) => void;
  const mail = new Promise<string>((resolve) => (found = resolve));
  const deliver = (text: string) => {
    all.push(text);
    if (text.includes(`To: ${to}`)) found(text);
  };
  const server = createServer((socket) => {
    let body: string | null = null;
    socket.write("220 test\r\n");
    socket.on("error", () => {});
    socket.on("data", (chunk) => {
      const text = chunk.toString();
      if (body !== null) {
        body += text;
        if (!body.endsWith("\r\n.\r\n")) return;
        // quoted-printable: satır birleştirme ve =3D gibi kaçışlar
        deliver(body.replace(/=\r\n/g, "").replace(/=([\dA-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16))));
        body = null;
        socket.write("250 ok\r\n");
      } else if (/^DATA/i.test(text)) {
        body = "";
        socket.write("354 devam\r\n");
      } else {
        socket.write(/^QUIT/i.test(text) ? "221 bye\r\n" : "250 ok\r\n");
      }
    });
  });
  const listen = () => new Promise<void>((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", resolve));
  for (let attempt = 0; ; attempt++) {
    try {
      await listen();
      break;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EADDRINUSE" || attempt >= 60) throw error;
      await setTimeout(500);
    }
  }
  return { mail, all, close: () => new Promise((resolve) => server.close(resolve)) };
}
