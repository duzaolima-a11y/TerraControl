import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { error: "Lote inválido." },
        { status: 400 }
      );
    }

    const lote = await prisma.lotes.findUnique({
      where: {
        id,
      },

      include: {
        vendas: {
          where: {
            status: {
              not: "cancelada",
            },
          },

          orderBy: {
            id: "desc",
          },

          take: 1,

          include: {
            clientes: true,

            parcelas: {
              orderBy: [
                {
                  versao_plano: "desc",
                },
                {
                  numero: "asc",
                },
              ],
            },

            recebimentos: {
              orderBy: {
                data_recebimento: "desc",
              },

              take: 10,
            },

            documentos: {
              orderBy: [
                {
                  criado_em: "desc",
                },
                {
                  versao: "desc",
                },
              ],

              take: 12,
            },

            eventos_venda: {
              orderBy: {
                criado_em: "desc",
              },

              take: 20,
            },
          },
        },
      },
    });

    if (!lote) {
      return NextResponse.json(
        { error: "Lote não encontrado." },
        { status: 404 }
      );
    }

    const loteFormatado = {
      id: lote.id,
      quadra: lote.quadra,
      lote: lote.lote,
      status: lote.status,
      area: numeroOuNulo(lote.area),
      valor: numeroOuNulo(lote.valor),
      frente: numeroOuNulo(lote.frente),
      fundo: numeroOuNulo(lote.fundo),
      lado_esquerdo: numeroOuNulo(lote.lado_esquerdo),
      lado_direito: numeroOuNulo(lote.lado_direito),
      empresa_id: lote.empresa_id,
      empreendimento_id: lote.empreendimento_id,
    };

    const venda = lote.vendas[0] || null;

    if (!venda) {
      return NextResponse.json({
        lote: loteFormatado,
        venda: null,
        cliente: null,
        financeiro: null,
        proxima_parcela: null,
        parcelas: [],
        recebimentos: [],
        documentos: [],
        eventos: [],
      });
    }

    const parcelas = venda.parcelas || [];

    const parcelasAtivas = parcelas.filter(
      (parcela) => parcela.status !== "renegociada"
    );

    const recebidoParcelas = parcelas.reduce(
      (total, parcela) =>
        total + numero(parcela.valor_pago),
      0
    );

    const saldoParcelas = parcelasAtivas.reduce(
      (total, parcela) =>
        total + numero(parcela.saldo),
      0
    );

    const entrada = numero(venda.entrada);
    const valorTotal = numero(venda.valor_total);
    const totalRecebido = entrada + recebidoParcelas;

    const saldo =
      parcelasAtivas.length > 0
        ? saldoParcelas
        : Math.max(valorTotal - totalRecebido, 0);

    const percentual =
      valorTotal > 0
        ? Math.min(
            (totalRecebido / valorTotal) * 100,
            100
          )
        : 0;

    const hoje = inicioDoDia(new Date());

    const parcelasPendentes = parcelasAtivas.filter(
      (parcela) =>
        parcela.status !== "quitada" &&
        numero(parcela.saldo) > 0
    );

    const parcelasVencidas = parcelasPendentes.filter(
      (parcela) =>
        inicioDoDia(parcela.vencimento).getTime() <
        hoje.getTime()
    );

    const parcelasQuitadas = parcelasAtivas.filter(
      (parcela) => parcela.status === "quitada"
    ).length;

    const proximaParcela =
      parcelasVencidas[0] ||
      parcelasPendentes
        .slice()
        .sort(
          (a, b) =>
            new Date(a.vencimento).getTime() -
            new Date(b.vencimento).getTime()
        )[0] ||
      null;

    return NextResponse.json({
      lote: loteFormatado,

      venda: {
        id: venda.id,
        lote_id: venda.lote_id,
        cliente_id: venda.cliente_id,
        status: venda.status,
        valor_total: valorTotal,
        entrada,
        qtd_parcelas: venda.qtd_parcelas,
        data_venda: venda.data_venda,
      },

      cliente: venda.clientes
        ? {
            id: venda.clientes.id,
            nome: venda.clientes.nome,
            cpf: venda.clientes.cpf,
            rg: venda.clientes.rg,
            telefone: venda.clientes.telefone,
            email: venda.clientes.email,
            endereco: venda.clientes.endereco,
            cidade: venda.clientes.cidade,
            uf: venda.clientes.uf,
            estado_civil:
              venda.clientes.estado_civil,
            profissao: venda.clientes.profissao,
            observacoes:
              venda.clientes.observacoes,
          }
        : null,

      financeiro: {
        valor_total: valorTotal,
        entrada,
        total_recebido: totalRecebido,
        saldo,
        percentual,
        parcelas_quitadas: parcelasQuitadas,
        parcelas_vencidas:
          parcelasVencidas.length,
        parcelas_restantes:
          parcelasPendentes.length,
        total_parcelas: parcelasAtivas.length,
      },

      proxima_parcela: proximaParcela
        ? {
            id: proximaParcela.id,
            numero: proximaParcela.numero,
            vencimento:
              proximaParcela.vencimento,
            valor: numero(proximaParcela.valor),
            valor_pago: numero(
              proximaParcela.valor_pago
            ),
            saldo: numero(proximaParcela.saldo),
            status:
              parcelasVencidas.some(
                (item) => item.id === proximaParcela.id
              )
                ? "vencida"
                : proximaParcela.status,
            versao_plano:
              proximaParcela.versao_plano,
            origem: proximaParcela.origem,
          }
        : null,

      parcelas: parcelas.map((parcela) => ({
        id: parcela.id,
        numero: parcela.numero,
        vencimento: parcela.vencimento,
        valor: numero(parcela.valor),
        valor_pago: numero(parcela.valor_pago),
        saldo: numero(parcela.saldo),
        juros: numero(parcela.juros),
        multa: numero(parcela.multa),
        desconto: numero(parcela.desconto),
        status: parcela.status,
        data_pagamento:
          parcela.data_pagamento,
        versao_plano:
          parcela.versao_plano,
        origem: parcela.origem,
      })),

      recebimentos: venda.recebimentos.map(
        (recebimento) => ({
          id: recebimento.id,
          parcela_id: recebimento.parcela_id,
          valor: numero(recebimento.valor),
          data_recebimento:
            recebimento.data_recebimento,
          forma_pagamento:
            recebimento.forma_pagamento,
          observacao: recebimento.observacao,
          tipo_recebimento:
            recebimento.tipo_recebimento,
        })
      ),

      documentos: venda.documentos.map(
        (documento) => ({
          id: documento.id,
          titulo: documento.titulo,
          tipo: documento.tipo,
          status: documento.status,
          versao: documento.versao,
          criado_em: documento.criado_em,
          atualizado_em:
            documento.atualizado_em,
          enviado_em: documento.enviado_em,
          assinado_em: documento.assinado_em,
          arquivado_em:
            documento.arquivado_em,
          cancelado_em:
            documento.cancelado_em,
          referencia_tipo:
            documento.referencia_tipo,
          referencia_id:
            documento.referencia_id,
        })
      ),

      eventos: venda.eventos_venda.map(
        (evento) => ({
          id: evento.id,
          tipo: evento.tipo,
          titulo: evento.titulo,
          descricao: evento.descricao,
          referencia_tipo:
            evento.referencia_tipo,
          referencia_id:
            evento.referencia_id,
          dados: evento.dados,
          criado_em: evento.criado_em,
        })
      ),
    });
  } catch (error) {
    console.error(
      "Erro ao carregar detalhes do lote:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Não foi possível carregar os detalhes do lote.",
      },
      { status: 500 }
    );
  }
}

function numero(valor: unknown) {
  return Number(valor || 0);
}

function numeroOuNulo(valor: unknown) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ""
  ) {
    return null;
  }

  return Number(valor);
}

function inicioDoDia(valor: Date | string) {
  const data = new Date(valor);
  data.setHours(0, 0, 0, 0);
  return data;
}