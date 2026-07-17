import Link from "next/link";

export default function DashboardVenda({ venda }) {
  const parcelas = Array.isArray(venda?.parcelas) ? venda.parcelas : [];

  const resumo = parcelas.reduce(
    (acc, parcela) => {
      acc.totalParcelado += Number(parcela.valor || 0);
      acc.recebido += Number(parcela.valor_pago || 0);
      acc.saldo += Number(parcela.saldo || 0);

      if (parcela.status === "quitada") acc.quitadas += 1;
      if (parcela.status === "parcial") acc.parciais += 1;
      if (parcela.status === "vencida") acc.vencidas += 1;

      return acc;
    },
    {
      totalParcelado: 0,
      recebido: 0,
      saldo: 0,
      quitadas: 0,
      parciais: 0,
      vencidas: 0,
    }
  );

  const entrada = Number(venda?.entrada || 0);
  const valorTotal = Number(venda?.valor_total || 0);

  const totalRecebido = entrada + resumo.recebido;

  const saldoVenda =
    parcelas.length > 0
      ? resumo.saldo
      : Math.max(valorTotal - totalRecebido, 0);

  const percentual =
    valorTotal > 0
      ? Math.min((totalRecebido / valorTotal) * 100, 100)
      : 0;

  const proximaParcela =
    parcelas.find((parcela) => parcela.status === "vencida") ||
    parcelas.find(
      (parcela) =>
        parcela.status === "parcial" || parcela.status === "aberta"
    ) ||
    null;

  return (
    <section style={styles.dashboard}>
      <div style={styles.topo}>
        <div>
          <span style={styles.badge}>Venda #{venda.id}</span>

          <h2 style={styles.nome}>
            {venda.clientes?.nome || "Cliente não informado"}
          </h2>

          <p style={styles.identificacao}>
            Lote {venda.lote_id || "---"} · Quadra{" "}
            {venda.lotes?.quadra || "---"} · Lote{" "}
            {venda.lotes?.lote || "---"}
          </p>
        </div>

        <StatusVenda status={venda.status} />
      </div>

      <div style={styles.cards}>
        <Card titulo="Valor da venda" valor={moeda(valorTotal)} />
        <Card
          titulo="Total recebido"
          valor={moeda(totalRecebido)}
          cor="#16A34A"
        />
        <Card
          titulo="Saldo devedor"
          valor={moeda(saldoVenda)}
          cor={saldoVenda > 0 ? "#DC2626" : "#16A34A"}
        />
        <Card titulo="Parcelas quitadas" valor={resumo.quitadas} />
        <Card
          titulo="Parcelas vencidas"
          valor={resumo.vencidas}
          cor={resumo.vencidas > 0 ? "#DC2626" : "#0F172A"}
        />
      </div>

      <div style={styles.progressoBox}>
        <div style={styles.progressoTopo}>
          <div>
            <strong style={styles.progressoTitulo}>
              Progresso financeiro
            </strong>

            <span style={styles.progressoTexto}>
              {percentual.toFixed(1)}% do valor da venda recebido
            </span>
          </div>

          <strong style={styles.percentual}>
            {percentual.toFixed(0)}%
          </strong>
        </div>

        <div style={styles.trilha}>
          <div
            style={{
              ...styles.preenchimento,
              width: `${percentual}%`,
            }}
          />
        </div>
      </div>

      <div style={styles.rodape}>
        {proximaParcela ? (
          <div
            style={{
              ...styles.proximaParcela,
              ...(proximaParcela.status === "vencida"
                ? styles.proximaVencida
                : {}),
            }}
          >
            <div>
              <strong>
                {proximaParcela.status === "vencida"
                  ? "⚠️ Parcela vencida"
                  : "📅 Próxima parcela"}
              </strong>

              <p style={styles.proximaTexto}>
                Parcela {proximaParcela.numero} ·{" "}
                {dataBR(proximaParcela.vencimento)}
              </p>

              <span style={styles.proximaValor}>
                Saldo: {moeda(proximaParcela.saldo)}
              </span>
            </div>
          </div>
        ) : (
          <div style={styles.quitacao}>
            🏁 Todas as parcelas estão quitadas.
          </div>
        )}

        {venda.cliente_id && (
          <Link
            href={`/admin/clientes/${venda.cliente_id}`}
            style={styles.clienteLink}
          >
            👤 Abrir ficha do cliente
          </Link>
        )}
      </div>
    </section>
  );
}

