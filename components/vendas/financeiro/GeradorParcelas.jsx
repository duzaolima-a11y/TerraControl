"use client";

import { useState } from "react";

export default function GeradorParcelas({ venda, onGerado }) {
  const [gerando, setGerando] = useState(false);
  const [form, setForm] = useState({
    valor_total: venda.valor_total || "",
    entrada: venda.entrada || "",
    qtd_parcelas: venda.qtd_parcelas || "",
    primeiro_vencimento: "",
  });

  function alterar(campo, valor) {
    setForm((atual) => ({
      ...atual,
      [campo]: valor,
    }));
  }

  async function gerarParcelas(e) {
    e.preventDefault();

    if (
      !confirm(
        "Gerar novas parcelas? As parcelas atuais desta venda serão substituídas."
      )
    ) {
      return;
    }

    setGerando(true);

    const res = await fetch(`/api/vendas/${venda.id}/parcelas/gerar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    let data = {};

    try {
      data = await res.json();
    } catch {
      data = {};
    }

setGerando(false);

    if (!res.ok) {
      alert(data?.error || "Erro ao gerar parcelas.");
      return;
    }

    alert(`${data.quantidade} parcelas geradas com sucesso.`);
    onGerado();
  }

  return (
    <form onSubmit={gerarParcelas} style={styles.form}>
      <h4 style={styles.subtitulo}>Gerar parcelas</h4>

      <div style={styles.grid}>
        <Campo
          label="Valor total"
          type="number"
          value={form.valor_total}
          onChange={(v) => alterar("valor_total", v)}
        />

        <Campo
          label="Entrada"
          type="number"
          value={form.entrada}
          onChange={(v) => alterar("entrada", v)}
        />

        <Campo
          label="Qtd. parcelas"
          type="number"
          value={form.qtd_parcelas}
          onChange={(v) => alterar("qtd_parcelas", v)}
        />

        <Campo
          label="Primeiro vencimento"
          type="date"
          value={form.primeiro_vencimento}
          onChange={(v) => alterar("primeiro_vencimento", v)}
        />
      </div>

      <button type="submit" disabled={gerando} style={styles.botao}>
        {gerando ? "Gerando..." : "Gerar parcelas"}
      </button>
    </form>
  );
}

function Campo({ label, value, onChange, type = "text" }) {
  return (
    <label style={styles.label}>
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={styles.input}
      />
    </label>
  );
}

const styles = {
  form: {
    marginTop: 14,
    paddingTop: 12,
    borderTop: "1px solid #E5E7EB",
  },
  subtitulo: {
    margin: "16px 0 10px 0",
    fontSize: 16,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
    gap: 12,
  },
  label: {
    display: "grid",
    gap: 6,
    fontWeight: 800,
    color: "#374151",
  },
  input: {
    padding: "10px 11px",
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    fontSize: 15,
  },
  botao: {
    marginTop: 12,
    padding: "11px 16px",
    border: "none",
    borderRadius: 10,
    background: "#0F4C81",
    color: "#fff",
    fontWeight: 900,
    cursor: "pointer",
  },
};