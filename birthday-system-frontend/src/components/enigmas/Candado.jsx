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

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return undefined;

    const interval = window.setInterval(() => {
      setTicks((current) =>
        current.map((value, index) =>
          numerosDesbloqueados[index] != null
            ? numerosDesbloqueados[index]
            : (value + 1 + (index % 2)) % 10,
        ),
      );
    }, 420);

    return () => window.clearInterval(interval);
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
              className={`candado-wheel${isUnlocked ? " is-unlocked" : " is-locked"}`}
              key={wheelIndex}
              style={{ "--wheel-delay": `${wheelIndex * 35}ms` }}
            >
              <span>{isUnlocked ? numerosDesbloqueados[wheelIndex] : ticks[wheelIndex]}</span>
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
