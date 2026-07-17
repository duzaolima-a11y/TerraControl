"use client";

import { useEffect, useState } from "react";
import { dataBR, moeda } from "./utils";

export default function ExtratoFinanceiro({ vendaId, atualizar }) {
  const [extrato, setExtrato] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregarExtrato() {
      setCarregando(true);

      const res = await fetch(`/api/vendas/${vendaId}/extrato`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (!ativo) return;

      setExtrato(Array.isArray(data) ? data : []);
      setCarregando(false);
    }

    carregarExtrato();

    return () => {
      ativo = false;
    };
  }, [vendaId, atualizar]);

  return (
    <section style={styles.card}>
      <h3 style={styles.title}>📜 Extrato financeiro</h3>

      {carregando ? (
        <p>Carregando extrato...</p>
      ) : extrato.length === 0 ? (
        <p style={styles.empty}>Nenhum recebimento registrado ainda.</p>
      ) : (
        <div style={styles.timeline}>
          {extrato.map((item) => (
            <div key={item.id} style={styles.evento}>
              <div style={styles.eventoTopo}>
                <strong>
                  Parcela {item.parcela_numero || "---"}
                </strong>

                <span style={styles.valor}>
                  {moeda(item.valor)}
                </span>
              </div>

              <div style={styles.meta}>
                {dataBR(item.data)} · {nomeForma(item.forma_pagamento)}
              </div>

              <div style={styles.detalhes}>
                <span>Status: <strong>{item.parcela_status}</strong></span>
                <span>Saldo da parcela: <strong>{moeda(item.parcela_saldo)}</strong></span>
              </div>

              {item.observacao && (
                <p style={styles.obs}>{item.observacao}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function nomeForma(valor) {
  const mapa = {
    pix: "PIX",
    dinheiro: "Dinheiro",
    boleto: "Boleto",
    cartao: "Cartão",
    transferencia: "Transferência",
  };

  return mapa[valor] || valor || "---";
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

  title: {
    marginTop: 0,
    marginBottom: 12,
    fontSize: 18,
  },

  empty: {
    color: "#64748B",
  },

  timeline: {
    display: "grid",
    gap: 10,
  },

  evento: {
    borderLeft: "4px solid #16A34A",
    background: "#F8FAFC",
    border: "1px solid #E5E7EB",
    borderRadius: 12,
    padding: 12,
  },

  eventoTopo: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    alignItems: "center",
  },

  valor: {
    color: "#16A34A",
    fontWeight: 900,
  },

  meta: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 4,
  },

  detalhes: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
    marginTop: 8,
    fontSize: 14,
    color: "#334155",
  },

  obs: {
    margin: "8px 0 0 0",
    color: "#475569",
    fontSize: 14,
  },
};