import { moeda } from "./utils";

export default function ResumoFinanceiro({ parcelas }) {
  const resumo = parcelas.reduce(
    (acc, p) => {
      const valor = Number(p.valor || 0);
      const pago = Number(p.valor_pago || 0);
      const saldo = Number(p.saldo || 0);

      acc.total += valor;
      acc.pago += pago;
      acc.saldo += saldo;

      if (p.status === "quitada") acc.quitadas += 1;
      if (p.status === "parcial") acc.parciais += 1;
      if (p.status === "aberta") acc.abertas += 1;
      if (p.status === "vencida") acc.vencidas += 1;

      return acc;
    },
    {
      total: 0,
      pago: 0,
      saldo: 0,
      quitadas: 0,
      parciais: 0,
      abertas: 0,
      vencidas: 0,
    }
  );

  const percentual =
    resumo.total > 0 ? Math.min((resumo.pago / resumo.total) * 100, 100) : 0;

  return (
    <div>
      <div style={styles.progressBox}>
        <div style={styles.progressHeader}>
          <div>
            <strong style={styles.progressTitle}>Progresso financeiro</strong>
            <span style={styles.progressSub}>
              {percentual.toFixed(1)}% quitado
            </span>
          </div>

          <strong style={styles.percentual}>{percentual.toFixed(0)}%</strong>
        </div>

        <div style={styles.progressTrack}>
          <div
            style={{
              ...styles.progressFill,
              width: `${percentual}%`,
            }}
          />
        </div>
      </div>

      <div style={styles.grid}>
        <MiniCard titulo="Total parcelado" valor={moeda(resumo.total)} />
        <MiniCard titulo="Recebido" valor={moeda(resumo.pago)} cor="#16A34A" />
        <MiniCard titulo="Saldo" valor={moeda(resumo.saldo)} cor="#DC2626" />
        <MiniCard titulo="Abertas" valor={resumo.abertas} />
        <MiniCard titulo="Parciais" valor={resumo.parciais} cor="#F59E0B" />
        <MiniCard titulo="Quitadas" valor={resumo.quitadas} cor="#16A34A" />
        <MiniCard titulo="Vencidas" valor={resumo.vencidas} cor="#DC2626" />
      </div>
    </div>
  );
}

function MiniCard({ titulo, valor, cor = "#0F172A" }) {
  return (
    <div style={styles.card}>
      <span>{titulo}</span>
      <strong style={{ color: cor }}>{valor}</strong>
    </div>
  );
}

const styles = {
  progressBox: {
    background: "#F8FAFC",
    border: "1px solid #E5E7EB",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },

  progressHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
    marginBottom: 10,
  },

  progressTitle: {
    display: "block",
    fontSize: 16,
    color: "#0F172A",
  },

  progressSub: {
    display: "block",
    color: "#64748B",
    fontSize: 13,
    marginTop: 3,
  },

  percentual: {
    fontSize: 24,
    color: "#0F4C81",
  },

  progressTrack: {
    height: 12,
    background: "#E5E7EB",
    borderRadius: 999,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    background: "#16A34A",
    borderRadius: 999,
    transition: "width .25s ease",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
    gap: 10,
  },

  card: {
    background: "#F8FAFC",
    border: "1px solid #E5E7EB",
    borderRadius: 12,
    padding: 12,
    display: "grid",
    gap: 4,
  },
};