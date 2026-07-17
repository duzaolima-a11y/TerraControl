import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const vendaId = Number(id);
  const body = await req.json();

  if (!vendaId) {
    return NextResponse.json(
      { error: "Venda inválida." },
      { status: 400 }
    );
  }

  await prisma.vendas.update({
    where: { id: vendaId },
    data: {
      valor_total: body.valor_total ? Number(body.valor_total) : null,
      entrada: body.entrada ? Number(body.entrada) : null,
      qtd_parcelas: body.qtd_parcelas ? Number(body.qtd_parcelas) : null,
    },
  });

  if (body.cliente_id) {
    await prisma.clientes.update({
      where: { id: Number(body.cliente_id) },
      data: {
        nome: body.cliente || null,
        cpf: body.cpf || null,
        telefone: body.telefone || null,
      },
    });
  }

  return NextResponse.json({ success: true });
}