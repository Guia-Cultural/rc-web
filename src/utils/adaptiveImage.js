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

/**
 * Aplica enquadramento adaptativo em imagens renderizadas via template HTML (como a grade da Home).
 * @param {HTMLImageElement | null} imgEl
 * @param {string} [fallbackUrl]
 */
export function applyAdaptiveImageFrame(imgEl, fallbackUrl = "") {
  if (!imgEl || typeof imgEl !== "object") return;
  const container = imgEl.parentElement;

  const updateFrame = () => {
    if (!imgEl.naturalWidth || !imgEl.naturalHeight) return;
    const mode = classifyAspectRatio(imgEl.naturalWidth, imgEl.naturalHeight);
    imgEl.dataset.frameMode = mode;
    if (!container) return;
    container.dataset.frameMode = mode;
    container.classList.remove("smart-img--portrait", "smart-img--square", "smart-img--landscape", "smart-img--panoramic");
    container.classList.add(`smart-img--${mode}`);

    let backdrop = container.querySelector(".smart-img__bg");
    if (mode === "portrait") {
      if (!backdrop) {
        backdrop = document.createElement("span");
        backdrop.className = "smart-img__bg";
        backdrop.setAttribute("aria-hidden", "true");
        container.insertBefore(backdrop, imgEl);
      }
      const safeSrc = (imgEl.currentSrc || imgEl.src || "").replace(/"/g, '\\"');
      backdrop.style.backgroundImage = safeSrc ? `url("${safeSrc}")` : "";
    } else if (backdrop) {
      backdrop.remove();
    }
  };

  if (fallbackUrl) {
    imgEl.onerror = () => {
      imgEl.onerror = null;
      imgEl.src = fallbackUrl;
    };
  }
  imgEl.onload = updateFrame;
  if (imgEl.complete && imgEl.naturalWidth > 0) {
    updateFrame();
  }
}
