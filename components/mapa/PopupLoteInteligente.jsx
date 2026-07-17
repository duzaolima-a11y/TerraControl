
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import useDetalhesLote from "./popup-lote-inteligente/useDetalhesLote";

import {
  dataBR,
  dataHoraBR,
  formatarForma,
  formatarStatusLote,
  formatarTipoDocumento,
  iconeDocumento,
  iniciais,
  medida,
  moeda,
  whatsappLink,
} from "./popup-lote-inteligente/formatadores";

import { visualEvento } from "./popup-lote-inteligente/visualEvento";

import {
  EmptyState,
  InfoItem,
  Loading,
  StatusBadge,
} from "@/components/ui";

const ABAS = [
  {
    id: "lote",
    texto: "Lote",
    icone: "🏡",
  },
  {
    id: "cliente",
    texto: "Cliente",
    icone: "👤",
  },
  {
    id: "financeiro",
    texto: "Financeiro",
    icone: "💰",
  },
  {
    id: "documentos",
    texto: "Documentos",
    icone: "📄",
  },
  {
    id: "timeline",
    texto: "Timeline",
    icone: "📜",
  },
];

export default function PopupLoteInteligente({
  loteId,
  onFechar,
}) {
  const { dados, carregando, erro } =
    useDetalhesLote(loteId);

  const [abaAtiva, setAbaAtiva] =
    useState("lote");

  useEffect(() => {
    function fecharComEscape(event) {
      if (event.key === "Escape") {
        onFechar();
      }
    }

    window.addEventListener(
      "keydown",
      fecharComEscape
    );

    return () => {
      window.removeEventListener(
        "keydown",
        fecharComEscape
      );
    };
  }, [onFechar]);

  if (!loteId) return null;

  return (
    <div
      style={styles.overlay}
      onClick={onFechar}
    >
      <aside
        style={styles.painel}
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        <button
          type="button"
          onClick={onFechar}
          style={styles.fechar}
          aria-label="Fechar painel"
        >
          ✕
        </button>

        {carregando ? (
          <div style={styles.estadoCentral}>
            <Loading texto="Carregando informações do lote..." />
          </div>
        ) : erro ? (
          <div style={styles.estadoCentral}>
            <p style={styles.erro}>{erro}</p>
          </div>
        ) : dados ? (
          <Conteudo
            dados={dados}
            abaAtiva={abaAtiva}
            setAbaAtiva={setAbaAtiva}
          />
        ) : (
          <div style={styles.estadoCentral}>
            <EmptyState texto="Não foi possível localizar os dados do lote." />
          </div>
        )}
      </aside>
    </div>
  );
}

function Conteudo({
  dados,
  abaAtiva,
  setAbaAtiva,
}) {
  const { lote, venda } = dados;

  return (
    <div style={styles.conteudo}>
      <header style={styles.cabecalho}>
        <div>
          <span style={styles.codigo}>
            {lote.id}
          </span>

          <h2 style={styles.titulo}>
            Quadra {lote.quadra || "---"} · Lote{" "}
            {lote.lote || "---"}
          </h2>

          <p style={styles.subtitulo}>
            Central inteligente do lote
          </p>
        </div>

        <StatusLote status={lote.status} />
      </header>

      <nav style={styles.abas}>
        {ABAS.map((aba) => (
          <button
            key={aba.id}
            type="button"
            onClick={() =>
              setAbaAtiva(aba.id)
            }
            style={{
              ...styles.aba,
              ...(abaAtiva === aba.id
                ? styles.abaAtiva
                : {}),
            }}
          >
            <span>{aba.icone}</span>
            {aba.texto}
          </button>
        ))}
      </nav>

      <main style={styles.areaAba}>
        {abaAtiva === "lote" && (
          <AbaLote dados={dados} />
        )}

        {abaAtiva === "cliente" && (
          <AbaCliente dados={dados} />
        )}

        {abaAtiva === "financeiro" && (
          <AbaFinanceiro dados={dados} />
        )}

        {abaAtiva === "documentos" && (
          <AbaDocumentos dados={dados} />
        )}

        {abaAtiva === "timeline" && (
          <AbaTimeline dados={dados} />
        )}
      </main>

      {venda && (
        <footer style={styles.rodape}>
          <Link
            href={`/admin/vendas/${venda.id}`}
            style={styles.acaoPrincipal}
          >
            Abrir venda completa
          </Link>

          {dados.cliente?.id && (
            <Link
              href={`/admin/clientes/${dados.cliente.id}`}
              style={styles.acaoSecundaria}
            >
              Abrir cliente
            </Link>
          )}
        </footer>
      )}
    </div>
  );
}

