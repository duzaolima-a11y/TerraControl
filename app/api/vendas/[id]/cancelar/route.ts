import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));

  const vendaId = Number(id);

  if (!vendaId) {
    return NextResponse.json(
      { error: "Venda inválida." },
      { status: 400 }
    );
  }

  const venda = await prisma.vendas.findUnique({
    where: { id: vendaId },
  });

  if (!venda) {
    return NextResponse.json(
      { error: "Venda não encontrada." },
      { status: 404 }
    );
  }

  if (venda.status === "cancelada") {
    return NextResponse.json(
      { error: "Esta venda já está cancelada." },
      { status: 400 }
    );
  }

  await prisma.vendas.update({
    where: { id: vendaId },
    data: {
      status: "cancelada",
      motivo_cancelamento: body.motivo || "Cancelada pelo administrador",
      cancelada_em: new Date(),
      cancelada_por: body.cancelada_por || "Administrador",
    },
  });

  if (venda.lote_id) {
    await prisma.lotes.update({
      where: { id: venda.lote_id },
      data: { status: "disponivel" },
    });
  }

  return NextResponse.json({
    success: true,
    message: "Venda cancelada com sucesso.",
  });
}