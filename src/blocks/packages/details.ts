/** Satır satır yazılan içerik, boş satırlar atlanır. */
export const detailLines = (details: string) => details.split("\n").map((line) => line.trim()).filter(Boolean);
