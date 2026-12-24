/** Fotoğraf adresinin sonuna eklenir: fotoğraf değişince tarayıcı yenisini ister. null: fotoğraf yok. */
export const photoVersion = (photo: { uploaded_at: string } | null) => (photo ? Date.parse(photo.uploaded_at).toString(36) : null);
