import { useState } from "react";

export default function PistaSobre({ pista, index = 0 }) {
  const [stage, setStage] = useState("closed");

  const text = typeof pista === "string"
    ? pista
    : pista?.clue ?? pista?.body ?? pista?.texto ?? pista?.descripcion ?? pista?.pista ?? "Pista sin contenido";
  const title = pista?.titulo ?? pista?.title ?? `Pista ${pista?.id ?? index + 1}`;

  const handleClick = () => {
    if (stage === "closed") {
      setStage("shaking");
      window.setTimeout(() => setStage("ready"), 650);
      return;
    }

    if (stage === "ready") setStage("open");
  };

  const isOpen = stage === "open";

  return (
    <article className={`pista-sobre pista-sobre--${stage}${isOpen ? " is-open" : ""}`}>
      <button
        className="pista-sobre-button"
        type="button"
        onClick={handleClick}
        aria-expanded={isOpen}
        aria-label={isOpen ? `${title} abierta` : `Abrir ${title}`}
      >
        <span className="pista-sobre-shadow" aria-hidden="true" />
        <span className="pista-sobre-back" aria-hidden="true">
          <span className="pista-sobre-flap" />
        </span>

        {!isOpen && (
          <>
            <span className="pista-sobre-front" aria-hidden="true">
              <span className="pista-sobre-label">PISTA</span>
            </span>
            <span className="pista-sobre-seal" aria-hidden="true">
              <span>{index + 1}</span>
            </span>
          </>
        )}

        {isOpen && (
          <span className="pista-sobre-letter">
            <span className="pista-sobre-letter-watermark" aria-hidden="true">
              CONFIDENCIAL
            </span>
            <span className="pista-sobre-letter-title">{title}</span>
            <span className="pista-sobre-letter-text">{text}</span>
          </span>
        )}
      </button>
    </article>
  );
}
