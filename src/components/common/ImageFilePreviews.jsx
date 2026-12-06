import { useEffect, useRef } from "react";

/* Prévia de uma foto selecionada (antes do envio), com remover e, opcionalmente, "definir como capa". */
function FilePreview({ file, isCover, onRemove, onSetCover, disabled, buttonClassName }) {
  const imageRef = useRef(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    imageRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, width: 110 }}>
      <img
        ref={imageRef}
        alt={`Prévia de ${file.name}`}
        style={{
          width: 110,
          height: 75,
          objectFit: "cover",
          borderRadius: 8,
          outline: isCover ? "3px solid #f5b800" : "none",
        }}
      />
      {onSetCover &&
        (isCover ? (
          <small style={{ fontWeight: 700, textAlign: "center" }}>★ Capa</small>
        ) : (
          <button
            type="button"
            className={buttonClassName}
            disabled={disabled}
            aria-label={`Definir ${file.name} como capa`}
            onClick={onSetCover}
          >
            Definir capa
          </button>
        ))}
      <button
        type="button"
        className={buttonClassName}
        disabled={disabled}
        aria-label={`Remover ${file.name}`}
        onClick={onRemove}
      >
        Remover
      </button>
    </div>
  );
}

/**
 * Lista de prévias. `coverIndex` e `onSetCover` são opcionais: quando informados,
 * o usuário escolhe qual foto será a capa do local.
 */
export default function ImageFilePreviews({
  files,
  onRemove,
  coverIndex = null,
  onSetCover = null,
  disabled = false,
  buttonClassName = "btn ghost xs",
}) {
  if (!files.length) return null;
  return (
    <div aria-label="Prévia das imagens selecionadas" style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "8px 0" }}>
      {files.map((file, index) => (
        <FilePreview
          key={`${file.name}-${index}`}
          file={file}
          isCover={onSetCover ? index === coverIndex : false}
          onRemove={() => onRemove(index)}
          onSetCover={onSetCover ? () => onSetCover(index) : null}
          disabled={disabled}
          buttonClassName={buttonClassName}
        />
      ))}
    </div>
  );
}
