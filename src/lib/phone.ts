/** Telefonlar her yerde E.164 biçiminde saklanır: +905321234567 */
export function parsePhone(input: string): string | null {
  const trimmed = input.trim();
  if (!/^[+\d\s().\-/]+$/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");

  if (trimmed.startsWith("+") || digits.startsWith("00")) {
    const international = digits.replace(/^00/, "");
    if (international.startsWith("90")) return turkish(international.slice(2));
    return /^[1-9]\d{7,14}$/.test(international) ? `+${international}` : null;
  }
  if (digits.length === 12 && digits.startsWith("90")) return turkish(digits.slice(2));
  return turkish(digits.replace(/^0/, ""));
}

function turkish(national: string): string | null {
  return /^[2-58]\d{9}$/.test(national) ? `+90${national}` : null;
}

/** +905321234567 → 0532 123 45 67 */
export function formatPhone(e164: string): string {
  const match = /^\+90(\d{3})(\d{3})(\d{2})(\d{2})$/.exec(e164);
  return match ? `0${match[1]} ${match[2]} ${match[3]} ${match[4]}` : e164;
}

export function whatsappUrl(e164: string, message: string): string {
  return `https://wa.me/${e164.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
