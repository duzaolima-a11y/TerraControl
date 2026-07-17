export function visualEvento(tipo) {
  const mapa = {
    venda_criada: {
      icone: "🤝",
      background: "#DCFCE7",
      color: "#166534",
    },

    venda_cancelada: {
      icone: "❌",
      background: "#FEE2E2",
      color: "#991B1B",
    },

    parcelas_geradas: {
      icone: "📅",
      background: "#DBEAFE",
      color: "#1D4ED8",
    },

    pagamento_parcial: {
      icone: "💵",
      background: "#FEF3C7",
      color: "#92400E",
    },

    parcela_quitada: {
      icone: "✅",
      background: "#DCFCE7",
      color: "#166534",
    },

    recibo_gerado: {
      icone: "🧾",
      background: "#EDE9FE",
      color: "#6D28D9",
    },

    contrato_gerado: {
      icone: "📑",
      background: "#DBEAFE",
      color: "#1D4ED8",
    },

    documento_enviado: {
      icone: "📤",
      background: "#DBEAFE",
      color: "#1D4ED8",
    },

    documento_assinado: {
      icone: "✍️",
      background: "#DCFCE7",
      color: "#166534",
    },

    documento_arquivado: {
      icone: "🗄️",
      background: "#E5E7EB",
      color: "#374151",
    },

    documento_cancelado: {
      icone: "❌",
      background: "#FEE2E2",
      color: "#991B1B",
    },

    renegociacao_criada: {
      icone: "🔄",
      background: "#FEF3C7",
      color: "#92400E",
    },

    venda_quitada: {
      icone: "🏁",
      background: "#DCFCE7",
      color: "#166534",
    },

    observacao: {
      icone: "📝",
      background: "#F1F5F9",
      color: "#475569",
    },
  };

  return (
    mapa[tipo] || {
      icone: "•",
      background: "#F1F5F9",
      color: "#475569",
    }
  );
}