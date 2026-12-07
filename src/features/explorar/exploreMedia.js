import iaComida from "../../assets/images/categories/ia_comida.svg";
import iaCultura from "../../assets/images/categories/ia_cultura.svg";
import iaFazenda from "../../assets/images/categories/ia_fazenda.svg";
import iaParque from "../../assets/images/categories/ia_parque.svg";
import iaPet from "../../assets/images/categories/ia_pet.svg";
import { HOME_IMAGES } from "../Visit/data/homeData";
import { resolveAssetUrl } from "../../services/apiClient";
import { isFoodCategory, isLodgingCategory } from "./exploreHelpers";

export const CATEGORY_ILLUSTRATIONS = {
  gastronomia: iaComida,
  historia: iaCultura,
  fazenda: iaFazenda,
  natureza: iaParque,
  pet: iaPet,
  // Hospedagem usa a ilustração neutra da casa (sem foto de outro estabelecimento)
  hospedagem: iaFazenda,
};

// Mural fotográfico com 24 imagens estáveis (8 por coluna × 3 colunas) para evitar saltos ao filtrar o catálogo
export const HERO_WALL_COLUMNS = [
  [
    HOME_IMAGES["hero-natureza"],
    HOME_IMAGES["x-colonial"],
    HOME_IMAGES["hero-praias"],
    HOME_IMAGES["x-river"],
    HOME_IMAGES["card-natureza"],
    HOME_IMAGES["x-lake2"],
    HOME_IMAGES["hero-montanhas"],
    HOME_IMAGES["x-fall"],
  ],
  [
    HOME_IMAGES["hero-cidades"],
    HOME_IMAGES["x-rio"],
    HOME_IMAGES["hero-aventura"],
    HOME_IMAGES["x-church"],
    HOME_IMAGES["card-aventura"],
    HOME_IMAGES["x-hiker"],
    HOME_IMAGES["card-praias"],
    HOME_IMAGES["x-plaza"],
  ],
  [
    HOME_IMAGES["hero-historico"],
    HOME_IMAGES["x-woman"],
    HOME_IMAGES["hero-amazonia"],
    HOME_IMAGES["x-street"],
    HOME_IMAGES["card-romanticos"],
    HOME_IMAGES["card-historico"],
    HOME_IMAGES["hero-romanticos"],
    iaComida,
  ],
];

// Imagem usada quando o local não tem foto própria: sempre uma ilustração/imagem da categoria,
// nunca a foto de outro local. Restaurantes e hospedagens usam ilustrações neutras.
export function getExploreFallbackImage(categoryName = "") {
  if (isLodgingCategory(categoryName)) return CATEGORY_ILLUSTRATIONS.hospedagem;
  if (isFoodCategory(categoryName)) return CATEGORY_ILLUSTRATIONS.gastronomia;
  const norm = String(categoryName).toLowerCase();
  if (norm.includes("praia") || norm.includes("litoral")) return HOME_IMAGES["card-praias"];
  if (norm.includes("natur") || norm.includes("eco") || norm.includes("parque")) return HOME_IMAGES["hero-natureza"];
  if (norm.includes("avent") || norm.includes("trilha")) return HOME_IMAGES["card-aventura"];
  if (norm.includes("urb") || norm.includes("cidad")) return HOME_IMAGES["card-cidades"];
  if (norm.includes("arte") || norm.includes("hist") || norm.includes("museu")) return HOME_IMAGES["card-historico"];
  return HOME_IMAGES["card-historico"];
}

export function getPlaceGalleryUrls(place) {
  if (!place) return [HOME_IMAGES["card-historico"]];
  const urls = [];
  if (place.coverImage) {
    urls.push(resolveAssetUrl(place.coverImage));
  }
  if (Array.isArray(place.images)) {
    for (const img of place.images) {
      // Fotos aguardando aprovação não são públicas
      if (img?.url && !img.pending) {
        const resolved = resolveAssetUrl(img.url);
        if (!urls.includes(resolved)) urls.push(resolved);
      }
    }
  }
  if (urls.length === 0) {
    urls.push(getExploreFallbackImage(place.categoryName));
  }
  return urls;
}
