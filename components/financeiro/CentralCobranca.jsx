"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export default function CentralCobranca({ parcelas = [] }) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("prioridades");

  const hoje = inicioDoDia(new Date());

  const itens = useMemo(() => {
    return parcelas.map((parcela) => {
      const vencimento = inicioDoDia(parcela.vencimento);
      const dias = diferencaDias(hoje, vencimento);

      return {
        ...parcela,
        dias,
        vencida: dias < 0,
        venceHoje: dias === 0,
        venceEm7Dias: dias > 0 && dias <= 7,
        venceEm30Dias: dias > 7 && dias <= 30,
        futura: dias > 30,
      };
    });
  }, [parcelas, hoje]);

  const itensFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return itens.filter((item) => {
      const venda = item.vendas;
      const cliente = venda?.clientes;

      const texto = [
        cliente?.nome,
        cliente?.telefone,
        cliente?.cpf,
        venda?.lote_id,
        item.numero,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const passouBusca = !termo || texto.includes(termo);

      if (!passouBusca) return false;

      if (filtro === "todas") return true;
      if (filtro === "vencidas") return item.vencida;
      if (filtro === "hoje") return item.venceHoje;
      if (filtro === "7dias") return item.venceEm7Dias;
      if (filtro === "30dias") return item.venceEm30Dias;

      return (
        item.vencida ||
        item.venceHoje ||
        item.venceEm7Dias
      );
    });
  }, [itens, busca, filtro]);

  const vencidas = itensFiltrados.filter((item) => item.vencida);
  const hojeLista = itensFiltrados.filter((item) => item.venceHoje);
  const proximas7 = itensFiltrados.filter((item) => item.venceEm7Dias);
  const proximas30 = itensFiltrados.filter((item) => item.venceEm30Dias);

  const agendaCompleta = [...itensFiltrados].sort(
    (a, b) =>
      new Date(a.vencimento).getTime() -
      new Date(b.vencimento).getTime()
  );

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Central de Cobrança</h2>

          <p style={styles.subtitle}>
            Acompanhe atrasos, vencimentos e contatos dos clientes.
          </p>
        </div>
      </div>

      <section style={styles.toolbar}>
        <input
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          placeholder="Pesquisar por cliente, telefone, CPF ou lote"
          style={styles.input}
        />

        <div style={styles.filtros}>
          <Filtro
            ativo={filtro === "prioridades"}
            onClick={() => setFiltro("prioridades")}
          >
            Prioridades
          </Filtro>

          <Filtro
            ativo={filtro === "vencidas"}
            onClick={() => setFiltro("vencidas")}
          >
            Vencidas
          </Filtro>

          <Filtro
            ativo={filtro === "hoje"}
            onClick={() => setFiltro("hoje")}
          >
            Hoje
          </Filtro>

          <Filtro
            ativo={filtro === "7dias"}
            onClick={() => setFiltro("7dias")}
          >
            7 dias
          </Filtro>

          <Filtro
            ativo={filtro === "30dias"}
            onClick={() => setFiltro("30dias")}
          >
            30 dias
          </Filtro>

          <Filtro
            ativo={filtro === "todas"}
            onClick={() => setFiltro("todas")}
          >
            Todas
          </Filtro>
        </div>
      </section>

      <div style={styles.cards}>
        <Card
          titulo="Parcelas vencidas"
          valor={vencidas.length}
          detalhe={somarSaldo(vencidas)}
          cor="#DC2626"
        />

        <Card
          titulo="Vencem hoje"
          valor={hojeLista.length}
          detalhe={somarSaldo(hojeLista)}
          cor="#D97706"
        />

        <Card
          titulo="Próximos 7 dias"
          valor={proximas7.length}
          detalhe={somarSaldo(proximas7)}
          cor="#2563EB"
        />

        <Card
          titulo="Próximos 30 dias"
          valor={proximas30.length}
          detalhe={somarSaldo(proximas30)}
          cor="#7C3AED"
        />

        <Card
          titulo="Total em acompanhamento"
          valor={itensFiltrados.length}
          detalhe={somarSaldo(itensFiltrados)}
        />
      </div>

      {filtro === "prioridades" || filtro === "todas" ? (
        <>
          <GrupoCobranca
            titulo="🔴 Parcelas vencidas"
            descricao="Pagamentos com vencimento anterior à data de hoje."
            parcelas={vencidas}
            tipo="vencida"
          />

          <GrupoCobranca
            titulo="🟠 Vencem hoje"
            descricao="Parcelas com vencimento na data atual."
            parcelas={hojeLista}
            tipo="hoje"
          />

          <GrupoCobranca
            titulo="🔵 Próximos 7 dias"
            descricao="Parcelas que vencerão nos próximos sete dias."
            parcelas={proximas7}
            tipo="proxima"
          />
        </>
      ) : null}

      {(filtro === "30dias" || filtro === "todas") && (
        <GrupoCobranca
          titulo="🟣 Próximos 30 dias"
          descricao="Parcelas com vencimento entre oito e trinta dias."
          parcelas={proximas30}
          tipo="proxima"
        />
      )}

      <GrupoCobranca
        titulo="📅 Agenda completa de vencimentos"
        descricao="Todas as parcelas em acompanhamento, ordenadas por vencimento."
        parcelas={agendaCompleta}
        tipo="agenda"
      />
    </div>
  );
}

