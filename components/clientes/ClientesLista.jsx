"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

export default function ClientesLista() {
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState("");

  useEffect(() => {
    async function carregar() {
      const res = await fetch("/api/clientes", { cache: "no-store" });
      const data = await res.json();
      setClientes(Array.isArray(data) ? data : []);
    }

    carregar();
  }, []);

  const filtrados = useMemo(() => {
    const termo = busca.toLowerCase();

    return clientes.filter((c) =>
      `${c.nome} ${c.cpf} ${c.telefone}`.toLowerCase().includes(termo)
    );
  }, [clientes, busca]);

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Clientes</h2>
          <p style={styles.subtitle}>
            Cadastro, contato e acompanhamento dos compradores.
          </p>
        </div>

        <Link href="/admin/clientes/novo" style={styles.novo}>
          ➕ Novo Cliente
        </Link>
      </div>

      <section style={styles.toolbar}>
        <input
          placeholder="Pesquisar por nome, CPF ou telefone"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={styles.input}
        />

        <button style={styles.botaoSecundario}>⬇ Exportar</button>
        <button style={styles.botaoSecundario}>🖨 Imprimir</button>
      </section>

      <div style={styles.tableBox}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Cliente</th>
              <th style={styles.th}>CPF</th>
              <th style={styles.th}>Telefone</th>
              <th style={styles.th}>Vendas</th>
              <th style={styles.th}>Contato</th>
              <th style={styles.th}>Ações</th>
            </tr>
          </thead>

          <tbody>
            {filtrados.map((c) => (
              <tr key={c.id}>
                <td style={styles.td}>
                  <strong>{c.nome}</strong>
                </td>

                <td style={styles.td}>{c.cpf || "---"}</td>
                <td style={styles.td}>{c.telefone || "---"}</td>
                <td style={styles.td}>{c.vendas}</td>

                <td style={styles.td}>
                  {c.telefone ? (
                    <a
                      href={whatsappLink(c.telefone, c.nome)}
                      target="_blank"
                      rel="noreferrer"
                      style={styles.whatsapp}
                    >
                      💬 WhatsApp
                    </a>
                  ) : (
                    "---"
                  )}
                </td>

                <td style={styles.td}>
                  <Link href={`/admin/clientes/${c.id}`} style={styles.link}>
                    Abrir
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function whatsappLink(telefone, nome) {
  const numero = String(telefone).replace(/\D/g, "");

  const numeroBrasil = numero.startsWith("55") ? numero : `55${numero}`;

  const mensagem = encodeURIComponent(
    `Olá ${nome || ""}, tudo bem? Entramos em contato pelo TerraControl.`
  );

  return `https://wa.me/${numeroBrasil}?text=${mensagem}`;
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "flex-start",
    flexWrap: "wrap",
    marginBottom: 14,
  },

  title: {
    margin: 0,
  },

  subtitle: {
    margin: "6px 0 0 0",
    color: "#64748B",
  },

  novo: {
    display: "inline-block",
    background: "#16A34A",
    color: "#fff",
    padding: "10px 16px",
    borderRadius: 10,
    textDecoration: "none",
    fontWeight: 900,
  },

  toolbar: {
    display: "flex",
    gap: 10,
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 14,
  },

  input: {
    flex: 1,
    minWidth: 260,
    padding: 12,
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    fontSize: 15,
  },

  botaoSecundario: {
    padding: "11px 14px",
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    background: "#fff",
    fontWeight: 800,
    cursor: "pointer",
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
    padding: 10,
    background: "#F1F5F9",
    borderBottom: "1px solid #E5E7EB",
  },

  td: {
    padding: 10,
    borderBottom: "1px solid #E5E7EB",
  },

  link: {
    color: "#0F4C81",
    fontWeight: 900,
    textDecoration: "none",
  },

  whatsapp: {
    color: "#16A34A",
    fontWeight: 900,
    textDecoration: "none",
  },
};