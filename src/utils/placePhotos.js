/* ============================================================
   Regras de fotos de um local (espelham o backend rc-service):
   - mínimo 1 e máximo 5 fotos por local;
   - formatos JPG, PNG ou WEBP;
   - até 5 MB por arquivo.
   ============================================================ */

export const MIN_PLACE_PHOTOS = 1;
export const MAX_PLACE_PHOTOS = 5;
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_ACCEPT = ALLOWED_PHOTO_TYPES.join(",");

/**
 * Valida as fotos novas considerando as que o local já possui.
 * Retorna uma mensagem de erro em português ou "" quando está tudo certo.
 */
export function validatePlacePhotos(newFiles = [], existingCount = 0) {
  const files = Array.from(newFiles);
  const total = existingCount + files.length;

  if (total < MIN_PLACE_PHOTOS) {
    return "Adicione pelo menos 1 foto do local.";
  }
  if (total > MAX_PLACE_PHOTOS) {
    const restantes = Math.max(MAX_PLACE_PHOTOS - existingCount, 0);
    return existingCount > 0
      ? `Cada local pode ter no máximo ${MAX_PLACE_PHOTOS} fotos. Este local já tem ${existingCount}; envie no máximo ${restantes}.`
      : `Cada local pode ter no máximo ${MAX_PLACE_PHOTOS} fotos. Remova ${total - MAX_PLACE_PHOTOS} da seleção.`;
  }
  for (const file of files) {
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      return `"${file.name}" não é uma imagem permitida. Use JPG, PNG ou WEBP.`;
    }
    if (file.size > MAX_PHOTO_SIZE_BYTES) {
      return `"${file.name}" tem mais de 5 MB. Escolha uma imagem menor.`;
    }
  }
  return "";
}

/** Junta a seleção atual com novos arquivos escolhidos no input (sem passar do limite visualmente). */
export function mergePhotoSelection(current = [], incoming = []) {
  return [...current, ...Array.from(incoming)];
}

/** Coloca a foto escolhida como capa na primeira posição (o backend marca a primeira como capa). */
export function orderWithCover(files = [], coverIndex = 0) {
  const list = Array.from(files);
  if (coverIndex <= 0 || coverIndex >= list.length) return list;
  const [cover] = list.splice(coverIndex, 1);
  return [cover, ...list];
}
