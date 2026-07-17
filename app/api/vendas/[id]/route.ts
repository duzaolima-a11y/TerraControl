import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const venda = await prisma.vendas.findUnique({
    where: {
      id: Number(id),
    },
    include: {
      clientes: true,
      lotes: true,
    },
  });

  if (!venda) {
    return NextResponse.json(
      { error: "Venda não encontrada." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    id: venda.id,
    status: venda.status || "ativa",

    lote_id: venda.lote_id,
    quadra: venda.lotes?.quadra || "",
    lote: venda.lotes?.lote || "",

    cliente_id: venda.cliente_id,
    cliente: venda.clientes?.nome || "",
    cpf: venda.clientes?.cpf || "",
    telefone: venda.clientes?.telefone || "",

    valor_total: venda.valor_total ? Number(venda.valor_total) : null,
    entrada: venda.entrada ? Number(venda.entrada) : null,
    qtd_parcelas: venda.qtd_parcelas || null,
    data_venda: venda.data_venda,

    motivo_cancelamento: venda.motivo_cancelamento,
    cancelada_em: venda.cancelada_em,
    cancelada_por: venda.cancelada_por,
  });
}