import { useEffect } from "react";

const enigmaImages = Object.fromEntries(
  Object.entries(
    import.meta.glob("../../assets/enigma*.{png,jpg,jpeg,webp}", {
      eager: true,
      import: "default",
    }),
  ).flatMap(([path, imageUrl]) => {
    const filename = path.split("/").pop().replace(/\.[^.]+$/, "").toLowerCase();
    const numericId = filename.replace(/^enigma/, "");
    return [
      [filename, imageUrl],
      [numericId, imageUrl],
    ];
  }),
);

export default function EnigmaCard({ enigma, progressKey, onImageSettled }) {
  const record = enigma ?? {};
  const id = record.idenigma ?? record.id ?? record._id;
  const title = record.titulo ?? record.title ?? `Enigma ${id ?? ""}`;
  const providedImage =
    record.imagenResumen ??
    record.imagen ??
    record.imageUrl ??
    record.image;
  const localImage = id == null ? null : enigmaImages[String(id).toLowerCase()];
  const image =
    providedImage ??
    localImage ??
    (id != null ? `/images/enigmas/${encodeURIComponent(id)}.jpg` : null);
  const imageProgressKey = progressKey ?? id ?? title;

  useEffect(() => {
    if (!image) onImageSettled?.(imageProgressKey);
  }, [image, imageProgressKey, onImageSettled]);

  const markImageSettled = () => onImageSettled?.(imageProgressKey);

  if (!enigma) return null;

  return (
    <article className="enigma-card">
      <div className="enigma-card-image" aria-label={`Imagen de ${title}`}>
        <div className="enigma-card-image-placeholder" aria-hidden="true">
          <span>EL ENIGMA</span>
          <strong>{id ?? "?"}</strong>
        </div>
        {image && (
          <img
            src={image}
            alt={`Resumen visual de ${title}`}
            loading="eager"
            onLoad={markImageSettled}
            onError={(event) => {
              event.currentTarget.style.display = "none";
              markImageSettled();
            }}
          />
        )}
        <span className="enigma-card-id">Caso {id ?? "—"}</span>
      </div>

      <div className="enigma-card-content">
        <h2 className="enigma-card-title">{title}</h2>
        <a
          className="enigma-card-resolve"
          href={id != null ? `/home/${encodeURIComponent(id)}` : undefined}
          aria-disabled={id == null}
          onClick={id == null ? (event) => event.preventDefault() : undefined}
        >
          Resolver
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}
