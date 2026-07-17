'use client';

export default function TooltipLote({ visible, x, y, lote }) {
  if (!visible || !lote) return null;

  const statusCor = {
    disponivel: "#16A34A",
    reservado: "#F59E0B",
    vendido: "#DC2626",
  };

  return (
    <div
      style={{
        position: "fixed",
        left: x + 18,
        top: y + 18,
        zIndex: 99999,
        pointerEvents: "none",
        background: "#FFFFFF",
        borderRadius: 14,
        border: "1px solid #E5E7EB",
        padding: 14,
        minWidth: 220,
        boxShadow: "0 12px 30px rgba(0,0,0,.18)",
        transition: "all .12s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <strong>
          📍 {lote.id}
        </strong>

        <span
          style={{
            background: statusCor[lote.status] || "#64748B",
            color: "#fff",
            borderRadius: 999,
            padding: "3px 8px",
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          {lote.status}
        </span>
      </div>

      <Linha titulo="Quadra" valor={lote.quadra} />
      <Linha titulo="Lote" valor={lote.lote} />
      <Linha titulo="Área" valor={lote.area || "--"} />
      <Linha titulo="Valor" valor={lote.valor || "--"} />

      <div
        style={{
          marginTop: 10,
          fontSize: 12,
          color: "#64748B",
          borderTop: "1px solid #E5E7EB",
          paddingTop: 8,
        }}
      >
        Clique para ver detalhes
      </div>
    </div>
  );
}

function Linha({ titulo, valor }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: 5,
        fontSize: 14,
      }}
    >
      <span>{titulo}</span>

      <strong>{valor}</strong>
    </div>
  );
}