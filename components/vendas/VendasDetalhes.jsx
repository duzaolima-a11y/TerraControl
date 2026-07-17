'use client';

import Link from "next/link";
import VendaFinanceiro from "./financeiro/VendaFinanceiro";
import DocumentosVenda from "./documentos/DocumentosVenda";
import TimelineVenda from "./TimelineVenda";
import DashboardVenda from "./DashboardVendas";

export default function VendaDetalhes({ venda }) {
  
  async function cancelarVenda() {
    const motivo = prompt(
      "Informe o motivo do cancelamento:",
      "Cliente desistiu da compra"
    );

    if (motivo === null) return;

    const confirmar = confirm(
      "Tem certeza que deseja cancelar esta venda? O lote voltará para disponível."
    );

    if (!confirmar) return;

    const res = await fetch(`/api/vendas/${venda.id}/cancelar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        motivo,
        cancelada_por: "Administrador",
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data?.error || "Erro ao cancelar venda.");
      return;
    }

    alert("Venda cancelada com sucesso.");
    window.location.reload();
  }

  if (!venda) {
    return <p>Venda não encontrada.</p>;
  }

  return (
    <div>
      <DashboardVenda venda={venda} />
      <div style={styles.header}>
        <div>
          <Link href="/admin/vendas" style={styles.voltar}>
            ← Voltar para vendas
          </Link>

          <h2 style={styles.titulo}>Venda #{venda.id}</h2>

          <p style={styles.subtitulo}>
            Detalhes completos da venda selecionada.
          </p>
        </div>

        <StatusBadge status={venda.status} />
      </div>

      <div style={styles.gridPrincipal}>
        <section style={styles.card}>
          <h3 style={styles.cardTitle}>📍 Lote</h3>

          <Info label="Código" valor={venda.lote_id} />
          <Info label="Quadra" valor={venda.lotes?.quadra || "---"} />
          <Info label="Lote" valor={venda.lotes?.lote || "---"} />
          <Info label="Status" valor={venda.status} />
        </section>

        <section style={styles.card}>
          <h3 style={styles.cardTitle}>🗺️ Localização no mapa</h3>

          <div style={styles.miniMapa}>
            <strong>{venda.lote_id}</strong>
            <span>Quadra {venda.lotes?.quadra || "---"}</span>
            <span>Lote {venda.lotes?.lote || "---"}</span>
          </div>

          <p style={styles.texto}>
            Miniatura interativa do mapa será integrada aqui.
          </p>
        </section>

        <section style={styles.card}>
          <h3 style={styles.cardTitle}>👤 Cliente</h3>

          <Info label="Nome" valor={venda.clientes?.nome || "---"} />
          <Info label="CPF" valor={venda.clientes?.cpf || "---"} />
          <Info label="Telefone" valor={venda.clientes?.telefone || "---"} />
        </section>

        <section style={styles.card}>
          <h3 style={styles.cardTitle}>💰 Venda</h3>

          <Info label="Valor total" valor={moeda(venda.valor_total)} />
          <Info label="Entrada" valor={moeda(venda.entrada)} />
          <Info label="Parcelas" valor={venda.qtd_parcelas || "---"} />
          <Info label="Data da venda" valor={dataBR(venda.data_venda)} />
        </section>

      </div>

      <VendaFinanceiro 
          venda={venda}
          parcelas={venda.parcelas}
          recebimentos={venda.recebimentos}
      />
     
      <DocumentosVenda
          documentos={venda.documentos || []}
          venda={venda}
      />

      <TimelineVenda
        venda={venda}
        eventos={venda.eventos_venda || []}
      />

      <section style={styles.acoes}>
        <Link
          href={`/admin/vendas/${venda.id}/editar`}
          style={styles.botaoEditar}
        >
          Editar venda
        </Link>

        {venda.status === "ativa" && (
          <button onClick={cancelarVenda} style={styles.botaoCancelar}>
            Cancelar venda
          </button>
        )}

        <Link href="/admin/vendas" style={styles.botaoVoltar}>
          Voltar para lista
        </Link>
      </section>
    </div>
  );
}

function Info({ label, valor }) {
  return (
    <p style={styles.info}>
      <strong>{label}:</strong> {valor}
    </p>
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
        padding: "8px 13px",
        borderRadius: 999,
        fontSize: 14,
        fontWeight: 800,
      }}
    >
      {item.texto}
    </span>
  );
}

function moeda(valor) {
  if (!valor) return "---";

  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function dataBR(valor) {
  if (!valor) return "---";

  return new Date(valor).toLocaleDateString("pt-BR");
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "flex-start",
    flexWrap: "wrap",
    marginBottom: 18,
  },

  voltar: {
    display: "inline-block",
    color: "#0F4C81",
    textDecoration: "none",
    fontWeight: 800,
    marginBottom: 8,
  },

  titulo: {
    margin: 0,
    fontSize: 28,
  },

  subtitulo: {
    margin: "6px 0 0 0",
    color: "#64748B",
  },

  gridPrincipal: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
    gap: 14,
    marginBottom: 14,
  },

  card: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    boxShadow: "0 8px 20px rgba(15,23,42,.05)",
  },

  cardTitle: {
    marginTop: 0,
    marginBottom: 12,
    fontSize: 18,
  },

  info: {
    margin: "9px 0",
    color: "#374151",
  },

  texto: {
    color: "#64748B",
  },

  miniMapa: {
    height: 130,
    borderRadius: 14,
    background: "linear-gradient(135deg,#0F4C81,#16A34A)",
    color: "#fff",
    display: "grid",
    placeItems: "center",
    textAlign: "center",
    gap: 4,
    fontWeight: 800,
    marginBottom: 10,
  },

  financeiroGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
    gap: 12,
  },

  miniCard: {
    background: "#F8FAFC",
    border: "1px solid #E5E7EB",
    borderRadius: 12,
    padding: 12,
  },

  timeline: {
    display: "grid",
    gap: 10,
  },

  evento: {
    padding: 12,
    borderLeft: "4px solid #16A34A",
    background: "#F0FDF4",
    borderRadius: 10,
    display: "grid",
    gap: 4,
  },

  eventoCancelado: {
    padding: 12,
    borderLeft: "4px solid #DC2626",
    background: "#FEF2F2",
    borderRadius: 10,
    display: "grid",
    gap: 4,
  },

  acoes: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },

  botaoEditar: {
    padding: "11px 16px",
    border: "none",
    borderRadius: 10,
    background: "#0F4C81",
    color: "#fff",
    fontWeight: 800,
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-block",
  },

  botaoCancelar: {
    padding: "11px 16px",
    border: "none",
    borderRadius: 10,
    background: "#DC2626",
    color: "#fff",
    fontWeight: 800,
    cursor: "pointer",
  },

  botaoVoltar: {
    padding: "11px 16px",
    borderRadius: 10,
    background: "#F8FAFC",
    border: "1px solid #CBD5E1",
    color: "#0F172A",
    fontWeight: 800,
    textDecoration: "none",
  },

  botaoSecundario: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #CBD5E1",
    background: "#F8FAFC",
    fontWeight: 800,
    cursor: "pointer",
  },
};