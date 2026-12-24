interface Row { updated_at: string }

/** Profil bilgilerinin ve bölümlerin en son değiştiği an. */
export const latestUpdate = (profile: Row, blocks: Row[]): Date =>
  new Date(Math.max(...[profile, ...blocks].map((row) => Date.parse(row.updated_at))));
