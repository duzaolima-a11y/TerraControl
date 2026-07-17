"use client";

import { useState } from "react";
import { dataBR, moeda } from "./utils";

export default function ModalRecebimento({ parcela, onFechar, onRecebido }) {
  const [salvando, setSalvando] = useState(false);

  const [form, setForm] = useState({
    valor_pago: parcela?.valor || parcela?.valor || "",
    juros: "0",
    multa: "0",
    desconto: "0",
    data_pagamento: new Date().toISOString().slice(0, 10),
    forma_pagamento: "pix",
    observacao: "",
  });

  if (!parcela) return null;

  function alterar(campo, valor) {
    setForm((atual) => ({
      ...atual,
      [campo]: valor,
    }));
  }

  async function receber(e) {
    e.preventDefault();

    setSalvando(true);
    
    const res = await fetch(`/api/parcelas/${parcela.id}/receber`, {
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

    setSalvando(false);

    console.log("Resposta recebimento:", {
    status: res.status,
    ok: res.ok,
    data,
    });

    
    if (!res.ok) {
      alert(data?.error || "Erro ao receber parcela.");
      return;
    }

    alert(
      data?.mensagem ||
        "Recebimento registrado e recebo gerado com sucesso."
    );
    onRecebido(data);
  }

  return (
    <div style={styles.backdrop}>
      <div style={styles.modal}>
        <h3 style={styles.titulo}>Receber parcela #{parcela.numero}</h3>

        <p style={styles.info}>
          Vencimento: <strong>{dataBR(parcela.vencimento)}</strong>
        </p>

        <p style={styles.info}>
          Valor original: <strong>{moeda(parcela.valor)}</strong>
        </p>

        <form onSubmit={receber}>
          <div style={styles.grid}>
            <Campo
              label="Valor pago"
              type="number"
              step="0.01"
              value={form.valor_pago}
              onChange={(v) => alterar("valor_pago", v)}
            />

            <Campo
              label="Data pagamento"
              type="date"
              value={form.data_pagamento}
              onChange={(v) => alterar("data_pagamento", v)}
            />

            <Campo
              label="Juros"
              type="number"
              step="0.01"
              value={form.juros}
              onChange={(v) => alterar("juros", v)}
            />

            <Campo
              label="Multa"
              type="number"
              step="0.01"
              value={form.multa}
              onChange={(v) => alterar("multa", v)}
            />

            <Campo
              label="Desconto"
              type="number"
              step="0.01"
              value={form.desconto}
              onChange={(v) => alterar("desconto", v)}
            />

            <label style={styles.label}>
              Forma de pagamento
              <select
                value={form.forma_pagamento}
                onChange={(e) => alterar("forma_pagamento", e.target.value)}
                style={styles.input}
              >
                <option value="pix">PIX</option>
                <option value="dinheiro">Dinheiro</option>
                <option value="boleto">Boleto</option>
                <option value="cartao">Cartão</option>
                <option value="transferencia">Transferência</option>
              </select>
            </label>
          </div>

          <label style={styles.label}>
            Observação
            <textarea
              value={form.observacao}
              onChange={(e) => alterar("observacao", e.target.value)}
              rows={3}
              style={{ ...styles.input, resize: "vertical" }}
            />
          </label>

          <div style={styles.acoes}>
            <button type="button" onClick={onFechar} style={styles.cancelar}>
              Cancelar
            </button>

            <button type="submit" disabled={salvando} style={styles.confirmar}>
              {salvando ? "Recebendo..." : "Receber parcela"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Campo({ label, value, onChange, type = "text", step }) {
  return (
    <label style={styles.label}>
      {label}
      <input
        type={type}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={styles.input}
      />
    </label>
  );
}

const styles = {
  backdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(15,23,42,.55)",
    zIndex: 9999,
    display: "grid",
    placeItems: "center",
    padding: 16,
  },
  modal: {
    background: "#fff",
    borderRadius: 18,
    padding: 20,
    width: 620,
    maxWidth: "94vw",
    maxHeight: "86vh",
    overflow: "auto",
    boxShadow: "0 25px 60px rgba(0,0,0,.30)",
  },
  titulo: {
    marginTop: 0,
    fontSize: 22,
  },
  info: {
    color: "#475569",
    margin: "6px 0",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
    gap: 12,
    marginTop: 14,
  },
  label: {
    display: "grid",
    gap: 6,
    fontWeight: 800,
    color: "#374151",
    marginTop: 10,
  },
  input: {
    padding: "10px 11px",
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    fontSize: 15,
  },
  acoes: {
    display: "flex",
    gap: 10,
    justifyContent: "flex-end",
    marginTop: 16,
    flexWrap: "wrap",
  },
  cancelar: {
    padding: "11px 16px",
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    background: "#fff",
    fontWeight: 800,
    cursor: "pointer",
  },
  confirmar: {
    padding: "11px 16px",
    borderRadius: 10,
    border: "none",
    background: "#16A34A",
    color: "#fff",
    fontWeight: 900,
    cursor: "pointer",
  },
};