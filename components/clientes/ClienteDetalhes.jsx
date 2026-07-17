import Link from "next/link";

export default function ClienteDetalhes({ cliente }) {
  if (!cliente) {
    return <p>Cliente não encontrado.</p>;
  }

  const vendas = Array.isArray(cliente.vendas)
    ? cliente.vendas
    : [];

  const vendasAtivas = vendas.filter(
    (venda) => venda.status !== "cancelada"
  );
  
  const resumo = calcularResumo(vendasAtivas);
  const proximaParcela = localizarProximaParcela(vendasAtivas);
  const recebimentos = obterUltimosRecebimentos(vendasAtivas);
  const documentos = obterUltimosDocumentos(vendas);
  const eventos = obterUltimosEventos(vendas);

  return (
    <div>
      <div style={styles.acoesTopo}>
        <Link href="/admin/clientes" style={styles.voltar}>
          ← Voltar para clientes
        </Link>

        <Link
          href={`/admin/clientes/${cliente.id}/editar`}
          style={styles.editar}
        >
          ✏️ Editar cadastro
        </Link>
      </div>

      <section style={styles.dashboard}>
        <div style={styles.dashboardHeader}>
          <div>
            <span style={styles.badge}>Cliente #{cliente.id}</span>

            <h2 style={styles.nome}>
              {cliente.nome || "Cliente sem nome"}
            </h2>

            <p style={styles.localizacao}>
              {montarLocalizacao(cliente)}
            </p>
          </div>

          <div style={styles.contatos}>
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

            {cliente.telefone && (
              <a
                href={`tel:${somenteNumeros(
                  cliente.telefone
                )}`}
                style={styles.contatoSecundario}
              >
                ☎ Ligar
              </a>
            )}

            {cliente.email && (
              <a
                href={`mailto:${cliente.email}`}
                style={styles.contatoSecundario}
              >
                ✉ E-mail
              </a>
            )}
          </div>
        </div>

        <div style={styles.resumoCards}>
          <ResumoCard
            titulo="Valor Comprado"
            valor={moeda(resumo.valorTotal)}
          />

          <ResumoCard
            titulo="Total Recebido"
            valor={moeda(resumo.recebido)}
            cor="#16A34A"
          />

          <ResumoCard
            titulo="Saldo Devedor"
            valor={moeda(resumo.saldo)}
            cor={resumo.saldo > 0 ? "#DC2626" : "#16A34A"}
          />

          <ResumoCard
            titulo="Vendas Ativas"
            valor={resumo.vendas}
          />

          <ResumoCard
            titulo="Parcelas Vencidas"
            valor={resumo.vencidas}
            cor={resumo.vencidas > 0 ? "#DC2626" : "#0F172A"}
          />
        </div>

        <div style={styles.progressoBox}>
          <div style={styles.progressoHeader}>
            <div>
              <strong>Progresso financeiro</strong>

              <span style={styles.progressoDescricao}>
                {resumo.percentual.toFixed(1)}% do valor total recebido
              </span>
            </div>

            <strong style={styles.percentual}>
              {resumo.percentual.toFixed(0)}%
            </strong>
          </div>

          <div style={styles.trilha}>
            <div
              style={{
                ...styles.preenchimento,
                width: `${resumo.percentual}%`,
              }}
            />
          </div>
        </div>
      </section>

      <section style={styles.card}>
        <h3 style={styles.sectionTitle}>
          👤 Dados cadastrais
        </h3>

        <div style={styles.infoGrid}>
          <Info label="CPF" valor={cliente.cpf} />
          <Info label="RG" valor={cliente.rg} />
          <Info label="Telefone" valor={cliente.telefone} />
          <Info label="E-mail" valor={cliente.email} />
          <Info
            label="Estado civil"
            valor={cliente.estado_civil}
          />
          <Info
            label="Profissão"
            valor={cliente.profissao}
          />
          <Info
            label="Endereço"
            valor={cliente.endereco}
          />
          <Info label="Cidade" valor={cliente.cidade} />
          <Info label="UF" valor={cliente.uf} />
        </div>

        {cliente.observacoes && (
          <div style={styles.observacoes}>
            <strong>Observações</strong>
            <p>{cliente.observacoes}</p>
          </div>
        )}
      </section>

      <div style={styles.duasColunas}>
        <section style={styles.card}>
          <h3 style={styles.sectionTitle}>
            📅 Próximo compromisso financeiro
          </h3>

          {proximaParcela ? (
            <div
              style={{
                ...styles.proximaParcela,
                ...(proximaParcela.vencida
                  ? styles.proximaParcelaVencida
                  : {}),
              }}
            >
              <div>
                <strong>
                  {proximaParcela.vencida
                    ? "⚠️ Parcela vencida"
                    : "Próxima parcela"}
                </strong>

                <p style={styles.proximaTexto}>
                  Venda #{proximaParcela.vendaId} · Lote{" "}
                  {proximaParcela.loteId}
                </p>

                <p style={styles.proximaTexto}>
                  Parcela {proximaParcela.numero} ·{" "}
                  {dataBR(proximaParcela.vencimento)}
                </p>

                <strong>
                  Saldo: {moeda(proximaParcela.saldo)}
                </strong>
              </div>

              <Link
                href={`/admin/vendas/${proximaParcela.vendaId}`}
                style={styles.abrirVenda}
              >
                Abrir venda
              </Link>
            </div>
          ) : (
            <p style={styles.empty}>
              Nenhuma parcela pendente encontrada.
            </p>
          )}
        </section>

        <section style={styles.card}>
          <h3 style={styles.sectionTitle}>
            💰 Últimos recebimentos
          </h3>

          {recebimentos.length === 0 ? (
            <p style={styles.empty}>
              Nenhum recebimento registrado.
            </p>
          ) : (
            <div style={styles.lista}>
              {recebimentos.map((item) => (
                <div key={item.id} style={styles.listaItem}>
                  <div>
                    <strong>{moeda(item.valor)}</strong>

                    <span style={styles.listaMeta}>
                      {dataBR(item.data_recebimento)} ·{" "}
                      {formatarForma(item.forma_pagamento)}
                    </span>
                  </div>

                  <Link
                    href={`/admin/vendas/${item.vendaId}`}
                    style={styles.link}
                  >
                    Venda #{item.vendaId}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section style={styles.card}>
        <h3 style={styles.sectionTitle}>
          🏡 Vendas e lotes do cliente
        </h3>

        {vendas.length === 0 ? (
          <p style={styles.empty}>
            Nenhuma venda vinculada a este cliente.
          </p>
        ) : (
          <div style={styles.tableBox}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Venda</th>
                  <th style={styles.th}>Lote</th>
                  <th style={styles.th}>Data</th>
                  <th style={styles.th}>Valor</th>
                  <th style={styles.th}>Recebido</th>
                  <th style={styles.th}>Saldo</th>
                  <th style={styles.th}>Parcelas</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Ações</th>
                </tr>
              </thead>

              <tbody>
                {vendas.map((venda) => {
                  const financeiro =
                    calcularFinanceiroVenda(venda);

                  return (
                    <tr key={venda.id}>
                      <td style={styles.td}>#{venda.id}</td>

                      <td style={styles.td}>
                        {venda.lote_id || "---"}
                      </td>

                      <td style={styles.td}>
                        {dataBR(venda.data_venda)}
                      </td>

                      <td style={styles.td}>
                        {moeda(venda.valor_total)}
                      </td>

                      <td style={styles.td}>
                        {moeda(financeiro.recebido)}
                      </td>

                      <td style={styles.td}>
                        {moeda(financeiro.saldo)}
                      </td>

                      <td style={styles.td}>
                        {financeiro.totalParcelas}
                      </td>

                      <td style={styles.td}>
                        <Status status={venda.status} />
                      </td>

                      <td style={styles.td}>
                        <Link
                          href={`/admin/vendas/${venda.id}`}
                          style={styles.link}
                        >
                          Abrir venda
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div style={styles.duasColunas}>
        <section style={styles.card}>
          <h3 style={styles.sectionTitle}>
            📄 Últimos documentos
          </h3>

          {documentos.length === 0 ? (
            <p style={styles.empty}>
              Nenhum documento gerado.
            </p>
          ) : (
            <div style={styles.lista}>
              {documentos.map((documento) => (
                <div
                  key={documento.id}
                  style={styles.listaItem}
                >
                  <div>
                    <strong>
                      {documento.titulo || "Documento"}
                    </strong>

                    <span style={styles.listaMeta}>
                      {formatarTipoDocumento(
                        documento.tipo
                      )}{" "}
                      · {dataBR(documento.criado_em)}
                    </span>
                  </div>

                  <Link
                    href={`/admin/vendas/${documento.vendaId}`}
                    style={styles.link}
                  >
                    Ver na venda
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section style={styles.card}>
          <h3 style={styles.sectionTitle}>
            📜 Atividades recentes
          </h3>

          {eventos.length === 0 ? (
            <p style={styles.empty}>
              Nenhuma atividade registrada.
            </p>
          ) : (
            <div style={styles.lista}>
              {eventos.map((evento) => (
                <div
                  key={evento.id}
                  style={styles.evento}
                >
                  <span style={styles.eventoIcone}>
                    {iconeEvento(evento.tipo)}
                  </span>

                  <div>
                    <strong>{evento.titulo}</strong>

                    {evento.descricao && (
                      <p style={styles.eventoDescricao}>
                        {evento.descricao}
                      </p>
                    )}

                    <span style={styles.listaMeta}>
                      {dataHoraBR(evento.criado_em)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function calcularResumo(vendas) {
  const resumo = vendas.reduce(
    (acc, venda) => {
      const financeiro = calcularFinanceiroVenda(venda);

      acc.valorTotal += Number(venda.valor_total || 0);
      acc.recebido += financeiro.recebido;
      acc.saldo += financeiro.saldo;
      acc.vendas += 1;
      acc.vencidas += financeiro.vencidas;

      return acc;
    },
    {
      valorTotal: 0,
      recebido: 0,
      saldo: 0,
      vendas: 0,
      vencidas: 0,
      percentual: 0,
    }
  );

  resumo.percentual =
    resumo.valorTotal > 0
      ? Math.min(
          (resumo.recebido / resumo.valorTotal) * 100,
          100
        )
      : 0;

  return resumo;
}

function calcularFinanceiroVenda(venda) {
  const parcelas = Array.isArray(venda.parcelas)
    ? venda.parcelas
    : [];

  const entrada = Number(venda.entrada || 0);

  const recebidoParcelas = parcelas.reduce(
    (total, parcela) =>
      total + Number(parcela.valor_pago || 0),
    0
  );

  const recebido = entrada + recebidoParcelas;

  const saldoParcelas = parcelas
    .filter(
      (parcela) =>
        parcela.status !== "renegociada"
    )
    .reduce(
      (total, parcela) =>
        total + Number(parcela.saldo || 0),
      0
    );

  const valorTotal = Number(venda.valor_total || 0);

  const saldo =
    parcelas.length > 0
      ? saldoParcelas
      : Math.max(valorTotal - recebido, 0);

  const vencidas = parcelas.filter(
    (parcela) => {
      if (
        parcela.status === "quitada" ||
        parcela.status === "renegociada"
      ) {
        return false;
      }

      return (
        Number(parcela.saldo || 0) > 0 &&
        inicioDoDia(parcela.vencimento) <
          inicioDoDia(new Date())
      );
    }
  ).length;

  return {
    recebido,
    saldo,
    vencidas,
    totalParcelas: parcelas.length,
  };
}

function localizarProximaParcela(vendas) {
  const parcelas = vendas.flatMap((venda) =>
    (venda.parcelas || [])
      .filter(
        (parcela) =>
          parcela.status !== "quitada" &&
          parcela.status !== "renegociada" &&
          Number(parcela.saldo || 0) > 0
      )
      .map((parcela) => ({
        ...parcela,
        vendaId: venda.id,
        loteId: venda.lote_id || "---",
      }))
  );

  parcelas.sort(
    (a, b) =>
      new Date(a.vencimento).getTime() -
      new Date(b.vencimento).getTime()
  );

  const parcela = parcelas[0];

  if (!parcela) return null;

  return {
    ...parcela,
    vencida:
      inicioDoDia(parcela.vencimento) <
      inicioDoDia(new Date()),
  };
}

function obterUltimosRecebimentos(vendas) {
  return vendas
    .flatMap((venda) =>
      (venda.recebimentos || []).map(
        (recebimento) => ({
          ...recebimento,
          vendaId: venda.id,
        })
      )
    )
    .sort(
      (a, b) =>
        new Date(b.data_recebimento || 0).getTime() -
        new Date(a.data_recebimento || 0).getTime()
    )
    .slice(0, 5);
}

function obterUltimosDocumentos(vendas) {
  return vendas
    .flatMap((venda) =>
      (venda.documentos || []).map(
        (documento) => ({
          ...documento,
          vendaId: venda.id,
        })
      )
    )
    .sort(
      (a, b) =>
        new Date(b.criado_em || 0).getTime() -
        new Date(a.criado_em || 0).getTime()
    )
    .slice(0, 5);
}

function obterUltimosEventos(vendas) {
  return vendas
    .flatMap((venda) =>
      (venda.eventos_venda || []).map(
        (evento) => ({
          ...evento,
          vendaId: venda.id,
        })
      )
    )
    .sort(
      (a, b) =>
        new Date(b.criado_em || 0).getTime() -
        new Date(a.criado_em || 0).getTime()
    )
    .slice(0, 6);
}

function ResumoCard({
  titulo,
  valor,
  cor = "#0F172A",
}) {
  return (
    <div style={styles.resumoCard}>
      <span style={styles.resumoTitulo}>
        {titulo}
      </span>

      <strong
        style={{
          ...styles.resumoValor,
          color: cor,
        }}
      >
        {valor}
      </strong>
    </div>
  );
}

function Info({ label, valor }) {
  return (
    <div>
      <span style={styles.infoLabel}>{label}</span>
      <strong style={styles.infoValue}>
        {valor || "---"}
      </strong>
    </div>
  );
}

function Status({ status }) {
  const configuracoes = {
    ativa: {
      texto: "Ativa",
      fundo: "#DCFCE7",
      cor: "#166534",
    },

    cancelada: {
      texto: "Cancelada",
      fundo: "#FEE2E2",
      cor: "#991B1B",
    },

    escriturada: {
      texto: "Escriturada",
      fundo: "#DBEAFE",
      cor: "#1D4ED8",
    },
  };

  const item =
    configuracoes[status] || {
      texto: status || "---",
      fundo: "#F1F5F9",
      cor: "#475569",
    };

  return (
    <span
      style={{
        background: item.fundo,
        color: item.cor,
        borderRadius: 999,
        padding: "5px 9px",
        fontSize: 12,
        fontWeight: 900,
      }}
    >
      {item.texto}
    </span>
  );
}

function whatsappLink(telefone, nome) {
  const numero = somenteNumeros(telefone);
  const numeroBrasil = numero.startsWith("55")
    ? numero
    : `55${numero}`;

  const mensagem = encodeURIComponent(
    `Olá ${nome || ""}, tudo bem? Entramos em contato pelo TerraControl.`
  );

  return `https://wa.me/${numeroBrasil}?text=${mensagem}`;
}

function somenteNumeros(valor) {
  return String(valor || "").replace(/\D/g, "");
}

function montarLocalizacao(cliente) {
  const partes = [
    cliente.cidade,
    cliente.uf,
  ].filter(Boolean);

  return partes.length > 0
    ? partes.join(" / ")
    : "Localização não informada";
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
      "Recibo provisório de compra e venda",
    recibo_definitivo:
      "Recibo definitivo de compra e venda",
    recibo_parcela: "Recibo de pagamento",
    contrato_compra_venda:
      "Contrato de compra e venda",
    termo_quitacao: "Termo de quitação",
  };

  return mapa[tipo] || tipo || "---";
}

function iconeEvento(tipo) {
  const mapa = {
    venda_criada: "🛒",
    venda_cancelada: "❌",
    parcelas_geradas: "📅",
    pagamento_parcial: "💵",
    parcela_quitada: "✅",
    recibo_gerado: "🧾",
    contrato_gerado: "📄",
    renegociacao_criada: "🔄",
    venda_quitada: "🏁",
  };

  return mapa[tipo] || "•";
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

function inicioDoDia(valor) {
  const data = new Date(valor);
  data.setHours(0, 0, 0, 0);
  return data;
}

const styles = {
  acoesTopo: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 14,
  },

  voltar: {
    display: "inline-block",
    color: "#0F4C81",
    fontWeight: 800,
    textDecoration: "none",
    padding: "9px 0",
  },

  editar: {
    display: "inline-block",
    background: "#0F4C81",
    color: "#fff",
    padding: "9px 12px",
    borderRadius: 10,
    fontWeight: 800,
    textDecoration: "none",
  },

  dashboard: {
    background:
      "linear-gradient(135deg,#0F4C81,#0B3B66 55%,#0F766E)",
    color: "#fff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 14,
    boxShadow:
      "0 18px 40px rgba(15,76,129,.22)",
  },

  dashboardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 14,
    flexWrap: "wrap",
    marginBottom: 16,
  },

  badge: {
    display: "inline-block",
    background: "rgba(255,255,255,.14)",
    padding: "5px 9px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 900,
  },

  nome: {
    margin: "8px 0 0 0",
    fontSize: 28,
  },

  localizacao: {
    margin: "6px 0 0 0",
    color: "#DCEEFF",
  },

  contatos: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },

  whatsapp: {
    padding: "10px 13px",
    borderRadius: 10,
    background: "#16A34A",
    color: "#fff",
    textDecoration: "none",
    fontWeight: 900,
  },

  contatoSecundario: {
    padding: "10px 13px",
    borderRadius: 10,
    background: "#fff",
    color: "#0F4C81",
    textDecoration: "none",
    fontWeight: 900,
  },

  resumoCards: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(155px,1fr))",
    gap: 10,
    marginBottom: 14,
  },

  resumoCard: {
    background: "#fff",
    color: "#0F172A",
    borderRadius: 14,
    padding: 13,
    display: "grid",
    gap: 5,
  },

  resumoTitulo: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: 800,
  },

  resumoValor: {
    fontSize: 21,
  },

  progressoBox: {
    background: "rgba(255,255,255,.10)",
    border: "1px solid rgba(255,255,255,.18)",
    borderRadius: 15,
    padding: 14,
  },

  progressoHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center",
    marginBottom: 10,
  },

  progressoDescricao: {
    display: "block",
    color: "#DCEEFF",
    fontSize: 13,
    marginTop: 3,
  },

  percentual: {
    fontSize: 24,
  },

  trilha: {
    height: 12,
    borderRadius: 999,
    background: "rgba(255,255,255,.18)",
    overflow: "hidden",
  },

  preenchimento: {
    height: "100%",
    background: "#4ADE80",
    borderRadius: 999,
  },

  card: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    boxShadow:
      "0 8px 20px rgba(15,23,42,.05)",
  },

  sectionTitle: {
    margin: "0 0 12px 0",
    fontSize: 18,
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(180px,1fr))",
    gap: 14,
  },

  infoLabel: {
    display: "block",
    color: "#64748B",
    fontSize: 13,
    marginBottom: 4,
  },

  infoValue: {
    fontSize: 16,
  },

  observacoes: {
    marginTop: 16,
    padding: 13,
    borderRadius: 12,
    background: "#F8FAFC",
    color: "#475569",
  },

  duasColunas: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(300px,1fr))",
    gap: 14,
  },

  proximaParcela: {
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

  proximaParcelaVencida: {
    background: "#FEF2F2",
    color: "#991B1B",
  },

  proximaTexto: {
    margin: "5px 0",
  },

  abrirVenda: {
    padding: "9px 12px",
    borderRadius: 10,
    background: "#0F4C81",
    color: "#fff",
    textDecoration: "none",
    fontWeight: 900,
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
    border: "1px solid #E5E7EB",
    borderRadius: 11,
    background: "#F8FAFC",
  },

  listaMeta: {
    display: "block",
    marginTop: 4,
    color: "#64748B",
    fontSize: 12,
  },

  evento: {
    display: "grid",
    gridTemplateColumns: "34px 1fr",
    gap: 10,
    padding: 11,
    border: "1px solid #E5E7EB",
    borderRadius: 11,
    background: "#F8FAFC",
  },

  eventoIcone: {
    width: 34,
    height: 34,
    borderRadius: "50%",
    background: "#E2E8F0",
    display: "grid",
    placeItems: "center",
  },

  eventoDescricao: {
    margin: "5px 0",
    color: "#475569",
    fontSize: 13,
  },

  empty: {
    color: "#64748B",
  },

  tableBox: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: 950,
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
    fontWeight: 800,
    textDecoration: "none",
  },
};