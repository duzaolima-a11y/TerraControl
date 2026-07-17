import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function adicionarMes(data: Date, meses: number) {
  const novaData = new Date(data);

  const diaOriginal = novaData.getDate();

  novaData.setDate(1);
  novaData.setMonth(novaData.getMonth() + meses);

  const ultimoDiaDoMes = new Date(
    novaData.getFullYear(),
    novaData.getMonth() + 1,
    0
  ).getDate();

  novaData.setDate(Math.min(diaOriginal, ultimoDiaDoMes));

  return novaData;
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const vendaId = Number(id);
    const body = await req.json();

    if (!Number.isInteger(vendaId) || vendaId <= 0) {
      return NextResponse.json(
        { error: "Venda inválida." },
        { status: 400 }
      );
    }

    const valorTotal = Number(body.valor_total || 0);
    const entrada = Number(body.entrada || 0);
    const qtdParcelas = Number(body.qtd_parcelas || 0);

    if (
      valorTotal <= 0 ||
      entrada < 0 ||
      !Number.isInteger(qtdParcelas) ||
      qtdParcelas <= 0 ||
      !body.primeiro_vencimento
    ) {
      return NextResponse.json(
        {
          error:
            "Informe valor total, entrada válida, quantidade de parcelas e primeiro vencimento.",
        },
        { status: 400 }
      );
    }

    if (entrada > valorTotal) {
      return NextResponse.json(
        { error: "A entrada não pode ser maior que o valor total." },
        { status: 400 }
      );
    }

    const primeiroVencimento = new Date(
      `${body.primeiro_vencimento}T12:00:00`
    );

    if (Number.isNaN(primeiroVencimento.getTime())) {
      return NextResponse.json(
        { error: "Primeiro vencimento inválido." },
        { status: 400 }
      );
    }

    const venda = await prisma.vendas.findUnique({
      where: {
        id: vendaId,
      },
      select: {
        id: true,
        status: true,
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
        { error: "Não é possível gerar parcelas para uma venda cancelada." },
        { status: 400 }
      );
    }

    const quantidadeRecebimentos = await prisma.recebimentos.count({
      where: {
        venda_id: vendaId,
      },
    });

    if (quantidadeRecebimentos > 0) {
      return NextResponse.json(
        {
          error:
            "Esta venda já possui pagamentos registrados. As parcelas não podem ser recriadas, pois isso apagaria o histórico financeiro.",
        },
        { status: 409 }
      );
    }

    const valorFinanciado = Number(
      (valorTotal - entrada).toFixed(2)
    );

    const valorFinanciadoCentavos = Math.round(
      valorFinanciado * 100
    );

    const valorBaseCentavos = Math.floor(
      valorFinanciadoCentavos / qtdParcelas
    );

    const diferencaCentavos =
      valorFinanciadoCentavos -
      valorBaseCentavos * qtdParcelas;

    const parcelas = Array.from(
      { length: qtdParcelas },
      (_, index) => {
        const valorCentavos =
          valorBaseCentavos +
          (index === qtdParcelas - 1 ? diferencaCentavos : 0);

        const valor = valorCentavos / 100;

        return {
          venda_id: vendaId,
          numero: index + 1,
          vencimento: adicionarMes(primeiroVencimento, index),
          valor,
          valor_pago: 0,
          saldo: valor,
          juros: 0,
          multa: 0,
          desconto: 0,
          status: "aberta",
        };
      }
    );

    await prisma.$transaction(async (tx) => {
      await tx.parcelas.deleteMany({
        where: {
          venda_id: vendaId,
        },
      });

      await tx.parcelas.createMany({
        data: parcelas,
      });

      await tx.vendas.update({
        where: {
          id: vendaId,
        },
        data: {
          valor_total: valorTotal,
          entrada,
          qtd_parcelas: qtdParcelas,
        },
      });
    });

    return NextResponse.json({
      success: true,
      quantidade: parcelas.length,
      valor_financiado: valorFinanciado,
      valor_parcela: parcelas[0]?.valor || 0,
      ultima_parcela: parcelas[parcelas.length - 1]?.valor || 0,
    });
  } catch (error) {
    console.error("Erro ao gerar parcelas:", error);

    return NextResponse.json(
      { error: "Erro interno ao gerar parcelas." },
      { status: 500 }
    );
  }
}