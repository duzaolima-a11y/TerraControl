"use client";

import { useEffect, useMemo, useState } from "react";

export default function FinanceiroPage() {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregarCaixa() {
      const res = await fetch("/api/financeiro/caixa", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!ativo) return;

      setDados(data);
      setCarregando(false);
    }

    carregarCaixa();

    return () => {
      ativo = false;
    };
  }, []);

  const movimentos = useMemo(() => dados?.movimentos || [], [dados]);

  if (carregando) {
    return <p>Carregando financeiro...</p>;
  }

  return (
    <div>
      <div style={styles.cards}>
        <Card titulo="Entradas" valor={moeda(dados?.entradas)} cor="#16A34A" />
        <Card titulo="Saídas" valor={moeda(dados?.saidas)} cor="#DC2626" />
        <Card titulo="Saldo em caixa" valor={moeda(dados?.saldo)} cor="#0F4C81" />
        <Card titulo="Movimentos" valor={movimentos.length} />
      </div>

      <section style={styles.card}>
        <h3 style={styles.title}>📒 Últimos movimentos do caixa</h3>

        {movimentos.length === 0 ? (
          <p style={styles.empty}>Nenhum movimento registrado ainda.</p>
        ) : (
          <div style={styles.tableBox}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Data</th>
                  <th style={styles.th}>Tipo</th>
                  <th style={styles.th}>Descrição</th>
                  <th style={styles.th}>Categoria</th>
                  <th style={styles.th}>Origem</th>
                  <th style={styles.th}>Valor</th>
                </tr>
              </thead>

              <tbody>
                {movimentos.map((m) => (
                  <tr key={m.id}>
                    <td style={styles.td}>{dataBR(m.data_movimento)}</td>
                    <td style={styles.td}>
                      <Tipo tipo={m.tipo} />
                    </td>
                    <td style={styles.td}>{m.descricao || "---"}</td>
                    <td style={styles.td}>{m.categoria || "---"}</td>
                    <td style={styles.td}>{nomeOrigem(m.origem)}</td>
                    <td
                      style={{
                        ...styles.td,
                        fontWeight: 900,
                        color: m.tipo === "entrada" ? "#16A34A" : "#DC2626",
                      }}
                    >
                      {moeda(m.valor)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Card({ titulo, valor, cor = "#0F172A" }) {
  return (
    <div style={styles.miniCard}>
      <span>{titulo}</span>
      <strong style={{ color: cor }}>{valor}</strong>
    </div>
  );
}

function Tipo({ tipo }) {
  const entrada = tipo === "entrada";

  return (
    <span
      style={{
        background: entrada ? "#DCFCE7" : "#FEE2E2",
        color: entrada ? "#166534" : "#991B1B",
        borderRadius: 999,
        padding: "5px 9px",
        fontSize: 12,
        fontWeight: 900,
      }}
    >
      {entrada ? "Entrada" : "Saída"}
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

function nomeOrigem(origem) {
  const mapa = {
    recebimento_parcela: "Recebimento de parcela",
    manual: "Manual",
    venda: "Venda",
  };

  return mapa[origem] || origem || "---";
}

const styles = {
  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
    gap: 12,
    marginBottom: 16,
  },

  miniCard: {
    background: "#F8FAFC",
    border: "1px solid #E5E7EB",
    borderRadius: 16,
    padding: 16,
    display: "grid",
    gap: 6,
  },

  card: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 16,
    padding: 16,
    boxShadow: "0 8px 20px rgba(15,23,42,.05)",
  },

  title: {
    marginTop: 0,
    marginBottom: 12,
    fontSize: 18,
  },

  empty: {
    color: "#64748B",
  },

  tableBox: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 850,
  },

  th: {
    textAlign: "left",
    padding: "10px",
    background: "#F1F5F9",
    borderBottom: "1px solid #E5E7EB",
  },

  td: {
    padding: "10px",
    borderBottom: "1px solid #E5E7EB",
    color: "#334155",
  },
};