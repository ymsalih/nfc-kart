/** "Ayşe Nur Işık" → "AI" */
export function initials(fullName: string): string {
  const words = fullName.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words.at(-1) : ""].map((word) => Array.from(word ?? "")[0] ?? "").join("").toLocaleUpperCase("tr-TR");
}
