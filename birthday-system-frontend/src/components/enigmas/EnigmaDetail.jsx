import { useEffect, useState } from "react";
import Header from "../Header.jsx";
import PistaList from "./PistaList.jsx";
import { getEnigma, getAllPistasDeEnigma } from "../../utils/apicalls.js";

export default function EnigmaDetail({ idenigma }) {
  const [enigma, setEnigma] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [statementHtml, setStatementHtml] = useState("");
  const [statementLoading, setStatementLoading] = useState(false);
  const [statementError, setStatementError] = useState(false);
  const [pistas, setPistas] = useState([]);
  const [pistasLoading, setPistasLoading] = useState(true);
  const [pistasError, setPistasError] = useState(false);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(false);

    getEnigma(idenigma)
      .then((response) => {
        if (!active) return;
        setEnigma(response?.enigma ?? response?.data ?? response);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idenigma, retry]);

  useEffect(() => {
    let active = true;

    setPistasLoading(true);
    setPistasError(false);

    getAllPistasDeEnigma(idenigma)
      .then((response) => {
        if (!active) return;
        const list = Array.isArray(response)
          ? response
          : response?.pistas ?? response?.data ?? [];
        setPistas(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setPistasError(true);
      })
      .finally(() => {
        if (active) setPistasLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idenigma, retry]);

  const record = enigma ?? {};
  const namesById = {
    1: "Escena del crimen",
    2: "Interrogatorio",
    3: "Documentos clasificados",
  };
  const numericId = Number(record.idenigma ?? record.id ?? record._id ?? idenigma);
  const title = Number.isInteger(numericId)
    ? namesById[numericId] ?? record.titulo ?? record.title ?? `Enigma ${numericId}`
    : record.titulo ?? record.title ?? `Enigma ${idenigma}`;
  const statementValue =
    record.body ??
    record.enunciado ??
    record.statement ??
    record.descripcion ??
    record.description;
  const statement = typeof statementValue === "string"
    ? statementValue
    : Array.isArray(statementValue)
      ? statementValue.join("\n")
      : "No hay un enunciado disponible para este enigma.";

  useEffect(() => {
    if (!statementValue || typeof statementValue !== "string") {
      setStatementHtml("");
      setStatementLoading(false);
      setStatementError(false);
      return;
    }

    const rawPath = typeof statementValue === "string"
      ? statementValue
      : "";
    const normalizedPath = rawPath
      .trim()
      .replace(/^\.?(?:\/)?public\//, "/")
      .replace(/^\.\//, "/")
      .replace(/^enunciados\//, "/enunciados/");
    const isHtmlRoute = /\.html?(?:\?.*)?(?:#.*)?$/i.test(normalizedPath);

    if (!isHtmlRoute) {
      setStatementHtml("");
      setStatementLoading(false);
      setStatementError(false);
      return;
    }

    let active = true;

    setStatementLoading(true);
    setStatementError(false);
    setStatementHtml("");

    const routeUrl = normalizedPath.startsWith("http://") || normalizedPath.startsWith("https://")
      ? normalizedPath
      : new URL(normalizedPath.replace(/^\/+/, "/"), window.location.origin).toString();

    const candidates = [routeUrl];
    const fallbackPath = `/enunciados/enigma-${Number.isInteger(numericId) ? numericId : idenigma}.html`;
    if (routeUrl !== new URL(fallbackPath, window.location.origin).toString()) {
      candidates.push(new URL(fallbackPath, window.location.origin).toString());
    }

    const loadStatement = async () => {
      let lastError;

      for (const candidate of candidates) {
        try {
          const response = await fetch(candidate);
          if (!response.ok) throw new Error(`No se pudo cargar el enunciado (${response.status})`);
          return await response.text();
        } catch (error) {
          lastError = error;
        }
      }

      throw lastError;
    };

    loadStatement()
      .then((html) => {
        if (!active) return;

        const parser = new DOMParser();
        const documentFragment = parser.parseFromString(html, "text/html");

        documentFragment.querySelectorAll("script, style, iframe, object, embed").forEach((element) => element.remove());
        documentFragment.querySelectorAll("*").forEach((element) => {
          Array.from(element.attributes).forEach((attribute) => {
            if (/^on/i.test(attribute.name)) element.removeAttribute(attribute.name);
          });
        });

        setStatementHtml(documentFragment.body.innerHTML);
      })
      .catch(() => {
        if (active) setStatementError(true);
      })
      .finally(() => {
        if (active) setStatementLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statementValue]);

  return (
    <div className="enigma-detail-page">
      <Header />
      <main className="enigma-detail-content">
        <a className="enigma-detail-back" href="/home" aria-label="Volver a enigmas" title="Volver a enigmas">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M19 12H5M11 18l-6-6 6-6" />
          </svg>
        </a>

        {loading && (
          <section className="enigma-detail-card enigma-detail-loading" aria-busy="true">
            <div className="enigma-detail-skeleton eyebrow" />
            <div className="enigma-detail-skeleton title" />
            <div className="enigma-detail-skeleton line" />
            <div className="enigma-detail-skeleton line short" />
          </section>
        )}

        {!loading && error && (
          <section className="enigma-detail-card enigma-detail-state" role="alert">
            <p className="enigma-detail-eyebrow">CASO {idenigma}</p>
            <h1>No se pudo cargar el enigma</h1>
            <p>Comprueba la conexión e inténtalo de nuevo.</p>
            <button
              className="enigma-detail-retry"
              type="button"
              onClick={() => setRetry((current) => current + 1)}
            >
              Reintentar
            </button>
          </section>
        )}

        {!loading && !error && (
          <article className="enigma-detail-card">
            <p className="enigma-detail-eyebrow">CASO {idenigma}</p>
            <h1 className="enigma-detail-title">{title}</h1>
            <div className="enigma-detail-divider" aria-hidden="true" />
            <section className="enigma-detail-statement" aria-label="Enunciado del enigma" aria-busy={statementLoading}>
              {statementLoading && <p>Cargando enunciado…</p>}
              {statementError && <p>No se pudo cargar el enunciado.</p>}
              {!statementLoading && !statementError && statementHtml && (
                <div dangerouslySetInnerHTML={{ __html: statementHtml }} />
              )}
              {!statementLoading && !statementError && !statementHtml && (
                <p>{statement}</p>
              )}
            </section>

            {!pistasLoading && !pistasError && <PistaList pistas={pistas} />}
          </article>
        )}
      </main>
    </div>
  );
}
