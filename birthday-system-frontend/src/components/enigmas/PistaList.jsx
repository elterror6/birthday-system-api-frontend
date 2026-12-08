import PistaSobre from "./PistaSobre.jsx";

export default function PistaList({ pistas = [] }) {
  const list = Array.isArray(pistas) ? pistas : [];

  if (list.length === 0) return null;

  return (
    <section className="pistas-list" aria-labelledby="pistas-title">
      <div className="pistas-heading">
        <p className="pistas-eyebrow">ARCHIVO RESTRINGIDO</p>
        <h2 id="pistas-title">Pistas disponibles</h2>
      </div>

      <div className="pistas-grid">
        {list.map((pista, index) => (
          <PistaSobre
            key={pista?.idpista ?? pista?.id ?? index}
            pista={pista}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}