function Card({ titulo, valor, cor = "#0F172A" }) {
  return (
    <div style={styles.card}>
      <span style={styles.cardTitulo}>{titulo}</span>
      <strong style={{ ...styles.cardValor, color: cor }}>
        {valor}
      </strong>
    </div>
  );
}

function StatusVenda({ status }) {
  const configuracoes = {
    ativa: {
      texto: "Venda ativa",
      fundo: "#DCFCE7",
      cor: "#166534",
    },
    cancelada: {
      texto: "Venda cancelada",
      fundo: "#FEE2E2",
      cor: "#991B1B",
    },
    escriturada: {
      texto: "Escriturada",
      fundo: "#DBEAFE",
      cor: "#1D4ED8",
    },
  };

  const item =
    configuracoes[status] || {
      texto: status || "---",
      fundo: "#F1F5F9",
      cor: "#475569",
    };

  return (
    <span
      style={{
        background: item.fundo,
        color: item.cor,
        padding: "8px 13px",
        borderRadius: 999,
        fontWeight: 900,
        fontSize: 13,
      }}
    >
      {item.texto}
    </span>
  );
}

function moeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function dataBR(valor) {
  if (!valor) return "---";

  return new Date(valor).toLocaleDateString("pt-BR");
}

const styles = {
  dashboard: {
    background:
      "linear-gradient(135deg, #0F4C81 0%, #0B3B66 55%, #0F766E 100%)",
    color: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    boxShadow: "0 18px 40px rgba(15,76,129,.22)",
  },

  topo: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 14,
    flexWrap: "wrap",
    marginBottom: 18,
  },

  badge: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: 999,
    background: "rgba(255,255,255,.14)",
    fontSize: 12,
    fontWeight: 900,
    marginBottom: 8,
  },

  nome: {
    margin: 0,
    fontSize: 27,
  },

  identificacao: {
    margin: "7px 0 0 0",
    color: "#DCEEFF",
  },

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
    gap: 10,
    marginBottom: 14,
  },

  card: {
    background: "#fff",
    color: "#0F172A",
    borderRadius: 14,
    padding: 13,
    display: "grid",
    gap: 5,
  },

  cardTitulo: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: 800,
  },

  cardValor: {
    fontSize: 21,
  },

  progressoBox: {
    background: "rgba(255,255,255,.10)",
    border: "1px solid rgba(255,255,255,.18)",
    borderRadius: 15,
    padding: 14,
  },

  progressoTopo: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },

  progressoTitulo: {
    display: "block",
  },

  progressoTexto: {
    display: "block",
    color: "#DCEEFF",
    fontSize: 13,
    marginTop: 3,
  },

  percentual: {
    fontSize: 25,
  },

  trilha: {
    height: 12,
    borderRadius: 999,
    background: "rgba(255,255,255,.18)",
    overflow: "hidden",
  },

  preenchimento: {
    height: "100%",
    background: "#4ADE80",
    borderRadius: 999,
    transition: "width .25s ease",
  },

  rodape: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "stretch",
    gap: 12,
    flexWrap: "wrap",
    marginTop: 14,
  },

  proximaParcela: {
    flex: 1,
    minWidth: 250,
    background: "#EFF6FF",
    color: "#1E3A8A",
    borderRadius: 14,
    padding: 13,
  },

  proximaVencida: {
    background: "#FEF2F2",
    color: "#991B1B",
  },

  proximaTexto: {
    margin: "5px 0",
  },

  proximaValor: {
    fontWeight: 900,
  },

  quitacao: {
    flex: 1,
    minWidth: 250,
    background: "#DCFCE7",
    color: "#166534",
    borderRadius: 14,
    padding: 13,
    fontWeight: 900,
  },

  clienteLink: {
    display: "grid",
    placeItems: "center",
    padding: "12px 15px",
    borderRadius: 12,
    background: "#FFC107",
    color: "#0F4C81",
    textDecoration: "none",
    fontWeight: 900,
  },
};