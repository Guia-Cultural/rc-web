import { useEffect, useRef, useState } from "react";
import LegacyIcon from "../../../components/common/LegacyIcon";
import { roteiroImage } from "../data/images";
import { GuideIllustration } from "./RoteiroGuideIllustrations";

export default function DetailModal({ detail, onClose }) {
  const dialogRef = useRef(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (detail) {
      if (!dialog.open) {
        try {
          dialog.showModal();
        } catch {
          dialog.setAttribute("open", "");
        }
      }
      dialog.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
    }
  }, [detail]);

  if (!detail) {
    return <dialog className="rmd" id="mdl" ref={dialogRef} aria-label="Detalhes" />;
  }

  const galleryUrls = [
    ...(detail.imageUrl ? [detail.imageUrl] : []),
    ...(Array.isArray(detail.gallery)
      ? detail.gallery.map((key) => roteiroImage(key)).filter(Boolean)
      : detail.image
        ? [roteiroImage(detail.image)].filter(Boolean)
        : []),
  ].filter((url, index, arr) => url && arr.indexOf(url) === index);

  const safeIndex = activePhotoIndex < galleryUrls.length ? activePhotoIndex : 0;
  const activeImgSrc = galleryUrls[safeIndex] || "";
  const hasThumbs = galleryUrls.length > 1;
  const isSvg = Boolean(detail.svgKind);

  return (
    <dialog
      className="rmd"
      id="mdl"
      ref={dialogRef}
      aria-label={detail.title || "Detalhes"}
      onCancel={(event) => {
        event.preventDefault();
        setActivePhotoIndex(0);
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setActivePhotoIndex(0);
          onClose();
        }
      }}
    >
      <button
        className="rmx"
        type="button"
        onClick={() => {
          setActivePhotoIndex(0);
          onClose();
        }}
        aria-label="Fechar"
      >
        <LegacyIcon name="x" />
      </button>

      <div className="md">
        {isSvg ? (
          <div className="mg one">
            <div className="msvg">
              <GuideIllustration kind={detail.svgKind} />
            </div>
          </div>
        ) : activeImgSrc ? (
          <div className={`mg ${hasThumbs ? "" : "one"}`}>
            <img className="mi" id="mImg" src={activeImgSrc} alt={detail.title} />
            {hasThumbs ? (
              <div className="mth">
                {galleryUrls.map((url, idx) => (
                  <button
                    type="button"
                    key={url}
                    aria-pressed={idx === safeIndex}
                    aria-label={`Foto ${idx + 1}`}
                    onClick={() => setActivePhotoIndex(idx)}
                  >
                    <img src={url} alt="" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mb">
          <h3>{detail.title}</h3>
          {detail.subtitle ? (
            <p>
              <b>{detail.subtitle}</b>
            </p>
          ) : null}
          {detail.description ? <p>{detail.description}</p> : null}

          {Array.isArray(detail.chips) && detail.chips.length > 0 ? (
            <div className="chips2">
              {detail.chips.map((chip) => (
                <span key={chip}>{chip}</span>
              ))}
            </div>
          ) : null}

          {Array.isArray(detail.rows) && detail.rows.length > 0 ? (
            <ul>
              {detail.rows.map((row) => (
                <li key={row}>{row}</li>
              ))}
            </ul>
          ) : null}

          <p style={{ fontSize: "0.8rem", opacity: 0.72 }}>
            {isSvg
              ? "Ilustração e referências informativas."
              : "Dados carregados do catálogo e referências informativas."}
          </p>

          <div className="lact">
            {detail.action ? (
              <button
                className="btn"
                type="button"
                onClick={() => {
                  detail.action();
                  setActivePhotoIndex(0);
                  onClose();
                }}
              >
                {detail.actionLabel || "Escolher esta opção"}
              </button>
            ) : null}
            <button
              className="btn ghost"
              type="button"
              onClick={() => {
                setActivePhotoIndex(0);
                onClose();
              }}
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
