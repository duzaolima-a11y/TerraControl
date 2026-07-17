export default function TimelineVenda({ eventos = [], venda }) {
  const eventosExibidos = montarEventos(eventos, venda);

  return (
    <section style={styles.card}>
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>📜 Linha do tempo</h3>
          <p style={styles.subtitle}>
            Histórico comercial, financeiro e documental da venda.
          </p>
        </div>

        <span style={styles.total}>
          {eventosExibidos.length} evento(s)
        </span>
      </div>

      {eventosExibidos.length === 0 ? (
        <p style={styles.empty}>Nenhum evento registrado ainda.</p>
      ) : (
        <div style={styles.timeline}>
          {eventosExibidos.map((evento, index) => {
            const visual = obterVisual(evento.tipo);

            return (
              <div key={evento.id || `inicial-${index}`} style={styles.item}>
                <div
                  style={{
                    ...styles.icon,
                    background: visual.background,
                    color: visual.color,
                  }}
                >
                  {visual.icon}
                </div>

                <div style={styles.content}>
                  <div style={styles.top}>
                    <strong style={styles.eventTitle}>
                      {evento.titulo}
                    </strong>

                    <time style={styles.date}>
                      {dataHoraBR(evento.criado_em)}
                    </time>
                  </div>

                  {evento.descricao && (
                    <p style={styles.description}>
                      {evento.descricao}
                    </p>
                  )}

                  {evento.referencia_tipo && (
                    <span style={styles.reference}>
                      {formatarReferencia(evento.referencia_tipo)}
                      {evento.referencia_id
                        ? ` #${evento.referencia_id}`
                        : ""}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function montarEventos(eventos, venda) {
  const lista = Array.isArray(eventos) ? [...eventos] : [];

  const existeVendaCriada = lista.some(
    (evento) => evento.tipo === "venda_criada"
  );

  if (!existeVendaCriada && venda?.data_venda) {
    lista.push({
      id: "venda-inicial",
      tipo: "venda_criada",
      titulo: "Venda criada",
      descricao: `Venda #${venda.id} registrada para o lote ${
        venda.lote_id || "---"
      }.`,
      criado_em: venda.data_venda,
      referencia_tipo: "venda",
      referencia_id: venda.id,
    });
  }

  if (venda?.status === "cancelada") {
    const existeCancelamento = lista.some(
      (evento) => evento.tipo === "venda_cancelada"
    );

    if (!existeCancelamento) {
      lista.push({
        id: "cancelamento-inicial",
        tipo: "venda_cancelada",
        titulo: "Venda cancelada",
        descricao:
          venda.motivo_cancelamento || "Sem motivo informado.",
        criado_em: venda.cancelada_em,
        referencia_tipo: "venda",
        referencia_id: venda.id,
      });
    }
  }

  return lista.sort(
    (a, b) =>
      new Date(b.criado_em || 0).getTime() -
      new Date(a.criado_em || 0).getTime()
  );
}

function obterVisual(tipo) {
  const mapa = {
    venda_criada: {
      icon: "🛒",
      background: "#DCFCE7",
      color: "#166534",
    },

    venda_cancelada: {
      icon: "❌",
      background: "#FEE2E2",
      color: "#991B1B",
    },

    parcelas_geradas: {
      icon: "📅",
      background: "#DBEAFE",
      color: "#1D4ED8",
    },

    pagamento_parcial: {
      icon: "💵",
      background: "#FEF3C7",
      color: "#92400E",
    },

    parcela_quitada: {
      icon: "✅",
      background: "#DCFCE7",
      color: "#166534",
    },

    recibo_gerado: {
      icon: "🧾",
      background: "#EDE9FE",
      color: "#6D28D9",
    },

    contrato_gerado: {
      icon: "📄",
      background: "#E0F2FE",
      color: "#0369A1",
    },

    renegociacao_criada: {
      icon: "🔄",
      background: "#FFEDD5",
      color: "#C2410C",
    },

    venda_quitada: {
      icon: "🏁",
      background: "#DCFCE7",
      color: "#166534",
    },
  };

  return (
    mapa[tipo] || {
      icon: "•",
      background: "#F1F5F9",
      color: "#475569",
    }
  );
}

function formatarReferencia(tipo) {
  const mapa = {
    venda: "Venda",
    parcela: "Parcela",
    recebimento: "Recebimento",
    documento: "Documento",
    renegociacao: "Renegociação",
  };

  return mapa[tipo] || tipo;
}

function dataHoraBR(valor) {
  if (!valor) return "Data não informada";

  return new Date(valor).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

const styles = {
  card: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    boxShadow: "0 8px 20px rgba(15,23,42,.05)",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 16,
  },

  title: {
    margin: 0,
    fontSize: 18,
  },

  subtitle: {
    margin: "5px 0 0 0",
    color: "#64748B",
    fontSize: 14,
  },

  total: {
    background: "#F1F5F9",
    color: "#475569",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 800,
  },

  empty: {
    color: "#64748B",
  },

  timeline: {
    display: "grid",
    gap: 12,
  },

  item: {
    display: "grid",
    gridTemplateColumns: "42px minmax(0, 1fr)",
    gap: 12,
    position: "relative",
  },

  icon: {
    width: 42,
    height: 42,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    fontSize: 18,
    fontWeight: 900,
  },

  content: {
    background: "#F8FAFC",
    border: "1px solid #E5E7EB",
    borderRadius: 12,
    padding: 12,
    minWidth: 0,
  },

  top: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
    flexWrap: "wrap",
  },

  eventTitle: {
    color: "#0F172A",
  },

  date: {
    color: "#64748B",
    fontSize: 12,
  },

  description: {
    margin: "7px 0 0 0",
    color: "#475569",
    lineHeight: 1.45,
  },

  reference: {
    display: "inline-block",
    marginTop: 8,
    padding: "4px 8px",
    borderRadius: 999,
    background: "#E2E8F0",
    color: "#475569",
    fontSize: 11,
    fontWeight: 800,
  },
};