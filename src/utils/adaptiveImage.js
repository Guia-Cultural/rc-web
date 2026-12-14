/**
 * Classifica a proporção natural de uma foto para adaptar o enquadramento sem cortar retratos nem achatar panoramas.
 * @param {number} naturalWidth
 * @param {number} naturalHeight
 * @returns {"portrait" | "square" | "landscape" | "panoramic"}
 */
export function classifyAspectRatio(naturalWidth, naturalHeight) {
  if (!naturalWidth || !naturalHeight || naturalHeight <= 0) {
    return "landscape";
  }
  const ratio = naturalWidth / naturalHeight;
  if (ratio < 0.82) return "portrait";
  if (ratio < 1.15) return "square";
  if (ratio > 2.2) return "panoramic";
  return "landscape";
}
