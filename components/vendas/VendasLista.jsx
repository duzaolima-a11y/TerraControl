'use client';

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

export default function VendasLista() {
  const [vendas, setVendas] = useState([]);
  const [pesquisa, setPesquisa] = useState("");
  const [status, setStatus] = useState("todos");

  useEffect(() => {
    async function carregarVendas() {
      const res = await fetch("/api/vendas", {
        cache: "no-store",
      });

      const data = await res.json();

      setVendas(data);
    }

    carregarVendas();
  }, []);

  const vendasFiltradas = useMemo(() => {
    return vendas.filter((venda) => {
      const texto = `${venda.lote_id} ${venda.cliente} ${venda.cpf} ${venda.telefone}`.toLowerCase();

      const batePesquisa = texto.includes(pesquisa.toLowerCase());

      const bateStatus =
        status === "todos" || venda.status === status;

      return batePesquisa && bateStatus;
    });
  }, [vendas, pesquisa, status]);

  return (
    <div>
      <div style={styles.topo}>
        <div>
          <h2 style={styles.titulo}>Gestão de Vendas</h2>
          <p style={styles.subtitulo}>
            Consulte, acompanhe e gerencie as vendas do empreendimento.
          </p>
        </div>
      </div>

      <div style={styles.filtros}>
        <input
          value={pesquisa}
          onChange={(e) => setPesquisa(e.target.value)}
          placeholder="Pesquisar por lote, cliente, CPF ou telefone"
          style={styles.input}
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={styles.select}
        >
          <option value="todos">Todos os status</option>
          <option value="ativa">Ativas</option>
          <option value="cancelada">Canceladas</option>
          <option value="escriturada">Escrituradas</option>
        </select>
      </div>

      <div style={styles.resumo}>
        <Card titulo="Total" valor={vendas.length} />
        <Card
          titulo="Ativas"
          valor={vendas.filter((v) => v.status === "ativa").length}
          cor="#16A34A"
        />
        <Card
          titulo="Canceladas"
          valor={vendas.filter((v) => v.status === "cancelada").length}
          cor="#DC2626"
        />
        <Card
          titulo="Escrituradas"
          valor={vendas.filter((v) => v.status === "escriturada").length}
          cor="#0F4C81"
        />
      </div>

      <div style={styles.tabelaDesktop}>
        <table style={styles.tabela}>
          <thead>
            <tr>
              <th style={styles.th}>Venda</th>
              <th style={styles.th}>Lote</th>
              <th style={styles.th}>Cliente</th>
              <th style={styles.th}>Valor</th>
              <th style={styles.th}>Entrada</th>
              <th style={styles.th}>Parcelas</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Ações</th>
            </tr>
          </thead>

          <tbody>
            {vendasFiltradas.map((venda) => (
              <tr key={venda.id}>
                <td style={styles.td}>#{venda.id}</td>
                <td style={styles.td}>{venda.lote_id}</td>
                <td style={styles.td}>{venda.cliente || "---"}</td>
                <td style={styles.td}>{formatarMoeda(venda.valor_total)}</td>
                <td style={styles.td}>{formatarMoeda(venda.entrada)}</td>
                <td style={styles.td}>{venda.qtd_parcelas || "---"}</td>
                <td style={styles.td}>
                  <StatusBadge status={venda.status} />
                </td>
                <td style={styles.td}>
                  <Link href={`/admin/vendas/${venda.id}`} style={styles.link}>
                    Abrir
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={styles.cardsMobile}>
        {vendasFiltradas.map((venda) => (
          <div key={venda.id} style={styles.cardVenda}>
            <div style={styles.cardTopo}>
              <strong>Venda #{venda.id}</strong>
              <StatusBadge status={venda.status} />
            </div>

            <p><strong>Lote:</strong> {venda.lote_id}</p>
            <p><strong>Cliente:</strong> {venda.cliente || "---"}</p>
            <p><strong>Valor:</strong> {formatarMoeda(venda.valor_total)}</p>
            <p><strong>Entrada:</strong> {formatarMoeda(venda.entrada)}</p>
            <p><strong>Parcelas:</strong> {venda.qtd_parcelas || "---"}</p>

            <Link href={`/admin/vendas/${venda.id}`} style={styles.botaoAbrir}>
              Abrir venda
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

function Card({ titulo, valor, cor = "#111827" }) {
  return (
    <div style={styles.cardResumo}>
      <span style={styles.cardTitulo}>{titulo}</span>
      <strong style={{ ...styles.cardValor, color: cor }}>
        {valor}
      </strong>
    </div>
  );
}

function StatusBadge({ status }) {
  const config = {
    ativa: {
      texto: "Ativa",
      bg: "#dcfce7",
      color: "#166534",
    },
    cancelada: {
      texto: "Cancelada",
      bg: "#fee2e2",
      color: "#991b1b",
    },
    escriturada: {
      texto: "Escriturada",
      bg: "#dbeafe",
      color: "#1d4ed8",
    },
  };

  const item = config[status] || {
    texto: status || "---",
    bg: "#f3f4f6",
    color: "#374151",
  };

  return (
    <span
      style={{
        background: item.bg,
        color: item.color,
        padding: "5px 9px",
        borderRadius: 999,
        fontSize: 13,
        fontWeight: 800,
      }}
    >
      {item.texto}
    </span>
  );
}

function formatarMoeda(valor) {
  if (!valor) return "---";

  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

const styles = {
  topo: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 16,
  },

  titulo: {
    margin: 0,
    fontSize: 26,
  },

  subtitulo: {
    margin: "6px 0 0 0",
    color: "#6b7280",
  },

  filtros: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 14,
  },

  input: {
    flex: "1 1 280px",
    padding: "11px 12px",
    borderRadius: 10,
    border: "1px solid #d1d5db",
    fontSize: 15,
  },

  select: {
    padding: "11px 12px",
    borderRadius: 10,
    border: "1px solid #d1d5db",
    fontSize: 15,
  },

  resumo: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: 12,
    marginBottom: 16,
  },

  cardResumo: {
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 14,
  },

  cardTitulo: {
    display: "block",
    color: "#6b7280",
    fontWeight: 700,
    marginBottom: 6,
  },

  cardValor: {
    fontSize: 26,
  },

  tabelaDesktop: {
    overflowX: "auto",
  },

  tabela: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 850,
  },

  th: {
    textAlign: "left",
    padding: "12px 10px",
    background: "#f3f4f6",
    borderBottom: "1px solid #e5e7eb",
    fontSize: 14,
  },

  td: {
    padding: "12px 10px",
    borderBottom: "1px solid #e5e7eb",
    fontSize: 14,
  },

  link: {
    color: "#0F4C81",
    fontWeight: 800,
    textDecoration: "none",
  },

  cardsMobile: {
    display: "none",
  },

  cardVenda: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },

  cardTopo: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    alignItems: "center",
    marginBottom: 10,
  },

  botaoAbrir: {
    display: "block",
    textAlign: "center",
    background: "#0F4C81",
    color: "#fff",
    padding: "10px",
    borderRadius: 10,
    textDecoration: "none",
    fontWeight: 800,
    marginTop: 12,
  },
};