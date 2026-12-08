import { useState } from "react";
import { classifyAspectRatio } from "../../utils/adaptiveImage";
import "./SmartPlaceImage.css";

/**
 * Renderiza fotos de locais com detecção automática de proporção:
 * retratos verticais recebem fundo ambiente desfocado + object-fit: contain para evitar corte de monumentos.
 */
export default function SmartPlaceImage({
  src,
  fallbackSrc = "",
  alt,
  className = "",
  imgClassName = "",
  loading = "lazy",
  decoding = "async",
  fetchPriority,
  sizes,
  onRatioDetected,
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const [frameState, setFrameState] = useState({ src: "", mode: "landscape" });

  const resolvedSrc = !src || failedSrc === src ? fallbackSrc || src || "" : src;
  const frameMode = frameState.src === resolvedSrc ? frameState.mode : "landscape";

  const handleLoad = (event) => {
    const img = event.currentTarget;
    if (!img.naturalWidth || !img.naturalHeight) return;
    const detected = classifyAspectRatio(img.naturalWidth, img.naturalHeight);
    setFrameState({ src: resolvedSrc, mode: detected });
    onRatioDetected?.(detected, img.naturalWidth / img.naturalHeight);
  };

  const handleError = () => {
    if (fallbackSrc && resolvedSrc !== fallbackSrc) {
      setFailedSrc(src || resolvedSrc);
    }
  };

  return (
    <span
      className={`smart-img smart-img--${frameMode} ${className}`.trim()}
      data-frame-mode={frameMode}
    >
      {frameMode === "portrait" && resolvedSrc && (
        <span
          className="smart-img__bg"
          aria-hidden="true"
          style={{ backgroundImage: `url("${resolvedSrc}")` }}
        />
      )}
      <img
        src={resolvedSrc}
        alt={alt}
        className={`smart-img__fg ${imgClassName}`.trim()}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        sizes={sizes}
        onLoad={handleLoad}
        onError={handleError}
      />
    </span>
  );
}
