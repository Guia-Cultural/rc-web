import iaComida from "../../assets/images/categories/ia_comida.svg";
import iaCultura from "../../assets/images/categories/ia_cultura.svg";
import iaFazenda from "../../assets/images/categories/ia_fazenda.svg";
import iaParque from "../../assets/images/categories/ia_parque.svg";
import iaPet from "../../assets/images/categories/ia_pet.svg";
import { HOME_IMAGES } from "../Visit/data/homeData";
import { resolveAssetUrl } from "../../services/apiClient";

export const CATEGORY_ILLUSTRATIONS = {
  gastronomia: iaComida,
  historia: iaCultura,
  fazenda: iaFazenda,
  natureza: iaParque,
  pet: iaPet,
};

export const HERO_WALL_COLUMNS = [
  [
    HOME_IMAGES["hero-natureza"],
    HOME_IMAGES["x-colonial"],
    HOME_IMAGES["hero-praias"],
    HOME_IMAGES["x-river"],
  ],
  [
    HOME_IMAGES["hero-cidades"],
    HOME_IMAGES["x-rio"],
    HOME_IMAGES["hero-aventura"],
    HOME_IMAGES["x-church"],
  ],
  [
    HOME_IMAGES["hero-historico"],
    HOME_IMAGES["x-fall"],
    HOME_IMAGES["hero-amazonia"],
    HOME_IMAGES["x-street"],
  ],
];

export function getExploreFallbackImage(categoryName = "") {
  const norm = String(categoryName).toLowerCase();
  if (norm.includes("praia") || norm.includes("litoral")) return HOME_IMAGES["card-praias"];
  if (norm.includes("natur") || norm.includes("eco") || norm.includes("parque")) return HOME_IMAGES["hero-natureza"];
  if (norm.includes("avent") || norm.includes("trilha")) return HOME_IMAGES["card-aventura"];
  if (norm.includes("gastr")) return iaComida;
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
      if (img?.url) {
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
