"use client";

import { useState } from "react";
import Link from "next/link";

export default function ClienteNovo() {
  const [form, setForm] = useState({
    nome: "",
    cpf: "",
    rg: "",
    telefone: "",
    email: "",
    endereco: "",
    cidade: "",
    uf: "",
    estado_civil: "",
    profissao: "",
    observacoes: "",
  });

  function alterar(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function salvar(e) {
    e.preventDefault();

    const res = await fetch("/api/clientes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data?.error || "Erro ao cadastrar cliente.");
      return;
    }

    window.location.assign(`/admin/clientes/${data.cliente.id}`);
  }

  return (
    <div>
      <Link href="/admin/clientes" style={styles.voltar}>
        ← Voltar para clientes
      </Link>

      <form onSubmit={salvar} style={styles.card}>
        <h3 style={styles.sectionTitle}>Dados pessoais</h3>

        <div style={styles.grid}>
          <Campo label="Nome" campo="nome" form={form} alterar={alterar} required />
          <Campo label="CPF" campo="cpf" form={form} alterar={alterar} />
          <Campo label="RG" campo="rg" form={form} alterar={alterar} />
          <Campo label="Telefone" campo="telefone" form={form} alterar={alterar} />
          <Campo label="E-mail" campo="email" type="email" form={form} alterar={alterar} />
          <Campo label="Estado civil" campo="estado_civil" form={form} alterar={alterar} />
          <Campo label="Profissão" campo="profissao" form={form} alterar={alterar} />
        </div>

        <h3 style={styles.sectionTitle}>Endereço</h3>

        <div style={styles.grid}>
          <Campo label="Endereço" campo="endereco" form={form} alterar={alterar} />
          <Campo label="Cidade" campo="cidade" form={form} alterar={alterar} />
          <Campo label="UF" campo="uf" form={form} alterar={alterar} maxLength={2} />
        </div>

        <h3 style={styles.sectionTitle}>Observações</h3>

        <textarea
          value={form.observacoes}
          onChange={(e) => alterar("observacoes", e.target.value)}
          rows={4}
          style={{ ...styles.input, resize: "vertical" }}
        />

        <button type="submit" style={styles.botao}>
          Cadastrar cliente
        </button>
      </form>
    </div>
  );
}

function Campo({ label, campo, form, alterar, type = "text", required = false, maxLength }) {
  return (
    <label style={styles.label}>
      {label}
      <input
        type={type}
        required={required}
        maxLength={maxLength}
        value={form[campo]}
        onChange={(e) => alterar(campo, e.target.value)}
        style={styles.input}
      />
    </label>
  );
}

const styles = {
  voltar: {
    display: "inline-block",
    marginBottom: 14,
    color: "#0F4C81",
    fontWeight: 800,
    textDecoration: "none",
  },
  card: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 16,
    padding: 16,
    maxWidth: 980,
  },
  sectionTitle: {
    margin: "10px 0 12px 0",
    fontSize: 18,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
    gap: 12,
  },
  label: {
    display: "grid",
    gap: 6,
    fontWeight: 800,
    marginBottom: 12,
  },
  input: {
    padding: 11,
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    fontSize: 15,
  },
  botao: {
    marginTop: 16,
    padding: "11px 16px",
    border: "none",
    borderRadius: 10,
    background: "#0F4C81",
    color: "#fff",
    fontWeight: 900,
    cursor: "pointer",
  },
};