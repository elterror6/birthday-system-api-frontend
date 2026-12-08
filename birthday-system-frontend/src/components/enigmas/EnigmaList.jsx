import { useCallback, useEffect, useState } from "react";
import Header from "../Header.jsx";
import Candado from "./Candado.jsx";
import EnigmaCard from "./EnigmaCard.jsx";
import { getAllEnigmas } from "../../utils/apicalls.js";

const SKELETON_COUNT = 6;

function getUnlockedNumbers(enigmas, numerosCandadoDesbloqueados = []) {
  const digitsByPosition = [null, null, null];

  if (Array.isArray(numerosCandadoDesbloqueados)) {
    numerosCandadoDesbloqueados.forEach((value) => {
      const number = Number(value);
      if (number === 0) digitsByPosition[0] = 0;
      else if (number === 1) digitsByPosition[1] = 1;
      else if (number === 3) digitsByPosition[2] = 3;
    });
  }

  // Respaldo: algunos registros pueden incluir numeroCandado directamente.
  if (digitsByPosition.every((digit) => digit == null)) {
    enigmas.forEach((enigma) => {
      const record = enigma ?? {};
      if (record.complete !== true && record.completed !== true && record.resuelto !== true && record.desbloqueado !== true) {
        return;
      }

      const number = Number(record.numeroCandado);
      if (number === 0) digitsByPosition[0] = 0;
      else if (number === 1) digitsByPosition[1] = 1;
      else if (number === 3) digitsByPosition[2] = 3;
    });
  }

  return digitsByPosition;
}

export default function EnigmaList() {
  const [enigmas, setEnigmas] = useState([]);
  const [numerosCandadoDesbloqueados, setNumerosCandadoDesbloqueados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [settledCards, setSettledCards] = useState(() => new Set());

  const markCardSettled = useCallback((key) => {
    setSettledCards((current) => {
      if (current.has(key)) return current;
      const next = new Set(current);
      next.add(key);
      return next;
    });
  }, []);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(false);
    setSettledCards(new Set());

    getAllEnigmas()
      .then((response) => {
        if (!active) return;

        const enigmaList = Array.isArray(response)
          ? response
          : response?.enigmas ?? response?.data ?? [];

        const sortedEnigmas = (Array.isArray(enigmaList) ? enigmaList : [])
          .slice()
          .sort((first, second) => {
            const firstId = Number(first?.id ?? first?.idenigma ?? first?._id);
            const secondId = Number(second?.id ?? second?.idenigma ?? second?._id);

            if (Number.isInteger(firstId) && Number.isInteger(secondId)) {
              return firstId - secondId;
            }

            return String(first?.id ?? first?.idenigma ?? first?._id ?? "")
              .localeCompare(String(second?.id ?? second?.idenigma ?? second?._id ?? ""));
          });

        setEnigmas(sortedEnigmas);
        setNumerosCandadoDesbloqueados(
          Array.isArray(response?.numerosCandadoDesbloqueados)
            ? response.numerosCandadoDesbloqueados
            : [],
        );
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
  }, [retry]);

  const unlockedNumbers = getUnlockedNumbers(enigmas, numerosCandadoDesbloqueados);

  return (
    <div className="enigmas-page">
      <Header />
      <main className="enigmas-content">
        <div className="enigmas-heading-row">
          <div>
            <p className="enigmas-eyebrow">EL ARCHIVO</p>
            <h1 className="enigmas-heading">Enigmas</h1>
            <p className="enigmas-description">
              Explora los casos y encuentra la verdad que esconden.
            </p>
          </div>
          {!loading && !error && (
            <span className="enigmas-count">
              {enigmas.length} {enigmas.length === 1 ? "caso" : "casos"}
            </span>
          )}
        </div>

        {!loading && !error && <Candado unlockedNumbers={unlockedNumbers} />}

        {(loading || (!error && enigmas.length > 0 && settledCards.size < enigmas.length)) && (
          <div className="enigma-loading-progress">
            <div className="enigma-loading-progress-copy" role="status" aria-live="polite">
              {loading
                ? "Buscando enigmas…"
                : `Cargando tarjetas ${settledCards.size} de ${enigmas.length}`}
            </div>
            <div
              className={`enigma-loading-progress-track${loading ? " is-indeterminate" : ""}`}
              role="progressbar"
              aria-label={loading ? "Buscando enigmas" : "Carga de tarjetas"}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={loading ? undefined : Math.round((settledCards.size / enigmas.length) * 100)}
            >
              <span
                className="enigma-loading-progress-fill"
                style={loading ? undefined : { width: `${(settledCards.size / enigmas.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        <section
          className="enigma-grid"
          aria-label="Lista de enigmas"
          aria-busy={loading || (!error && settledCards.size < enigmas.length)}
        >
          {loading &&
            Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <EnigmaCardSkeleton key={index} />
            ))}

          {!loading && error && (
            <div className="enigmas-state" role="alert">
              <h2>No se pudieron cargar los enigmas</h2>
              <p>Comprueba la conexión e inténtalo de nuevo.</p>
              <button
                className="enigmas-retry-button"
                type="button"
                onClick={() => setRetry((current) => current + 1)}
              >
                Reintentar
              </button>
            </div>
          )}

          {!loading && !error && enigmas.length === 0 && (
            <div className="enigmas-state">
              <h2>Aún no hay enigmas</h2>
              <p>Cuando haya casos disponibles, aparecerán aquí.</p>
            </div>
          )}

          {!loading &&
            !error &&
            enigmas.map((enigma, index) => (
              <EnigmaCard
                key={enigma.idenigma ?? enigma.id ?? enigma._id ?? index}
                progressKey={enigma.idenigma ?? enigma.id ?? enigma._id ?? index}
                onImageSettled={markCardSettled}
                enigma={enigma}
              />
            ))}
        </section>
      </main>
    </div>
  );
}

function EnigmaCardSkeleton() {
  return (
    <article className="enigma-card enigma-card-skeleton" aria-hidden="true">
      <div className="enigma-skeleton-image enigma-skeleton-block" />
      <div className="enigma-card-content">
        <div className="enigma-skeleton-title">
          <span className="enigma-skeleton-block" />
          <span className="enigma-skeleton-block" />
        </div>
        <div className="enigma-skeleton-button enigma-skeleton-block" />
      </div>
    </article>
  );
}
