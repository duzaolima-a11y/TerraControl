import { cores, styles } from "./styles";

const filtros = ["todos", "disponivel", "vendido", "reservado", "bloqueado"];

function nomeFiltro(filtro) {
  if (filtro === "todos") return "Todos";
  return filtro.charAt(0).toUpperCase() + filtro.slice(1);
}

export default function ToolbarMapa({ modo, filtroStatus, setFiltroStatus }) {
  return (
    <section style={styles.toolbar}>
      <div style={styles.legend}>
        <strong>Legenda:</strong>
        <span><span style={{ ...styles.dot, background: cores.disponivel }} />Disponível</span>
        <span><span style={{ ...styles.dot, background: cores.vendido }} />Vendido</span>
        <span><span style={{ ...styles.dot, background: cores.reservado }} />Reservado</span>
        <span><span style={{ ...styles.dot, background: cores.bloqueado }} />Bloqueado</span>
      </div>

      {modo === "admin" && (
        <div style={styles.filters}>
          <span style={styles.filterLabel}>Filtrar:</span>
          {filtros.map((filtro) => (
            <button
              key={filtro}
              onClick={() => setFiltroStatus(filtro)}
              style={{ ...styles.filterButton, ...(filtroStatus === filtro ? styles.filterActive : {}) }}
            >
              {nomeFiltro(filtro)}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
