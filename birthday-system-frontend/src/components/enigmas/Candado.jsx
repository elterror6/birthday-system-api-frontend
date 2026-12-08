import { useEffect, useMemo, useState } from "react";

const RUEDAS = 3;
const POSICIONES = Array.from({ length: RUEDAS }, (_, index) => index);

export default function Candado({ unlockedNumbers = [null, null, null] }) {
  const numerosDesbloqueados = useMemo(() => {
    if (!Array.isArray(unlockedNumbers)) return [null, null, null];

    return POSICIONES.map((position) => {
      const value = String(unlockedNumbers[position] ?? "").trim();
      return /^\d$/.test(value) ? Number(value) : null;
    });
  }, [unlockedNumbers]);

  const cantidadDesbloqueados = numerosDesbloqueados.filter((number) => number != null).length;

  const [ticks, setTicks] = useState(() => POSICIONES.map(() => 0));
  const [settling, setSettling] = useState(() => POSICIONES.map(() => false));

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setTicks(numerosDesbloqueados.map((number) => number ?? 0));
      setSettling(POSICIONES.map(() => false));
      return undefined;
    }

    const revealTimers = [];
    const spinIntervals = [];
    const resolvedIndexes = numerosDesbloqueados
      .map((number, index) => number == null ? null : index)
      .filter((index) => index != null);

    const lockedIndexes = numerosDesbloqueados
      .map((number, index) => number == null ? index : null)
      .filter((index) => index != null);

    if (resolvedIndexes.length > 0) {
      setSettling((current) => {
        const next = [...current];
        resolvedIndexes.forEach((index) => {
          next[index] = true;
        });
        return next;
      });

      resolvedIndexes.forEach((index) => {
        const number = numerosDesbloqueados[index];

        spinIntervals[index] = window.setInterval(() => {
          setTicks((current) => {
            const next = [...current];
            let randomDigit;

            do {
              randomDigit = Math.floor(Math.random() * 10);
            } while (randomDigit === number || randomDigit === current[index]);

            next[index] = randomDigit;
            return next;
          });
        }, 90);
      });

      resolvedIndexes.forEach((index, resolvedPosition) => {
        const stopDelay = 1450 + resolvedPosition * 900;

        revealTimers.push(window.setTimeout(() => {
          window.clearInterval(spinIntervals[index]);

          setTicks((current) => {
            const next = [...current];
            next[index] = numerosDesbloqueados[index];
            return next;
          });

          setSettling((current) => {
            const next = [...current];
            next[index] = false;
            return next;
          });
        }, stopDelay));
      });
    }

    const lockedInterval = lockedIndexes.length > 0
      ? window.setInterval(() => {
          setTicks((current) =>
            current.map((value, index) =>
              lockedIndexes.includes(index)
                ? (value + 1 + (index % 2)) % 10
                : current[index],
            ),
          );
        }, 420)
      : null;

    return () => {
      revealTimers.forEach((timer) => window.clearTimeout(timer));
      spinIntervals.forEach((spinInterval) => {
        if (spinInterval) window.clearInterval(spinInterval);
      });
      if (lockedInterval) window.clearInterval(lockedInterval);
    };
  }, [numerosDesbloqueados]);

  return (
    <aside className="candado" aria-label={`Candado: ${cantidadDesbloqueados} de ${RUEDAS} números desbloqueados`}>
      <div className="candado-header">
        <span className="candado-icon" aria-hidden="true">
          {cantidadDesbloqueados === RUEDAS ? "\uD83D\uDD13" : "\uD83D\uDD12"}
        </span>
        <div>
          <p className="candado-eyebrow">CÓDIGO SECRETO</p>
          <p className="candado-progress">
            {cantidadDesbloqueados} de {RUEDAS} números desbloqueados
          </p>
        </div>
      </div>

      <div className="candado-wheels" aria-hidden="true">
        {POSICIONES.map((wheelIndex) => {
          const isUnlocked = numerosDesbloqueados[wheelIndex] != null;
          return (
            <div
              className={`candado-wheel${isUnlocked ? " is-unlocked" : " is-locked"}${settling[wheelIndex] ? " is-settling" : ""}`}
              key={wheelIndex}
              style={{ "--wheel-delay": `${wheelIndex * 35}ms` }}
            >
              <span>
                {settling[wheelIndex]
                  ? ticks[wheelIndex]
                  : (isUnlocked ? numerosDesbloqueados[wheelIndex] : ticks[wheelIndex])}
              </span>
            </div>
          );
        })}
      </div>

      <p className="candado-caption">
        {cantidadDesbloqueados === RUEDAS
          ? "Candado abierto. ¡Has conseguido los tres números!"
          : "Los números ocultos siguen girando"}
      </p>
    </aside>
  );
}
