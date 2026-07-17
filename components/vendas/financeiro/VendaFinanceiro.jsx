"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import GeradorParcelas from "./GeradorParcelas";
import ModalRecebimento from "./ModalRecebimento";
import ResumoFinanceiro from "./ResumoFinanceiro";
import TabelaParcelas from "./TabelaParcelas";
import ExtratoFinanceiro from "./ExtratoFinanceiro";

export default function VendaFinanceiro({
  venda,
  parcelas = [],
  recebimentos = [],
}) {
  const router = useRouter();

  const [parcelaSelecionada, setParcelaSelecionada] = useState(null);
  const [atualizando, setAtualizando] = useState(false);

  function atualizarVenda() {
    setAtualizando(true);

    router.refresh();

    /*
     * O router.refresh() solicita novamente os dados do Server Component.
     * O pequeno intervalo é apenas para liberar novamente a interface.
     */
    window.setTimeout(() => {
      setAtualizando(false);
    }, 500);
  }

  function parcelasGeradas() {
    atualizarVenda();
  }

  function parcelaRecebida() {
    setParcelaSelecionada(null);
    atualizarVenda();
  }

  return (
    <section style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.cardTitle}>💳 Financeiro da venda</h3>

        {atualizando && (
          <span style={styles.atualizando}>Atualizando dados...</span>
        )}
      </div>

      <ResumoFinanceiro parcelas={parcelas} />

      <GeradorParcelas
        venda={venda}
        onGerado={parcelasGeradas}
      />

      <TabelaParcelas
        parcelas={parcelas}
        carregando={false}
        onSelecionar={setParcelaSelecionada}
      />

      <ExtratoFinanceiro
        vendaId={venda.id}
        atualizar={recebimentos.length}
      />

      <ModalRecebimento
        parcela={parcelaSelecionada}
        onFechar={() => setParcelaSelecionada(null)}
        onRecebido={parcelaRecebida}
      />
    </section>
  );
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
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 12,
  },

  cardTitle: {
    margin: 0,
    fontSize: 18,
  },

  atualizando: {
    padding: "6px 10px",
    borderRadius: 999,
    background: "#EFF6FF",
    color: "#1D4ED8",
    fontSize: 12,
    fontWeight: 800,
  },
};