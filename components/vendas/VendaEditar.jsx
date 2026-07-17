'use client';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function VendaEditar({ id }) {
  const router = useRouter();

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [form, setForm] = useState({
    cliente_id: "",
    cliente: "",
    cpf: "",
    telefone: "",
    valor_total: "",
    entrada: "",
    qtd_parcelas: "",
  });

  useEffect(() => {
    async function carregarVenda() {
      const res = await fetch(`/api/vendas/${id}`, {
        cache: "no-store",
      });

      const data = await res.json();

      setForm({
        cliente_id: data.cliente_id || "",
        cliente: data.cliente || "",
        cpf: data.cpf || "",
        telefone: data.telefone || "",
        valor_total: data.valor_total || "",
        entrada: data.entrada || "",
        qtd_parcelas: data.qtd_parcelas || "",
      });

      setCarregando(false);
    }

    carregarVenda();
  }, [id]);

  function alterar(campo, valor) {
    setForm((atual) => ({
      ...atual,
      [campo]: valor,
    }));
  }

  async function salvar(e) {
    e.preventDefault();

    setSalvando(true);

    const res = await fetch(`/api/vendas/${id}/editar`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    setSalvando(false);

    if (!res.ok) {
      alert(data?.error || "Erro ao salvar venda.");
      return;
    }

    alert("Venda atualizada com sucesso.");
    router.push(`/admin/vendas/${id}`);
  }

  if (carregando) {
    return <p>Carregando venda...</p>;
  }

  return (
    <form onSubmit={salvar} style={styles.form}>
      <section style={styles.card}>
        <h2 style={styles.titulo}>👤 Dados do Cliente</h2>

        <div style={styles.grid}>
          <Campo
            label="Nome do cliente"
            value={form.cliente}
            onChange={(v) => alterar("cliente", v)}
          />

          <Campo
            label="CPF"
            value={form.cpf}
            onChange={(v) => alterar("cpf", v)}
          />

          <Campo
            label="Telefone"
            value={form.telefone}
            onChange={(v) => alterar("telefone", v)}
          />
        </div>
      </section>

      <section style={styles.card}>
        <h2 style={styles.titulo}>💰 Dados da Venda</h2>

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
            label="Quantidade de parcelas"
            type="number"
            value={form.qtd_parcelas}
            onChange={(v) => alterar("qtd_parcelas", v)}
          />
        </div>
      </section>

      <div style={styles.acoes}>
        <button
          type="button"
          onClick={() => router.push(`/admin/vendas/${id}`)}
          style={styles.botaoVoltar}
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={salvando}
          style={styles.botaoSalvar}
        >
          {salvando ? "Salvando..." : "Salvar alterações"}
        </button>
      </div>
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
    display: "grid",
    gap: 16,
  },

  card: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 16,
    padding: 18,
    boxShadow: "0 8px 20px rgba(15,23,42,.05)",
  },

  titulo: {
    marginTop: 0,
    marginBottom: 14,
    fontSize: 20,
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
    gap: 14,
  },

  label: {
    display: "grid",
    gap: 6,
    fontWeight: 800,
    color: "#374151",
  },

  input: {
    padding: "11px 12px",
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    fontSize: 15,
  },

  acoes: {
    display: "flex",
    gap: 10,
    justifyContent: "flex-end",
    flexWrap: "wrap",
  },

  botaoVoltar: {
    padding: "11px 16px",
    borderRadius: 10,
    background: "#F8FAFC",
    border: "1px solid #CBD5E1",
    fontWeight: 800,
    cursor: "pointer",
  },

  botaoSalvar: {
    padding: "11px 16px",
    borderRadius: 10,
    background: "#0F4C81",
    color: "#fff",
    border: "none",
    fontWeight: 800,
    cursor: "pointer",
  },
};