import { dataBR, moeda } from "./utils";

export default function TabelaParcelas({ parcelas, carregando, onSelecionar }) {
  const parcelasNaoQuitadas = parcelas.filter((p) => p.status !== "quitada");

  const proximaParcela = parcelasNaoQuitadas[0] || null;

  return (
    <div style={styles.listaBox}>
      <h4 style={styles.subtitulo}>Parcelas</h4>

      {proximaParcela && (
        <div style={styles.proximaCard}>
          <div>
            <strong>📅 Próxima parcela</strong>
            <p style={styles.proximaTexto}>
              Parcela {proximaParcela.numero} · Vencimento{" "}
              {dataBR(proximaParcela.vencimento)}
            </p>
            <p style={styles.proximaTexto}>
              Saldo: <strong>{moeda(proximaParcela.saldo)}</strong>
            </p>
          </div>

          <button
            onClick={() => onSelecionar(proximaParcela)}
            style={styles.receberBotao}
          >
            💰 Receber
          </button>
        </div>
      )}

      {carregando ? (
        <p>Carregando parcelas...</p>
      ) : parcelas.length === 0 ? (
        <p style={styles.vazio}>Nenhuma parcela gerada para esta venda.</p>
      ) : (
        <div style={styles.scrollParcelas}>
          <table style={styles.tabela}>
            <thead>
              <tr>
                <th style={styles.th}>Nº</th>
                <th style={styles.th}>Vencimento</th>
                <th style={styles.th}>Valor</th>
                <th style={styles.th}>Pago</th>
                <th style={styles.th}>Saldo</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>

            <tbody>
              {parcelas.map((p) => {
                const ehProxima = p.id === proximaParcela?.id;
                const ehVencida = p.status === "vencida";
                const ehQuitada = p.status === "quitada";

                return (
                  <tr
                    key={p.id}
                    onClick={() => {
                      if (!ehQuitada) onSelecionar(p);
                    }}
                    style={{
                      ...styles.tr,
                      ...(ehProxima ? styles.proximaLinha : {}),
                      ...(ehVencida ? styles.vencidaLinha : {}),
                      cursor: ehQuitada ? "default" : "pointer",
                      opacity: ehQuitada ? 0.7 : 1,
                    }}
                  >
                    <td style={styles.td}>{p.numero}</td>
                    <td style={styles.td}>{dataBR(p.vencimento)}</td>
                    <td style={styles.td}>{moeda(p.valor)}</td>
                    <td style={styles.td}>{moeda(p.valor_pago)}</td>
                    <td style={styles.td}>{moeda(p.saldo)}</td>
                    <td style={styles.td}>
                      <Status status={p.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Status({ status }) {
  const cores = {
    aberta: { bg: "#EFF6FF", color: "#1D4ED8", texto: "Aberta" },
    parcial: { bg: "#FEF3C7", color: "#92400E", texto: "Parcial" },
    quitada: { bg: "#DCFCE7", color: "#166534", texto: "Quitada" },
    vencida: { bg: "#FEE2E2", color: "#991B1B", texto: "Vencida" },
  };

  const item = cores[status] || {
    bg: "#F3F4F6",
    color: "#374151",
    texto: status || "---",
  };

  return (
    <span
      style={{
        background: item.bg,
        color: item.color,
        borderRadius: 999,
        padding: "5px 9px",
        fontSize: 12,
        fontWeight: 900,
      }}
    >
      {item.texto}
    </span>
  );
}

const styles = {
  listaBox: {
    marginTop: 16,
  },

  subtitulo: {
    margin: "16px 0 10px 0",
    fontSize: 16,
  },

  vazio: {
    color: "#64748B",
  },

  proximaCard: {
    background: "#EFF6FF",
    border: "1px solid #BFDBFE",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
    flexWrap: "wrap",
  },

  proximaTexto: {
    margin: "5px 0 0 0",
    color: "#334155",
  },

  receberBotao: {
    padding: "10px 14px",
    border: "none",
    borderRadius: 10,
    background: "#16A34A",
    color: "#fff",
    fontWeight: 900,
    cursor: "pointer",
  },

  scrollParcelas: {
    maxHeight: 520,
    overflowY: "auto",
    overflowX: "auto",
    border: "1px solid #E5E7EB",
    borderRadius: 14,
  },

  tabela: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 750,
  },

  th: {
    position: "sticky",
    top: 0,
    zIndex: 10,
    textAlign: "left",
    padding: "11px 10px",
    background: "#F8FAFC",
    borderBottom: "1px solid #CBD5E1",
  },

  tr: {
    transition: "background .15s ease",
  },

  proximaLinha: {
    background: "#EFF6FF",
    fontWeight: 800,
  },

  vencidaLinha: {
    background: "#FEF2F2",
    color: "#991B1B",
    fontWeight: 800,
  },

  td: {
    padding: "10px",
    borderBottom: "1px solid #E5E7EB",
  },
};