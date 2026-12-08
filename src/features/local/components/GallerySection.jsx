import LegacyIcon from "../../../components/common/LegacyIcon";
import SmartPlaceImage from "../../../components/common/SmartPlaceImage";
import SectionHeader from "./SectionHeader";

export default function GallerySection({ place, onOpen }) {
  const photos = place.gallery || [];
  const hasUploaded = Boolean(place.hasPublicPhotos);
  const credited = photos.filter((photo) => photo.uploaded && photo.license);

  return (
    <section className="lsec" id="fotos">
      <div className="wrap">
        <SectionHeader
          icon="image"
          badge="Fotos"
          lead={
            hasUploaded
              ? "Imagens enviadas para este local. Clique para ampliar."
              : "Galeria ilustrativa de apoio visual (sem fotos enviadas para este local ainda)."
          }
        >
          Veja como <em className="hl">é por lá</em>
        </SectionHeader>
        <div className="mosaic rv" id="gal">
          {photos.map((photo, index) => (
            <button
              className="ph"
              type="button"
              key={photo.id || index}
              onClick={() => onOpen(index)}
              aria-label={`Ampliar foto ${index + 1} de ${photos.length}`}
            >
              <SmartPlaceImage
                src={photo.url}
                fallbackSrc={place.heroFallbackUrl}
                alt={`${place.name}, foto ${index + 1}`}
              />
              <span>
                <LegacyIcon name="image" />
                {index + 1}/{photos.length}
              </span>
            </button>
          ))}
        </div>
        {credited.length > 0 && (
          <p className="hint" data-photo-credits style={{ marginTop: 10, fontSize: 13 }}>
            Créditos das fotos:{" "}
            {credited.map((photo, index) => (
              <span key={photo.id || index}>
                {index > 0 ? " · " : ""}
                Foto {photos.indexOf(photo) + 1}: {photo.author || "Autor não informado"},{" "}
                {photo.licenseUrl ? (
                  <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">{photo.license}</a>
                ) : (
                  photo.license
                )}
                {photo.sourceUrl ? (
                  <>
                    {" "}(<a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>)
                  </>
                ) : null}
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
