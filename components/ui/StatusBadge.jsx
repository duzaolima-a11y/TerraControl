export default function StatusBadge({
  status,
  texto,
}) {
  const config =
    statusConfig[status] || statusConfig.default;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "5px 9px",
        borderRadius: 999,
        background: config.background,
        color: config.color,
        fontSize: 12,
        fontWeight: 900,
      }}
    >
      <span>{config.icon}</span>
      {texto || config.texto || status || "---"}
    </span>
  );
}

const statusConfig = {
  gerado: {
    texto: "Gerado",
    icon: "🟡",
    background: "#FEF3C7",
    color: "#92400E",
  },

  enviado: {
    texto: "Enviado",
    icon: "🔵",
    background: "#DBEAFE",
    color: "#1D4ED8",
  },

  assinado: {
    texto: "Assinado",
    icon: "🟢",
    background: "#DCFCE7",
    color: "#166534",
  },

  arquivado: {
    texto: "Arquivado",
    icon: "⚫",
    background: "#E5E7EB",
    color: "#374151",
  },

  cancelado: {
    texto: "Cancelado",
    icon: "🔴",
    background: "#FEE2E2",
    color: "#991B1B",
  },

  ativa: {
    texto: "Ativa",
    icon: "🟢",
    background: "#DCFCE7",
    color: "#166534",
  },

  quitada: {
    texto: "Quitada",
    icon: "✅",
    background: "#DCFCE7",
    color: "#166534",
  },

  vencida: {
    texto: "Vencida",
    icon: "⚠️",
    background: "#FEE2E2",
    color: "#991B1B",
  },

  default: {
    texto: "---",
    icon: "•",
    background: "#F1F5F9",
    color: "#475569",
  },
};