function AbaLote({ dados }) {
  const { lote, venda } = dados;

  return (
    <div style={styles.abaConteudo}>
      <Bloco
        titulo="Identificação"
        icone="🏡"
      >
        <div style={styles.infoGrid}>
          <InfoItem
            label="Código"
            value={lote.id}
          />
          <InfoItem
            label="Quadra"
            value={lote.quadra}
          />
          <InfoItem
            label="Lote"
            value={lote.lote}
          />
          <InfoItem
            label="Status"
            value={formatarStatusLote(
              lote.status
            )}
          />
          <InfoItem
            label="Valor cadastrado"
            value={
              lote.valor !== null
                ? moeda(lote.valor)
                : "---"
            }
          />
        </div>
      </Bloco>

      <Bloco
        titulo="Dimensões"
        icone="📐"
      >
        <div style={styles.infoGrid}>
          <InfoItem
            label="Área"
            value={medida(lote.area, "m²")}
          />
          <InfoItem
            label="Frente"
            value={medida(lote.frente, "m")}
          />
          <InfoItem
            label="Fundo"
            value={medida(lote.fundo, "m")}
          />
          <InfoItem
            label="Lado esquerdo"
            value={medida(
              lote.lado_esquerdo,
              "m"
            )}
          />
          <InfoItem
            label="Lado direito"
            value={medida(
              lote.lado_direito,
              "m"
            )}
          />
        </div>
      </Bloco>

      {!venda ? (
        <EmptyState
          icone="🏡"
          titulo="Lote sem venda ativa"
          descricao="Este lote não possui comprador ou venda ativa vinculada."
        />
      ) : (
        <Bloco
          titulo="Venda vinculada"
          icone="🤝"
        >
          <div style={styles.infoGrid}>
            <InfoItem
              label="Venda"
              value={`#${venda.id}`}
            />
            <InfoItem
              label="Data"
              value={dataBR(
                venda.data_venda
              )}
            />
            <InfoItem
              label="Valor"
              value={moeda(
                venda.valor_total
              )}
            />
            <InfoItem
              label="Situação"
              value={venda.status}
            />
          </div>
        </Bloco>
      )}
    </div>
  );
}

function AbaCliente({ dados }) {
  const { venda, cliente } = dados;

  if (!venda || !cliente) {
    return (
      <EmptyState
        icone="👤"
        titulo="Cliente não vinculado"
        descricao="Este lote não possui cliente em uma venda ativa."
      />
    );
  }

  return (
    <div style={styles.abaConteudo}>
      <section style={styles.clienteDestaque}>
        <div style={styles.avatar}>
          {iniciais(cliente.nome)}
        </div>

        <div>
          <strong style={styles.clienteNome}>
            {cliente.nome ||
              "Cliente não informado"}
          </strong>

          <span style={styles.clienteMeta}>
            CPF {cliente.cpf || "---"}
          </span>

          <span style={styles.clienteMeta}>
            {cliente.telefone ||
              "Telefone não informado"}
          </span>
        </div>
      </section>

      <Bloco
        titulo="Dados pessoais"
        icone="👤"
      >
        <div style={styles.infoGrid}>
          <InfoItem
            label="CPF"
            value={cliente.cpf}
          />
          <InfoItem
            label="RG"
            value={cliente.rg}
          />
          <InfoItem
            label="Estado civil"
            value={cliente.estado_civil}
          />
          <InfoItem
            label="Profissão"
            value={cliente.profissao}
          />
          <InfoItem
            label="Telefone"
            value={cliente.telefone}
          />
          <InfoItem
            label="E-mail"
            value={cliente.email}
          />
        </div>
      </Bloco>

      <Bloco
        titulo="Endereço"
        icone="📍"
      >
        <div style={styles.infoGrid}>
          <InfoItem
            label="Endereço"
            value={cliente.endereco}
          />
          <InfoItem
            label="Cidade"
            value={cliente.cidade}
          />
          <InfoItem
            label="UF"
            value={cliente.uf}
          />
        </div>
      </Bloco>

      {cliente.observacoes && (
        <Bloco
          titulo="Observações"
          icone="📝"
        >
          <p style={styles.texto}>
            {cliente.observacoes}
          </p>
        </Bloco>
      )}

      <div style={styles.acoesLinha}>
        {cliente.telefone && (
          <a
            href={whatsappLink(
              cliente.telefone,
              cliente.nome
            )}
            target="_blank"
            rel="noreferrer"
            style={styles.whatsapp}
          >
            💬 WhatsApp
          </a>
        )}

        <Link
          href={`/admin/clientes/${cliente.id}/editar`}
          style={styles.acaoSecundaria}
        >
          Editar cadastro
        </Link>
      </div>
    </div>
  );
}

