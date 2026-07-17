import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { templateReciboCompraVenda } from "@/lib/documentos/templates/recibo_compra_venda";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const vendaId = Number(id);

  if (!vendaId) {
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
      parcelas: true,
    },
  });

  if (!venda) {
    return NextResponse.json(
      { error: "Venda não encontrada." },
      { status: 404 }
    );
  }

  const totalPago = venda.parcelas.reduce(
    (acc, p) => acc + Number(p.valor_pago || 0),
    0
  );

  const saldoParcelas = venda.parcelas.reduce(
    (acc, p) => acc + Number(p.saldo || 0),
    0
  );

  const entrada = Number(venda.entrada || 0);

  const financeiro = {
    recebido: entrada + totalPago,
    saldo: saldoParcelas,
  };

  const html = templateReciboCompraVenda({
    venda,
    cliente: venda.clientes,
    lote: venda.lotes,
    financeiro,
  });

  const documento = await prisma.documentos.create({
    data: {
      venda_id: venda.id,
      cliente_id: venda.cliente_id,
      tipo:
        financeiro.saldo <= 0
          ? "recibo_definitivo"
          : "recibo_provisorio",

      titulo:
        financeiro.saldo <= 0
          ? "Recibo Definitivo"
          : "Recibo Provisório",

      conteudo: html,

      status: "gerado",

      versao: 1,
    },
  });

  return NextResponse.json({
    success: true,
    documento,
  });
}