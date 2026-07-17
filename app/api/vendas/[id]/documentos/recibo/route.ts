import {
  NextRequest,
  NextResponse,
} from "next/server";

import { prisma } from "@/lib/prisma";

import {
  templateReciboCompraVenda,
} from "@/lib/documentos/templates/recibo_compra_venda";

export async function POST(
  _req: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await context.params;
    const vendaId = Number(id);

    if (
      !Number.isInteger(vendaId) ||
      vendaId <= 0
    ) {
      return NextResponse.json(
        {
          error: "Venda inválida.",
        },
        {
          status: 400,
        }
      );
    }

    const venda =
      await prisma.vendas.findUnique({
        where: {
          id: vendaId,
        },
        include: {
          clientes: true,
          lotes: true,

          parcelas: {
            where: {
              status: {
                not: "renegociada",
              },
            },
          },

          recebimentos: true,

          documentos: {
            where: {
              tipo: {
                in: [
                  "recibo_provisorio",
                  "recibo_definitivo",
                ],
              },
            },
            orderBy: {
              versao: "desc",
            },
            take: 1,
          },
        },
      });

    if (!venda) {
      return NextResponse.json(
        {
          error: "Venda não encontrada.",
        },
        {
          status: 404,
        }
      );
    }

    if (venda.status === "cancelada") {
      return NextResponse.json(
        {
          error:
            "Não é possível gerar recibo para uma venda cancelada.",
        },
        {
          status: 400,
        }
      );
    }

    if (!venda.clientes) {
      return NextResponse.json(
        {
          error:
            "A venda não possui cliente vinculado.",
        },
        {
          status: 400,
        }
      );
    }

    if (!venda.lotes) {
      return NextResponse.json(
        {
          error:
            "A venda não possui lote vinculado.",
        },
        {
          status: 400,
        }
      );
    }

    const valorTotal = Number(
      venda.valor_total || 0
    );

    const totalRecebido =
      venda.recebimentos.reduce(
        (total, recebimento) =>
          total +
          Number(recebimento.valor || 0),
        0
      );

    const saldo = Math.max(
      Number(
        (
          valorTotal - totalRecebido
        ).toFixed(2)
      ),
      0
    );

    const financeiro = {
      valor_total: valorTotal,
      entrada_negociada: Number(
        venda.entrada || 0
      ),
      recebido: totalRecebido,
      saldo,
      quitada: saldo <= 0,
    };

    const conteudo =
      templateReciboCompraVenda({
        venda,
        cliente: venda.clientes,
        lote: venda.lotes,
        financeiro,
      });

    const ultimaVersao =
      venda.documentos[0]?.versao || 0;

    const novaVersao =
      ultimaVersao + 1;

    const tipoDocumento =
      financeiro.quitada
        ? "recibo_definitivo"
        : "recibo_provisorio";

    const tituloDocumento =
      financeiro.quitada
        ? "Recibo Definitivo de Compra e Venda"
        : "Recibo Provisório de Compra e Venda";

    const resultado =
      await prisma.$transaction(
        async (tx) => {
          const documento =
            await tx.documentos.create({
              data: {
                venda_id: venda.id,
                cliente_id:
                  venda.cliente_id,
                tipo: tipoDocumento,
                titulo: `${tituloDocumento} - Versão ${novaVersao}`,
                conteudo,
                status: "gerado",
                versao: novaVersao,
                referencia_tipo: "venda",
                referencia_id: venda.id,
              },
            });

          const evento =
            await tx.eventos_venda.create({
              data: {
                venda_id: venda.id,
                tipo: "recibo_gerado",
                titulo:
                  tituloDocumento,
                descricao:
                  `${tituloDocumento} gerado para a venda #${venda.id}.`,
                referencia_tipo:
                  "documento",
                referencia_id:
                  documento.id,
                dados: {
                  documento_id:
                    documento.id,
                  tipo:
                    tipoDocumento,
                  versao:
                    novaVersao,
                  valor_total:
                    valorTotal,
                  total_recebido:
                    totalRecebido,
                  saldo,
                },
              },
            });

          return {
            documento,
            evento,
          };
        }
      );

    return NextResponse.json({
      success: true,
      mensagem:
        `${tituloDocumento} gerado com sucesso.`,
      financeiro,
      ...resultado,
    });
  } catch (error) {
    console.error(
      "Erro ao gerar recibo:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Não foi possível gerar o recibo.",
      },
      {
        status: 500,
      }
    );
  }
}