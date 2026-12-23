/**
 * `or(...)` süzgecinde kullanılacak arama kalıbı. Virgül, parantez ve tırnak süzgecin kendi
 * sözdizimidir, aramadan çıkarılır. Aranacak bir şey kalmazsa null.
 */
export function searchPattern(input: string): string | null {
  const text = input.replace(/[,()"'\\%_*:.]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  return text ? `%${text}%` : null;
}
