import Link from "next/link";

export default function DashboardExecutivo({
  dados,
}) {
  const indicadores = dados?.indicadores || {};
  const movimento = dados?.movimentoMensal || [];

  const maiorMovimento = Math.max(
    ...movimento.map((item) => item.valor),
    1
  );

  return (
    <div>
      <section style={styles.hero}>
        <div>
          <span style={styles.badge}>
            Visão executiva
          </span>

          <h2 style={styles.heroTitle}>
            Bem-vindo ao TerraControl
          </h2>

          <p style={styles.heroText}>
            Acompanhe vendas, recebimentos, cobranças,
            reservas e documentos em um único painel.
          </p>
        </div>

        <div style={styles.heroActions}>
          <Link
            href="/admin/lotes"
            style={styles.heroPrimary}
          >
            🗺️ Abrir mapa
          </Link>

          <Link
            href="/admin/cobranca"
            style={styles.heroSecondary}
          >
            📣 Central de cobrança
          </Link>
        </div>
      </section>

      <section style={styles.indicadores}>
        <Indicador
          titulo="Recebido hoje"
          valor={moeda(indicadores.recebidoHoje)}
          descricao="Entradas registradas hoje"
          icone="💰"
          destaque="#16A34A"
        />

        <Indicador
          titulo="Recebido no mês"
          valor={moeda(indicadores.recebidoMes)}
          descricao="Recebimentos do mês atual"
          icone="🏦"
          destaque="#0F766E"
        />

        <Indicador
          titulo="Vendas no mês"
          valor={indicadores.vendasMes || 0}
          descricao={moeda(
            indicadores.valorVendasMes
          )}
          icone="🤝"
          destaque="#2563EB"
        />

        <Indicador
          titulo="Lotes disponíveis"
          valor={indicadores.lotesDisponiveis || 0}
          descricao={`${indicadores.lotesTotal || 0} lotes cadastrados`}
          icone="🏡"
          destaque="#16A34A"
        />

        <Indicador
          titulo="Parcelas vencidas"
          valor={indicadores.parcelasVencidas || 0}
          descricao={moeda(
            indicadores.valorVencido
          )}
          icone="⚠️"
          destaque={
            indicadores.parcelasVencidas > 0
              ? "#DC2626"
              : "#16A34A"
          }
        />

        <Indicador
          titulo="Reservas pendentes"
          valor={indicadores.reservasPendentes || 0}
          descricao="Aguardando análise"
          icone="📝"
          destaque="#D97706"
        />
      </section>

      <div style={styles.duasColunas}>
        <section style={styles.card}>
          <CardHeader
            titulo="📈 Recebimentos dos últimos 6 meses"
            descricao="Movimentação financeira mensal"
          />

          <div style={styles.grafico}>
            {movimento.map((item) => {
              const percentual =
                maiorMovimento > 0
                  ? (item.valor / maiorMovimento) * 100
                  : 0;

              return (
                <div
                  key={item.chave}
                  style={styles.graficoItem}
                >
                  <div style={styles.barraArea}>
                    <div
                      title={moeda(item.valor)}
                      style={{
                        ...styles.barra,
                        height: `${Math.max(
                          percentual,
                          item.valor > 0 ? 8 : 2
                        )}%`,
                      }}
                    />
                  </div>

                  <strong style={styles.graficoValor}>
                    {moedaCompacta(item.valor)}
                  </strong>

                  <span style={styles.graficoMes}>
                    {item.nome}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section style={styles.card}>
          <CardHeader
            titulo="🏘️ Situação dos lotes"
            descricao="Distribuição atual do empreendimento"
          />

          <div style={styles.statusLotes}>
            <StatusLote
              titulo="Disponíveis"
              valor={indicadores.lotesDisponiveis}
              total={indicadores.lotesTotal}
              cor="#16A34A"
            />

            <StatusLote
              titulo="Vendidos"
              valor={indicadores.lotesVendidos}
              total={indicadores.lotesTotal}
              cor="#DC2626"
            />

            <StatusLote
              titulo="Reservados"
              valor={indicadores.lotesReservados}
              total={indicadores.lotesTotal}
              cor="#F59E0B"
            />

            <StatusLote
              titulo="Bloqueados"
              valor={indicadores.lotesBloqueados}
              total={indicadores.lotesTotal}
              cor="#52525B"
            />
          </div>
        </section>
      </div>

      <div style={styles.duasColunas}>
        <section style={styles.card}>
          <CardHeader
            titulo="🛒 Últimas vendas"
            descricao="Negociações mais recentes"
            link="/admin/vendas"
            linkTexto="Ver todas"
          />

          <ListaVendas
            vendas={dados.ultimasVendas || []}
          />
        </section>

        <section style={styles.card}>
          <CardHeader
            titulo="💵 Últimos recebimentos"
            descricao="Entradas financeiras recentes"
            link="/admin/financeiro"
            linkTexto="Abrir financeiro"
          />

          <ListaRecebimentos
            recebimentos={
              dados.ultimosRecebimentos || []
            }
          />
        </section>
      </div>

      <div style={styles.duasColunas}>
        <section style={styles.card}>
          <CardHeader
            titulo="📅 Próximos vencimentos"
            descricao="Parcelas que exigem acompanhamento"
            link="/admin/cobranca"
            linkTexto="Abrir cobrança"
          />

          <ListaVencimentos
            parcelas={
              dados.proximosVencimentos || []
            }
          />
        </section>

        <section style={styles.card}>
          <CardHeader
            titulo="📝 Reservas pendentes"
            descricao="Solicitações aguardando aprovação"
            link="/admin/reservas"
            linkTexto="Abrir reservas"
          />

          <ListaReservas
            reservas={
              dados.reservasPendentes || []
            }
          />
        </section>
      </div>

      <section style={styles.card}>
        <CardHeader
          titulo="📄 Documentos recentes"
          descricao="Últimos contratos e recibos gerados"
          link="/admin/contratos"
          linkTexto="Abrir documentos"
        />

        <ListaDocumentos
          documentos={
            dados.ultimosDocumentos || []
          }
        />
      </section>
    </div>
  );
}

function Indicador({
  titulo,
  valor,
  descricao,
  icone,
  destaque,
}) {
  return (
    <div style={styles.indicador}>
      <div
        style={{
          ...styles.indicadorIcone,
          background: `${destaque}18`,
          color: destaque,
        }}
      >
        {icone}
      </div>

      <div>
        <span style={styles.indicadorTitulo}>
          {titulo}
        </span>

        <strong
          style={{
            ...styles.indicadorValor,
            color: destaque,
          }}
        >
          {valor}
        </strong>

        <span style={styles.indicadorDescricao}>
          {descricao}
        </span>
      </div>
    </div>
  );
}

function CardHeader({
  titulo,
  descricao,
  link,
  linkTexto,
}) {
  return (
    <div style={styles.cardHeader}>
      <div>
        <h3 style={styles.cardTitle}>
          {titulo}
        </h3>

        <p style={styles.cardDescription}>
          {descricao}
        </p>
      </div>

      {link && (
        <Link href={link} style={styles.cardLink}>
          {linkTexto}
        </Link>
      )}
    </div>
  );
}

function StatusLote({
  titulo,
  valor = 0,
  total = 0,
  cor,
}) {
  const percentual =
    total > 0
      ? Math.min((valor / total) * 100, 100)
      : 0;

  return (
    <div style={styles.statusItem}>
      <div style={styles.statusTopo}>
        <span style={styles.statusNome}>
          <span
            style={{
              ...styles.statusPonto,
              background: cor,
            }}
          />

          {titulo}
        </span>

        <strong>{valor || 0}</strong>
      </div>

      <div style={styles.statusTrilha}>
        <div
          style={{
            ...styles.statusPreenchimento,
            width: `${percentual}%`,
            background: cor,
          }}
        />
      </div>

      <span style={styles.statusPercentual}>
        {percentual.toFixed(1)}%
      </span>
    </div>
  );
}

function ListaVendas({ vendas }) {
  if (vendas.length === 0) {
    return <Vazio texto="Nenhuma venda registrada." />;
  }

  return (
    <div style={styles.lista}>
      {vendas.map((venda) => (
        <div key={venda.id} style={styles.listaItem}>
          <div>
            <strong>
              {venda.cliente}
            </strong>

            <span style={styles.listaMeta}>
              Venda #{venda.id} · Lote{" "}
              {venda.lote_id || "---"} ·{" "}
              {dataBR(venda.data_venda)}
            </span>
          </div>

          <div style={styles.listaDireita}>
            <strong style={styles.valorPositivo}>
              {moeda(venda.valor_total)}
            </strong>

            <Link
              href={`/admin/vendas/${venda.id}`}
              style={styles.abrir}
            >
              Abrir
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

function ListaRecebimentos({ recebimentos }) {
  if (recebimentos.length === 0) {
    return (
      <Vazio texto="Nenhum recebimento registrado." />
    );
  }

  return (
    <div style={styles.lista}>
      {recebimentos.map((recebimento) => (
        <div
          key={recebimento.id}
          style={styles.listaItem}
        >
          <div>
            <strong>
              {recebimento.cliente}
            </strong>

            <span style={styles.listaMeta}>
              {dataHoraBR(
                recebimento.data_recebimento
              )}{" "}
              ·{" "}
              {formatarForma(
                recebimento.forma_pagamento
              )}
            </span>
          </div>

          <div style={styles.listaDireita}>
            <strong style={styles.valorPositivo}>
              {moeda(recebimento.valor)}
            </strong>

            {recebimento.venda_id && (
              <Link
                href={`/admin/vendas/${recebimento.venda_id}`}
                style={styles.abrir}
              >
                Venda
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function ListaVencimentos({ parcelas }) {
  if (parcelas.length === 0) {
    return (
      <Vazio texto="Nenhum vencimento próximo." />
    );
  }

  return (
    <div style={styles.lista}>
      {parcelas.map((parcela) => (
        <div
          key={parcela.id}
          style={styles.listaItem}
        >
          <div>
            <strong>{parcela.cliente}</strong>

            <span style={styles.listaMeta}>
              Parcela {parcela.numero} · Lote{" "}
              {parcela.lote_id || "---"} ·{" "}
              {dataBR(parcela.vencimento)}
            </span>
          </div>

          <div style={styles.listaDireita}>
            <strong>
              {moeda(parcela.saldo)}
            </strong>

            <Link
              href={`/admin/vendas/${parcela.venda_id}`}
              style={styles.abrir}
            >
              Abrir
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

function ListaReservas({ reservas }) {
  if (reservas.length === 0) {
    return (
      <Vazio texto="Nenhuma reserva pendente." />
    );
  }

  return (
    <div style={styles.lista}>
      {reservas.map((reserva) => (
        <div
          key={reserva.id}
          style={styles.listaItem}
        >
          <div>
            <strong>{reserva.nome}</strong>

            <span style={styles.listaMeta}>
              Lote {reserva.lote_id || "---"} ·{" "}
              {dataBR(reserva.data_reserva)}
            </span>
          </div>

          <div style={styles.listaDireita}>
            <span style={styles.pendente}>
              Pendente
            </span>

            <Link
              href="/admin/reservas"
              style={styles.abrir}
            >
              Analisar
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

function ListaDocumentos({ documentos }) {
  if (documentos.length === 0) {
    return (
      <Vazio texto="Nenhum documento gerado." />
    );
  }

  return (
    <div style={styles.documentosGrid}>
      {documentos.map((documento) => (
        <div
          key={documento.id}
          style={styles.documento}
        >
          <div style={styles.documentoIcone}>
            📄
          </div>

          <div style={styles.documentoConteudo}>
            <strong>
              {documento.titulo}
            </strong>

            <span style={styles.listaMeta}>
              {documento.cliente} ·{" "}
              {dataBR(documento.criado_em)}
            </span>

            <span style={styles.documentoTipo}>
              {formatarTipoDocumento(
                documento.tipo
              )}{" "}
              · Versão {documento.versao}
            </span>
          </div>

          {documento.venda_id && (
            <Link
              href={`/admin/vendas/${documento.venda_id}`}
              style={styles.abrir}
            >
              Abrir venda
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}

function Vazio({ texto }) {
  return <p style={styles.vazio}>{texto}</p>;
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

function moedaCompacta(valor) {
  return new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    maximumFractionDigits: 1,
    style: "currency",
    currency: "BRL",
  }).format(Number(valor || 0));
}

function dataBR(valor) {
  if (!valor) return "---";

  return new Date(valor).toLocaleDateString(
    "pt-BR"
  );
}

function dataHoraBR(valor) {
  if (!valor) return "---";

  return new Date(valor).toLocaleString(
    "pt-BR",
    {
      dateStyle: "short",
      timeStyle: "short",
    }
  );
}

function formatarForma(valor) {
  const mapa = {
    pix: "PIX",
    dinheiro: "Dinheiro",
    boleto: "Boleto",
    cartao: "Cartão",
    transferencia: "Transferência",
  };

  return mapa[valor] || valor || "---";
}

function formatarTipoDocumento(tipo) {
  const mapa = {
    recibo_provisorio:
      "Recibo provisório",
    recibo_definitivo:
      "Recibo definitivo",
    recibo_parcela:
      "Recibo de pagamento",
    contrato_compra_venda:
      "Contrato de compra e venda",
    termo_quitacao:
      "Termo de quitação",
  };

  return mapa[tipo] || tipo || "---";
}

const styles = {
  hero: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 18,
    flexWrap: "wrap",
    padding: 20,
    marginBottom: 16,
    borderRadius: 20,
    color: "#FFFFFF",
    background:
      "linear-gradient(135deg,#0F4C81,#0B3B66 55%,#0F766E)",
    boxShadow:
      "0 18px 40px rgba(15,76,129,.22)",
  },

  badge: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: 999,
    background: "rgba(255,255,255,.14)",
    fontSize: 12,
    fontWeight: 900,
  },

  heroTitle: {
    margin: "9px 0 0",
    fontSize: 27,
  },

  heroText: {
    margin: "7px 0 0",
    color: "#DCEEFF",
    maxWidth: 680,
  },

  heroActions: {
    display: "flex",
    gap: 9,
    flexWrap: "wrap",
  },

  heroPrimary: {
    padding: "11px 14px",
    borderRadius: 10,
    background: "#FFC107",
    color: "#0F4C81",
    textDecoration: "none",
    fontWeight: 900,
  },

  heroSecondary: {
    padding: "11px 14px",
    borderRadius: 10,
    background: "#FFFFFF",
    color: "#0F4C81",
    textDecoration: "none",
    fontWeight: 900,
  },

  indicadores: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(190px,1fr))",
    gap: 12,
    marginBottom: 16,
  },

  indicador: {
    display: "grid",
    gridTemplateColumns: "48px 1fr",
    gap: 11,
    alignItems: "center",
    background: "#F8FAFC",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 15,
    padding: 14,
  },

  indicadorIcone: {
    width: 48,
    height: 48,
    borderRadius: 14,
    display: "grid",
    placeItems: "center",
    fontSize: 21,
  },

  indicadorTitulo: {
    display: "block",
    color: "#64748B",
    fontSize: 12,
    fontWeight: 800,
  },

  indicadorValor: {
    display: "block",
    marginTop: 4,
    fontSize: 22,
  },

  indicadorDescricao: {
    display: "block",
    marginTop: 3,
    color: "#64748B",
    fontSize: 12,
  },

  duasColunas: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(360px,1fr))",
    gap: 14,
  },

  card: {
    background: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 14,
  },

  cardTitle: {
    margin: 0,
    fontSize: 17,
  },

  cardDescription: {
    margin: "5px 0 0",
    color: "#64748B",
    fontSize: 13,
  },

  cardLink: {
    color: "#0F4C81",
    textDecoration: "none",
    fontWeight: 900,
    fontSize: 13,
  },

  grafico: {
    height: 245,
    display: "grid",
    gridTemplateColumns:
      "repeat(6,minmax(45px,1fr))",
    alignItems: "end",
    gap: 10,
  },

  graficoItem: {
    height: "100%",
    display: "grid",
    gridTemplateRows: "1fr auto auto",
    gap: 5,
    textAlign: "center",
  },

  barraArea: {
    height: "100%",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    paddingTop: 10,
  },

  barra: {
    width: "62%",
    minHeight: 3,
    maxWidth: 52,
    background:
      "linear-gradient(180deg,#22C55E,#0F766E)",
    borderRadius: "9px 9px 3px 3px",
  },

  graficoValor: {
    fontSize: 11,
    color: "#334155",
  },

  graficoMes: {
    color: "#64748B",
    fontSize: 11,
    textTransform: "capitalize",
  },

  statusLotes: {
    display: "grid",
    gap: 15,
  },

  statusItem: {
    display: "grid",
    gap: 7,
  },

  statusTopo: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
  },

  statusNome: {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    fontWeight: 800,
  },

  statusPonto: {
    width: 12,
    height: 12,
    borderRadius: "50%",
  },

  statusTrilha: {
    height: 10,
    background: "#E5E7EB",
    borderRadius: 999,
    overflow: "hidden",
  },

  statusPreenchimento: {
    height: "100%",
    borderRadius: 999,
  },

  statusPercentual: {
    color: "#64748B",
    fontSize: 11,
  },

  lista: {
    display: "grid",
    gap: 9,
  },

  listaItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    padding: 11,
    background: "#F8FAFC",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 11,
  },

  listaMeta: {
    display: "block",
    marginTop: 4,
    color: "#64748B",
    fontSize: 12,
  },

  listaDireita: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    flexWrap: "wrap",
  },

  valorPositivo: {
    color: "#16A34A",
  },

  abrir: {
    padding: "7px 9px",
    borderRadius: 8,
    background: "#0F4C81",
    color: "#FFFFFF",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 900,
  },

  pendente: {
    padding: "5px 8px",
    borderRadius: 999,
    background: "#FEF3C7",
    color: "#92400E",
    fontSize: 11,
    fontWeight: 900,
  },

  documentosGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(270px,1fr))",
    gap: 10,
  },

  documento: {
    display: "grid",
    gridTemplateColumns: "42px 1fr auto",
    gap: 10,
    alignItems: "center",
    padding: 12,
    background: "#F8FAFC",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 12,
  },

  documentoIcone: {
    width: 42,
    height: 42,
    borderRadius: 12,
    background: "#EDE9FE",
    display: "grid",
    placeItems: "center",
  },

  documentoConteudo: {
    minWidth: 0,
  },

  documentoTipo: {
    display: "block",
    marginTop: 4,
    color: "#6D28D9",
    fontSize: 11,
    fontWeight: 800,
  },

  vazio: {
    color: "#64748B",
    marginBottom: 0,
  },
};