function AbaFinanceiro({ dados }) {
  const {
    venda,
    financeiro,
    proxima_parcela,
    parcelas,
    recebimentos,
  } = dados;

  if (!venda || !financeiro) {
    return (
      <EmptyState
        icone="💰"
        titulo="Financeiro indisponível"
        descricao="O lote não possui venda ativa."
      />
    );
  }

  return (
    <div style={styles.abaConteudo}>
      <div style={styles.cards}>
        <MiniCard
          titulo="Valor da venda"
          valor={moeda(
            financeiro.valor_total
          )}
        />

        <MiniCard
          titulo="Entrada"
          valor={moeda(financeiro.entrada)}
        />

        <MiniCard
          titulo="Recebido"
          valor={moeda(
            financeiro.total_recebido
          )}
          cor="#16A34A"
        />

        <MiniCard
          titulo="Saldo"
          valor={moeda(financeiro.saldo)}
          cor={
            financeiro.saldo > 0
              ? "#DC2626"
              : "#16A34A"
          }
        />
      </div>

      <div style={styles.progressoBox}>
        <div style={styles.progressoTopo}>
          <div>
            <strong>
              Progresso financeiro
            </strong>

            <span
              style={styles.progressoTexto}
            >
              {
                financeiro.parcelas_quitadas
              }{" "}
              de {financeiro.total_parcelas}{" "}
              parcelas quitadas
            </span>
          </div>

          <strong style={styles.percentual}>
            {Number(
              financeiro.percentual || 0
            ).toFixed(0)}
            %
          </strong>
        </div>

        <div style={styles.trilha}>
          <div
            style={{
              ...styles.preenchimento,
              width: `${Math.min(
                Number(
                  financeiro.percentual || 0
                ),
                100
              )}%`,
            }}
          />
        </div>
      </div>

      {proxima_parcela ? (
        <section
          style={{
            ...styles.proxima,
            ...(proxima_parcela.status ===
            "vencida"
              ? styles.proximaVencida
              : {}),
          }}
        >
          <div>
            <strong>
              {proxima_parcela.status ===
              "vencida"
                ? "⚠️ Parcela vencida"
                : "📅 Próxima parcela"}
            </strong>

            <p style={styles.proximaTexto}>
              Parcela{" "}
              {proxima_parcela.numero} ·{" "}
              {dataBR(
                proxima_parcela.vencimento
              )}
            </p>

            <strong>
              Saldo:{" "}
              {moeda(
                proxima_parcela.saldo
              )}
            </strong>
          </div>

          <Link
            href={`/admin/vendas/${venda.id}`}
            style={styles.receber}
          >
            Receber
          </Link>
        </section>
      ) : (
        <div style={styles.quitada}>
          🏁 Venda financeiramente quitada.
        </div>
      )}

      <Bloco
        titulo="Parcelas"
        icone="📅"
      >
        <div style={styles.listaCompacta}>
          {(parcelas || [])
            .filter(
              (parcela) =>
                parcela.status !==
                "renegociada"
            )
            .slice(0, 8)
            .map((parcela) => (
              <div
                key={parcela.id}
                style={styles.linhaCompacta}
              >
                <div>
                  <strong>
                    Parcela {parcela.numero}
                  </strong>

                  <span
                    style={styles.listaMeta}
                  >
                    {dataBR(
                      parcela.vencimento
                    )}
                  </span>
                </div>

                <div
                  style={
                    styles.linhaCompactaDireita
                  }
                >
                  <strong>
                    {moeda(parcela.saldo)}
                  </strong>

                  <StatusBadge
                    status={
                      parcela.status ||
                      "aberta"
                    }
                  />
                </div>
              </div>
            ))}
        </div>
      </Bloco>

      <Bloco
        titulo="Últimos recebimentos"
        icone="💵"
      >
        {recebimentos.length === 0 ? (
          <p style={styles.textoSecundario}>
            Nenhum recebimento registrado.
          </p>
        ) : (
          <div style={styles.listaCompacta}>
            {recebimentos.map(
              (recebimento) => (
                <div
                  key={recebimento.id}
                  style={styles.linhaCompacta}
                >
                  <div>
                    <strong>
                      {moeda(
                        recebimento.valor
                      )}
                    </strong>

                    <span
                      style={styles.listaMeta}
                    >
                      {dataBR(
                        recebimento.data_recebimento
                      )}{" "}
                      ·{" "}
                      {formatarForma(
                        recebimento.forma_pagamento
                      )}
                    </span>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </Bloco>
    </div>
  );
}

function AbaDocumentos({ dados }) {
  const { venda, documentos } = dados;

  if (!venda) {
    return (
      <EmptyState
        icone="📄"
        titulo="Nenhum documento"
        descricao="O lote não possui venda ativa."
      />
    );
  }

  if (!documentos?.length) {
    return (
      <EmptyState
        icone="📄"
        titulo="Nenhum documento gerado"
        descricao="Abra a venda para gerar contrato ou recibo."
      />
    );
  }

  return (
    <div style={styles.abaConteudo}>
      <div style={styles.documentosLista}>
        {documentos.map((documento) => (
          <article
            key={documento.id}
            style={styles.documento}
          >
            <div
              style={styles.documentoIcone}
            >
              {iconeDocumento(
                documento.tipo
              )}
            </div>

            <div
              style={styles.documentoConteudo}
            >
              <strong>
                {documento.titulo ||
                  "Documento"}
              </strong>

              <span style={styles.listaMeta}>
                {formatarTipoDocumento(
                  documento.tipo
                )}{" "}
                · Versão{" "}
                {documento.versao || 1}
              </span>

              <span style={styles.listaMeta}>
                {dataHoraBR(
                  documento.criado_em
                )}
              </span>
            </div>

            <StatusBadge
              status={
                documento.status || "gerado"
              }
            />

            <Link
              href={`/admin/vendas/${venda.id}`}
              style={styles.abrirDocumento}
            >
              Abrir na venda
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

function AbaTimeline({ dados }) {
  const { venda, eventos } = dados;

  if (!venda) {
    return (
      <EmptyState
        icone="📜"
        titulo="Timeline indisponível"
        descricao="O lote não possui venda ativa."
      />
    );
  }

  if (!eventos?.length) {
    return (
      <EmptyState
        icone="📜"
        titulo="Nenhum evento registrado"
        descricao="Os eventos da venda aparecerão aqui."
      />
    );
  }

  return (
    <div style={styles.timeline}>
      {eventos.map((evento) => {
        const visual = visualEvento(
          evento.tipo
        );

        return (
          <article
            key={evento.id}
            style={styles.evento}
          >
            <div
              style={{
                ...styles.eventoIcone,
                background:
                  visual.background,
                color: visual.color,
              }}
            >
              {visual.icone}
            </div>

            <div style={styles.eventoConteudo}>
              <div style={styles.eventoTopo}>
                <strong>
                  {evento.titulo}
                </strong>

                <time style={styles.eventoData}>
                  {dataHoraBR(
                    evento.criado_em
                  )}
                </time>
              </div>

              {evento.descricao && (
                <p
                  style={
                    styles.eventoDescricao
                  }
                >
                  {evento.descricao}
                </p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function Bloco({
  titulo,
  icone,
  children,
}) {
  return (
    <section style={styles.bloco}>
      <h3 style={styles.blocoTitulo}>
        {icone} {titulo}
      </h3>

      {children}
    </section>
  );
}

function MiniCard({
  titulo,
  valor,
  cor = "#0F172A",
}) {
  return (
    <div style={styles.card}>
      <span style={styles.cardLabel}>
        {titulo}
      </span>

      <strong
        style={{
          ...styles.cardValor,
          color: cor,
        }}
      >
        {valor}
      </strong>
    </div>
  );
}

function StatusLote({ status }) {
  const mapa = {
    disponivel: "ativa",
    vendido: "cancelado",
    reservado: "gerado",
    bloqueado: "arquivado",
  };

  return (
    <StatusBadge
      status={mapa[status] || "default"}
      texto={formatarStatusLote(status)}
    />
  );
}



const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 10000,
    background: "rgba(15,23,42,.24)",
    display: "flex",
    justifyContent: "flex-end",
    backdropFilter: "blur(1px)",
  },

  painel: {
    position: "relative",
    width: 560,
    maxWidth: "96vw",
    height: "100vh",
    background: "#F8FAFC",
    boxShadow:
      "-18px 0 50px rgba(15,23,42,.22)",
    overflow: "hidden",
    animation:
      "slideInRight .2s ease-out",
  },

  fechar: {
    position: "absolute",
    top: 14,
    right: 14,
    zIndex: 5,
    width: 38,
    height: 38,
    border: "none",
    borderRadius: "50%",
    background: "#E2E8F0",
    color: "#334155",
    cursor: "pointer",
    fontWeight: 900,
  },

  estadoCentral: {
    minHeight: "100%",
    display: "grid",
    placeItems: "center",
    padding: 30,
  },

  erro: {
    color: "#DC2626",
    fontWeight: 800,
  },

  conteudo: {
    height: "100%",
    display: "grid",
    gridTemplateRows:
      "auto auto minmax(0,1fr) auto",
  },

  cabecalho: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    padding: "20px 62px 16px 20px",
    background:
      "linear-gradient(135deg,#0F4C81,#0F766E)",
    color: "#FFFFFF",
  },

  codigo: {
    display: "inline-block",
    fontSize: 12,
    fontWeight: 900,
    padding: "4px 8px",
    borderRadius: 999,
    background: "rgba(255,255,255,.14)",
  },

  titulo: {
    margin: "8px 0 0",
    fontSize: 23,
  },

  subtitulo: {
    margin: "5px 0 0",
    color: "#DCEEFF",
    fontSize: 13,
  },

  abas: {
    display: "flex",
    gap: 4,
    padding: "9px 10px",
    overflowX: "auto",
    background: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#E5E7EB",
  },

  aba: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    padding: "8px 10px",
    border: "none",
    borderRadius: 9,
    background: "transparent",
    color: "#64748B",
    fontWeight: 800,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },

  abaAtiva: {
    background: "#E0F2FE",
    color: "#0369A1",
  },

  areaAba: {
    overflowY: "auto",
    padding: 14,
  },

  abaConteudo: {
    display: "grid",
    gap: 12,
  },

  bloco: {
    background: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 14,
  },

  blocoTitulo: {
    margin: "0 0 12px",
    fontSize: 16,
    color: "#0F172A",
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(150px,1fr))",
    gap: 14,
  },

  clienteDestaque: {
    display: "grid",
    gridTemplateColumns: "58px 1fr",
    alignItems: "center",
    gap: 12,
    padding: 15,
    background: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 14,
  },

  avatar: {
    width: 58,
    height: 58,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    background: "#DBEAFE",
    color: "#1D4ED8",
    fontSize: 19,
    fontWeight: 900,
  },

  clienteNome: {
    display: "block",
    fontSize: 18,
  },

  clienteMeta: {
    display: "block",
    marginTop: 4,
    color: "#64748B",
    fontSize: 12,
  },

  texto: {
    margin: 0,
    color: "#475569",
    lineHeight: 1.5,
  },

  textoSecundario: {
    color: "#64748B",
  },

  acoesLinha: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },

  whatsapp: {
    padding: "10px 13px",
    borderRadius: 10,
    background: "#16A34A",
    color: "#FFFFFF",
    textDecoration: "none",
    fontWeight: 900,
  },

  cards: {
    display: "grid",
    gridTemplateColumns:
      "repeat(2,minmax(0,1fr))",
    gap: 9,
  },

  card: {
    display: "grid",
    gap: 4,
    padding: 12,
    background: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 12,
  },

  cardLabel: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: 800,
  },

  cardValor: {
    fontSize: 17,
  },

  progressoBox: {
    background: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 14,
  },

  progressoTopo: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },

  progressoTexto: {
    display: "block",
    marginTop: 4,
    color: "#64748B",
    fontSize: 12,
  },

  percentual: {
    fontSize: 22,
    color: "#16A34A",
  },

  trilha: {
    height: 11,
    background: "#E5E7EB",
    borderRadius: 999,
    overflow: "hidden",
  },

  preenchimento: {
    height: "100%",
    background: "#16A34A",
    borderRadius: 999,
  },

  proxima: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
    padding: 14,
    borderRadius: 14,
    background: "#EFF6FF",
    color: "#1E3A8A",
  },

  proximaVencida: {
    background: "#FEF2F2",
    color: "#991B1B",
  },

  proximaTexto: {
    margin: "5px 0",
  },

  receber: {
    padding: "9px 12px",
    borderRadius: 9,
    background: "#16A34A",
    color: "#FFFFFF",
    textDecoration: "none",
    fontWeight: 900,
  },

  quitada: {
    padding: 14,
    borderRadius: 14,
    background: "#DCFCE7",
    color: "#166534",
    fontWeight: 900,
  },

  listaCompacta: {
    display: "grid",
    gap: 8,
  },

  linhaCompacta: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    padding: 10,
    borderRadius: 10,
    background: "#F8FAFC",
  },

  linhaCompactaDireita: {
    display: "flex",
    alignItems: "center",
    gap: 7,
  },

  listaMeta: {
    display: "block",
    marginTop: 4,
    color: "#64748B",
    fontSize: 11,
  },

  documentosLista: {
    display: "grid",
    gap: 10,
  },

  documento: {
    display: "grid",
    gridTemplateColumns:
      "42px minmax(0,1fr) auto",
    gap: 10,
    alignItems: "center",
    padding: 12,
    background: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 13,
  },

  documentoIcone: {
    width: 42,
    height: 42,
    borderRadius: 11,
    background: "#EDE9FE",
    display: "grid",
    placeItems: "center",
    fontSize: 19,
  },

  documentoConteudo: {
    minWidth: 0,
  },

  abrirDocumento: {
    gridColumn: "1 / -1",
    justifySelf: "start",
    padding: "7px 9px",
    borderRadius: 8,
    background: "#0F4C81",
    color: "#FFFFFF",
    textDecoration: "none",
    fontSize: 12,
    fontWeight: 900,
  },

  timeline: {
    display: "grid",
    gap: 10,
  },

  evento: {
    display: "grid",
    gridTemplateColumns: "40px 1fr",
    gap: 10,
  },

  eventoIcone: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
  },

  eventoConteudo: {
    padding: 11,
    background: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 12,
  },

  eventoTopo: {
    display: "flex",
    justifyContent: "space-between",
    gap: 9,
    flexWrap: "wrap",
  },

  eventoData: {
    color: "#64748B",
    fontSize: 11,
  },

  eventoDescricao: {
    margin: "6px 0 0",
    color: "#475569",
    fontSize: 13,
    lineHeight: 1.45,
  },

  rodape: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    padding: 12,
    background: "#FFFFFF",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E5E7EB",
  },

  acaoPrincipal: {
    padding: "10px 13px",
    borderRadius: 9,
    background: "#0F4C81",
    color: "#FFFFFF",
    textDecoration: "none",
    fontWeight: 900,
  },

  acaoSecundaria: {
    padding: "10px 13px",
    borderRadius: 9,
    background: "#FFFFFF",
    color: "#0F4C81",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#CBD5E1",
    textDecoration: "none",
    fontWeight: 900,
  },
};