function Filtro({ ativo, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        ...styles.filtro,
        ...(ativo ? styles.filtroAtivo : {}),
      }}
    >
      {children}
    </button>
  );
}

function GrupoCobranca({
  titulo,
  descricao,
  parcelas,
  tipo,
}) {
  return (
    <section style={styles.section}>
      <div style={styles.sectionHeader}>
        <div>
          <h3 style={styles.sectionTitle}>{titulo}</h3>
          <p style={styles.sectionDescription}>{descricao}</p>
        </div>

        <span style={styles.totalBadge}>
          {parcelas.length} parcela(s)
        </span>
      </div>

      {parcelas.length === 0 ? (
        <p style={styles.empty}>
          Nenhuma parcela encontrada nesta situação.
        </p>
      ) : (
        <div style={styles.tableBox}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Cliente</th>
                <th style={styles.th}>Lote</th>
                <th style={styles.th}>Parcela</th>
                <th style={styles.th}>Vencimento</th>
                <th style={styles.th}>Situação</th>
                <th style={styles.th}>Saldo</th>
                <th style={styles.th}>Contato</th>
                <th style={styles.th}>Ações</th>
              </tr>
            </thead>

            <tbody>
              {parcelas.map((parcela) => {
                const venda = parcela.vendas;
                const cliente = venda?.clientes;
                const lote = venda?.lotes;

                return (
                  <tr key={parcela.id}>
                    <td style={styles.td}>
                      <strong>
                        {cliente?.nome || "Cliente não informado"}
                      </strong>

                      <span style={styles.meta}>
                        {cliente?.telefone || "Sem telefone"}
                      </span>
                    </td>

                    <td style={styles.td}>
                      {venda?.lote_id || "---"}

                      <span style={styles.meta}>
                        Quadra {lote?.quadra || "---"} · Lote{" "}
                        {lote?.lote || "---"}
                      </span>
                    </td>

                    <td style={styles.td}>
                      Nº {parcela.numero}
                    </td>

                    <td style={styles.td}>
                      {dataBR(parcela.vencimento)}
                    </td>

                    <td style={styles.td}>
                      <Situacao
                        tipo={tipo}
                        dias={parcela.dias}
                      />
                    </td>

                    <td style={styles.td}>
                      <strong>
                        {moeda(parcela.saldo)}
                      </strong>
                    </td>

                    <td style={styles.td}>
                      {cliente?.telefone ? (
                        <a
                          href={whatsappCobranca(
                            cliente.telefone,
                            cliente.nome,
                            parcela
                          )}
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
                      <div style={styles.actions}>
                        <Link
                          href={`/admin/vendas/${venda.id}`}
                          style={styles.open}
                        >
                          Abrir venda
                        </Link>

                        {cliente?.id && (
                          <Link
                            href={`/admin/clientes/${cliente.id}`}
                            style={styles.secondary}
                          >
                            Cliente
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Situacao({ tipo, dias }) {
  if (dias < 0) {
    const atraso = Math.abs(dias);

    return (
      <span style={styles.statusVencida}>
        {atraso === 1
          ? "1 dia em atraso"
          : `${atraso} dias em atraso`}
      </span>
    );
  }

  if (dias === 0) {
    return (
      <span style={styles.statusHoje}>Vence hoje</span>
    );
  }

  if (tipo === "agenda") {
    return (
      <span style={styles.statusAgenda}>
        {dias === 1
          ? "Vence amanhã"
          : `Vence em ${dias} dias`}
      </span>
    );
  }

  return (
    <span style={styles.statusProxima}>
      {dias === 1
        ? "Vence amanhã"
        : `Vence em ${dias} dias`}
    </span>
  );
}

function Card({
  titulo,
  valor,
  detalhe,
  cor = "#0F172A",
}) {
  return (
    <div style={styles.card}>
      <span style={styles.cardTitle}>{titulo}</span>

      <strong
        style={{
          ...styles.cardValue,
          color: cor,
        }}
      >
        {valor}
      </strong>

      <span style={styles.cardDetail}>{detalhe}</span>
    </div>
  );
}

function somarSaldo(parcelas) {
  return moeda(
    parcelas.reduce(
      (total, parcela) =>
        total + Number(parcela.saldo || 0),
      0
    )
  );
}

function whatsappCobranca(
  telefone,
  nome,
  parcela
) {
  const numero = String(telefone).replace(/\D/g, "");

  const numeroBrasil = numero.startsWith("55")
    ? numero
    : `55${numero}`;

  const vencimento = dataBR(parcela.vencimento);
  const saldo = moeda(parcela.saldo);

  const atrasada = parcela.dias < 0;

  const mensagem = encodeURIComponent(
    atrasada
      ? `Olá ${nome || ""}, tudo bem?\n\n` +
          `Identificamos que a parcela nº ${parcela.numero}, ` +
          `com vencimento em ${vencimento}, no valor de ${saldo}, encontra-se em atraso.\n\n` +
          `Por favor, entre em contato para regularização.`
      : `Olá ${nome || ""}, tudo bem?\n\n` +
          `Este é um lembrete referente à parcela nº ${parcela.numero}, ` +
          `com vencimento em ${vencimento}, no valor de ${saldo}.\n\n` +
          `Em caso de dúvida, estamos à disposição.`
  );

  return `https://wa.me/${numeroBrasil}?text=${mensagem}`;
}

function inicioDoDia(valor) {
  const data = new Date(valor);
  data.setHours(0, 0, 0, 0);
  return data;
}

function diferencaDias(hoje, vencimento) {
  const umDia = 1000 * 60 * 60 * 24;

  return Math.round(
    (vencimento.getTime() - hoje.getTime()) /
      umDia
  );
}

function moeda(valor) {
  return Number(valor || 0).toLocaleString(
    "pt-BR",
    {
      style: "currency",
      currency: "BRL",
    }
  );
}

function dataBR(valor) {
  if (!valor) return "---";

  return new Date(valor).toLocaleDateString(
    "pt-BR"
  );
}

const styles = {
  header: {
    marginBottom: 16,
  },

  title: {
    margin: 0,
    fontSize: 25,
  },

  subtitle: {
    margin: "6px 0 0",
    color: "#64748B",
  },

  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 16,
  },

  input: {
    flex: 1,
    minWidth: 260,
    padding: "11px 12px",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#CBD5E1",
    borderRadius: 10,
    fontSize: 14,
  },

  filtros: {
    display: "flex",
    gap: 7,
    flexWrap: "wrap",
  },

  filtro: {
    padding: "8px 11px",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#CBD5E1",
    borderRadius: 999,
    background: "#FFFFFF",
    color: "#334155",
    fontWeight: 800,
    cursor: "pointer",
  },

  filtroAtivo: {
    background: "#0F4C81",
    borderColor: "#0F4C81",
    color: "#FFFFFF",
  },

  cards: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(170px,1fr))",
    gap: 12,
    marginBottom: 16,
  },

  card: {
    background: "#F8FAFC",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 15,
    padding: 15,
    display: "grid",
    gap: 5,
  },

  cardTitle: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: 800,
  },

  cardValue: {
    fontSize: 28,
  },

  cardDetail: {
    color: "#475569",
    fontWeight: 800,
  },

  section: {
    background: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "flex-start",
    flexWrap: "wrap",
    marginBottom: 13,
  },

  sectionTitle: {
    margin: 0,
    fontSize: 18,
  },

  sectionDescription: {
    margin: "5px 0 0",
    color: "#64748B",
    fontSize: 13,
  },

  totalBadge: {
    background: "#F1F5F9",
    color: "#475569",
    borderRadius: 999,
    padding: "6px 10px",
    fontSize: 12,
    fontWeight: 900,
  },

  empty: {
    color: "#64748B",
  },

  tableBox: {
    maxHeight: 430,
    overflow: "auto",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 12,
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 1050,
  },

  th: {
    position: "sticky",
    top: 0,
    zIndex: 2,
    textAlign: "left",
    padding: 10,
    background: "#F1F5F9",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#CBD5E1",
  },

  td: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#E5E7EB",
    verticalAlign: "top",
  },

  meta: {
    display: "block",
    marginTop: 4,
    color: "#64748B",
    fontSize: 12,
  },

  statusVencida: {
    display: "inline-block",
    background: "#FEE2E2",
    color: "#991B1B",
    borderRadius: 999,
    padding: "5px 9px",
    fontSize: 12,
    fontWeight: 900,
  },

  statusHoje: {
    display: "inline-block",
    background: "#FEF3C7",
    color: "#92400E",
    borderRadius: 999,
    padding: "5px 9px",
    fontSize: 12,
    fontWeight: 900,
  },

  statusProxima: {
    display: "inline-block",
    background: "#DBEAFE",
    color: "#1D4ED8",
    borderRadius: 999,
    padding: "5px 9px",
    fontSize: 12,
    fontWeight: 900,
  },

  statusAgenda: {
    display: "inline-block",
    background: "#F1F5F9",
    color: "#475569",
    borderRadius: 999,
    padding: "5px 9px",
    fontSize: 12,
    fontWeight: 900,
  },

  whatsapp: {
    display: "inline-block",
    background: "#16A34A",
    color: "#FFFFFF",
    borderRadius: 9,
    padding: "8px 10px",
    textDecoration: "none",
    fontWeight: 900,
  },

  actions: {
    display: "flex",
    gap: 7,
    flexWrap: "wrap",
  },

  open: {
    background: "#0F4C81",
    color: "#FFFFFF",
    borderRadius: 9,
    padding: "8px 10px",
    textDecoration: "none",
    fontWeight: 900,
  },

  secondary: {
    background: "#FFFFFF",
    color: "#0F4C81",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#CBD5E1",
    borderRadius: 9,
    padding: "8px 10px",
    textDecoration: "none",
    fontWeight: 900,
  },
};