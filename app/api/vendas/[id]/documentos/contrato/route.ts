import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { templateContratoCompraVenda } from "@/lib/documentos/templates/contrato_compra_venda";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const vendaId = Number(id);

    if (!Number.isInteger(vendaId) || vendaId <= 0) {
      return NextResponse.json(
        { error: "Venda inválida." },
        { status: 400 }
      );
    }

    const venda = await prisma.vendas.findUnique({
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

          orderBy: {
            numero: "asc",
          },
        },

        documentos: {
          where: {
            tipo: "contrato_compra_venda",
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
        { error: "Venda não encontrada." },
        { status: 404 }
      );
    }

    if (venda.status === "cancelada") {
      return NextResponse.json(
        {
          error:
            "Não é possível gerar contrato para uma venda cancelada.",
        },
        { status: 400 }
      );
    }

    if (!venda.clientes) {
      return NextResponse.json(
        { error: "A venda não possui cliente vinculado." },
        { status: 400 }
      );
    }

    if (!venda.lotes) {
      return NextResponse.json(
        { error: "A venda não possui lote vinculado." },
        { status: 400 }
      );
    }

    const saldoParcelas = venda.parcelas.reduce(
      (total, parcela) =>
        total + Number(parcela.saldo || 0),
      0
    );

    const valorTotal = Number(venda.valor_total || 0);
    const entrada = Number(venda.entrada || 0);

    const saldo =
      venda.parcelas.length > 0
        ? saldoParcelas
        : Math.max(valorTotal - entrada, 0);

    const financeiro = {
      valor_total: valorTotal,
      entrada,
      saldo,
    };

    const conteudo = templateContratoCompraVenda({
      venda,
      cliente: venda.clientes,
      lote: venda.lotes,
      financeiro,
      parcelas: venda.parcelas,
    });

    const ultimaVersao =
      venda.documentos[0]?.versao || 0;

    const novaVersao = ultimaVersao + 1;

    const resultado = await prisma.$transaction(async (tx) => {
      const documento = await tx.documentos.create({
        data: {
          venda_id: venda.id,
          cliente_id: venda.cliente_id,
          tipo: "contrato_compra_venda",
          titulo: `Contrato de Compra e Venda - Versão ${novaVersao}`,
          conteudo,
          status: "gerado",
          versao: novaVersao,
          referencia_tipo: "venda",
          referencia_id: venda.id,
        },
      });

      const evento = await tx.eventos_venda.create({
        data: {
          venda_id: venda.id,
          tipo: "contrato_gerado",
          titulo: `Contrato de compra e venda gerado`,
          descricao: `Contrato versão ${novaVersao} gerado para a venda #${venda.id}.`,
          referencia_tipo: "documento",
          referencia_id: documento.id,
          dados: {
            documento_id: documento.id,
            versao: novaVersao,
            tipo: "contrato_compra_venda",
          },
        },
      });

      return {
        documento,
        evento,
      };
    });

    return NextResponse.json({
      success: true,
      mensagem: "Contrato gerado com sucesso.",
      ...resultado,
    });
  } catch (error) {
    console.error("Erro ao gerar contrato:", error);

    return NextResponse.json(
      {
        error: "Não foi possível gerar o contrato.",
      },
      { status: 500 }
    );
  }
}