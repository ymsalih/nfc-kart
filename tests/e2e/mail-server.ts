import { createServer } from "node:net";

/** Gelen ilk e-postayı döndüren, yalnızca testte kullanılan küçük SMTP sunucusu. */
export async function receiveMail(port = 3125) {
  let deliver: (mail: string) => void;
  const mail = new Promise<string>((resolve) => (deliver = resolve));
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
  await new Promise<void>((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", resolve));
  return { mail, close: () => new Promise((resolve) => server.close(resolve)) };
}
