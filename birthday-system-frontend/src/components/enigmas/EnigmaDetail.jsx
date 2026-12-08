import { useEffect, useMemo, useState } from "react";
import Header from "../Header.jsx";
import PistaList from "./PistaList.jsx";
import { getEnigma, getAllPistasDeEnigma, setSolucion } from "../../utils/apicalls.js";
import { navigate } from "../../utils/navigation.js";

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
  const [respuesta, setRespuesta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [solution, setSolution] = useState("");
  const [solutionLoading, setSolutionLoading] = useState(false);
  const [solutionResult, setSolutionResult] = useState(null);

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

    const baseUrl = import.meta.env.BASE_URL.replace(/\/+$/, "") || "";
    const toPublicUrl = (path) => {
      if (/^https?:\/\//i.test(path)) return path;
      const relativePath = path.replace(/^\/+/, "");
      return new URL(`${baseUrl}/${relativePath}`.replace(/\/+/g, "/"), window.location.origin).toString();
    };

    const routeUrl = toPublicUrl(normalizedPath);
    const candidates = [routeUrl];
    const fallbackPath = `enunciados/enigma-${Number.isInteger(numericId) ? numericId : idenigma}.html`;
    const fallbackUrl = toPublicUrl(fallbackPath);
    if (routeUrl !== fallbackUrl) {
      candidates.push(fallbackUrl);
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

        documentFragment.querySelectorAll("img[src], source[src], video[src]").forEach((element) => {
          const src = element.getAttribute("src");
          if (src && !/^https?:\/\//i.test(src) && !/^data:/i.test(src)) {
            const publicPath = src.startsWith("/")
              ? src.replace(/^\/+/, "")
              : src.replace(/^\.\/+/, "").replace(/^\.\.\/+/, "");
            element.setAttribute("src", `${baseUrl}/${publicPath}`);
          }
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

  const handleSolutionSubmit = async (event) => {
    event.preventDefault();

    const proposedSolution = solution.trim();
    if (!proposedSolution || solutionLoading) return;

    setSolutionLoading(true);
    setSolutionResult(null);

    try {
      const response = await setSolucion(idenigma, proposedSolution);
      const correct = Boolean(
        response?.correcta ??
        response?.correct ??
        response?.acierto ??
        response?.resuelto ??
        response?.success,
      );

      setSolutionResult({
        correct,
        message: response?.message ?? response?.mensaje ?? (correct
          ? "La respuesta es correcta."
          : "La respuesta no es correcta."),
      });

      if (correct) {
        window.setTimeout(() => navigate("/home"), 1400);
      }
    } catch {
      setSolutionResult({
        correct: false,
        message: "No se pudo comprobar la respuesta. Inténtalo de nuevo.",
      });
    } finally {
      setSolutionLoading(false);
    }
  };

  return (
    <div className="enigma-detail-page">
      <Header />
      <main className="enigma-detail-content">
        <a
          className="enigma-detail-back"
          href={`${import.meta.env.BASE_URL}home`}
          aria-label="Volver a enigmas"
          title="Volver a enigmas"
          onClick={(event) => {
            event.preventDefault();
            navigate("/home");
          }}
        >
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

            <section className="solution-section" aria-labelledby="solution-title">
              <div className="solution-heading">
                <p className="solution-eyebrow">CASO ABIERTO</p>
                <h2 id="solution-title">Introduce tu solución</h2>
              </div>

              <form className="solution-form" onSubmit={handleSolutionSubmit}>
                <label className="solution-label" htmlFor="solution-answer">
                  Respuesta
                </label>
                <div className="solution-controls">
                  <input
                    id="solution-answer"
                    className="solution-input"
                    type="text"
                    value={solution}
                    onChange={(event) => setSolution(event.target.value)}
                    placeholder="Escribe tu respuesta"
                    autoComplete="off"
                    disabled={solutionLoading}
                  />
                  <button className="solution-submit" type="submit" disabled={solutionLoading || !solution.trim()}>
                    {solutionLoading ? "Comprobando…" : "Comprobar"}
                  </button>
                </div>
              </form>
            </section>

            {!pistasLoading && !pistasError && <PistaList pistas={pistas} />}
          </article>
        )}
      </main>

      {solutionResult && (
        <div className="solution-modal-backdrop" role="presentation">
          <section
            className={`solution-modal${solutionResult.correct ? " is-correct" : " is-wrong"}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="solution-modal-title"
          >
            <span className="solution-modal-mark" aria-hidden="true">
              {solutionResult.correct ? "✓" : "×"}
            </span>
            <p className="solution-modal-eyebrow">
              {solutionResult.correct ? "RESPUESTA CORRECTA" : "RESPUESTA INCORRECTA"}
            </p>
            <h2 id="solution-modal-title">{solutionResult.message}</h2>
            {solutionResult.correct ? (
              <p className="solution-modal-note">Volviendo al archivo…</p>
            ) : (
              <button
                className="solution-modal-close"
                type="button"
                onClick={() => setSolutionResult(null)}
              >
                Intentar de nuevo
              </button>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
