import { useEffect } from "react";
import { navigate } from "../../utils/navigation.js";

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
  const namesById = {
    1: "Escena del crimen",
    2: "Interrogatorio",
    3: "Documentos clasificados",
  };
  const descriptionsById = {
    1: "Analiza las pistas, revisa el lugar y descubre qué ocurrió realmente.",
    2: "Escucha las declaraciones y encuentra las contradicciones que revelan la verdad.",
    3: "Examina los documentos ocultos y relaciona cada detalle con el caso.",
  };
  const numericId = Number(id);
  const title = Number.isInteger(numericId)
    ? namesById[numericId] ?? record.titulo ?? record.title ?? `Enigma ${id}`
    : record.titulo ?? record.title ?? `Enigma ${id ?? ""}`;
  const description = Number.isInteger(numericId)
    ? descriptionsById[numericId] ?? record.descripcion ?? record.description ?? "Resuelve las pistas y descubre la verdad que se esconde tras este caso."
    : record.descripcion ?? record.description ?? "Resuelve las pistas y descubre la verdad que se esconde tras este caso.";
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

  const complete = Boolean(
    record.complete ??
    record.completed ??
    record.resuelto ??
    record.resuelta ??
    record.completado ??
    record.unlocked ??
    record.solved,
  );

  if (!enigma) return null;

  return (
    <article className={`enigma-card${complete ? " is-complete" : " is-pending"}`}>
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
        <span
          className={`enigma-card-status${complete ? " is-complete" : " is-pending"}`}
          role="status"
          aria-label={complete ? "Enigma completado" : "Enigma pendiente"}
        >
          <span className="enigma-card-status-dot" aria-hidden="true" />
          {complete ? "Completado" : "Pendiente"}
        </span>
        <span className="enigma-card-id">Caso {id ?? "—"}</span>
      </div>

      <div className="enigma-card-content">
        <h2 className="enigma-card-title">{title}</h2>
        <p className="enigma-card-description">{description}</p>
        <a
          className="enigma-card-resolve"
          href={id != null ? `${import.meta.env.BASE_URL}home/${encodeURIComponent(id)}` : undefined}
          aria-disabled={id == null}
          onClick={(event) => {
            event.preventDefault();
            if (id != null) {
              navigate(`/home/${encodeURIComponent(id)}`);
            }
          }}
        >
          Resolver
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}
