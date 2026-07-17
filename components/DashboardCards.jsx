'use client';

import { useEffect, useMemo, useState } from "react";

export default function DashboardCards() {
  const [lotes, setLotes] = useState({});

  useEffect(() => {
    fetch("/api/lotes", { cache: "no-store" })
      .then((res) => res.json())
      .then(setLotes);
  }, []);

  const resumo = useMemo(() => {
    const lista = Object.values(lotes);

    const vendasAtivas = lista.filter(
      (lote) => lote?.status === "vendido" && lote?.venda_id
    );

    const soma = (campo) =>
      vendasAtivas.reduce((acc, item) => acc + (Number(item?.[campo]) || 0), 0);

    return {
      total: lista.length,
      disponiveis: lista.filter((l) => l?.status === "disponivel").length,
      vendidos: lista.filter((l) => l?.status === "vendido").length,
      reservados: lista.filter((l) => l?.status === "reservado").length,
      bloqueados: lista.filter((l) => l?.status === "bloqueado").length,
      valorVendido: soma("valor_total"),
    };
  }, [lotes]);

  return (
    <div>
      <div style={styles.grid}>
        <Card titulo="Total de lotes" valor={resumo.total} />
        <Card titulo="Disponíveis" valor={resumo.disponiveis} cor="#16a34a" />
        <Card titulo="Reservados" valor={resumo.reservados} cor="#f59e0b" />
        <Card titulo="Vendidos" valor={resumo.vendidos} cor="#dc2626" />
        <Card titulo="Bloqueados" valor={resumo.bloqueados} cor="#52525b" />
        <Card
          titulo="Valor vendido"
          valor={resumo.valorVendido.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          })}
        />
      </div>
    </div>
  );
}

function Card({ titulo, valor, cor = "#111827" }) {
  return (
    <div style={styles.card}>
      <span style={styles.label}>{titulo}</span>
      <strong style={{ ...styles.value, color: cor }}>{valor}</strong>
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: 14,
  },
  card: {
    padding: 18,
    borderRadius: 16,
    border: "1px solid #e5e7eb",
    background: "#f9fafb",
  },
  label: {
    display: "block",
    color: "#6b7280",
    marginBottom: 8,
    fontWeight: 700,
  },
  value: {
    fontSize: 30,
  },
};
