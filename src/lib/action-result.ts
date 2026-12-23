/** Panel ve yönetim işlemlerinin ortak yanıtı. */
export type ActionResult =
  | { ok: true; message?: string }
  | { ok: false; message: string; fields?: Record<string, string | undefined> };

export const failure = (message: string, fields?: Record<string, string | undefined>): ActionResult => ({
  ok: false, message, fields,
});
