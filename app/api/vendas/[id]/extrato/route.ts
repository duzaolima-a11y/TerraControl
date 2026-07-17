import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const vendaId = Number(id);

  if (!vendaId) {
    return NextResponse.json({ error: "Venda inválida." }, { status: 400 });
  }

  const recebimentos = await prisma.recebimentos.findMany({
    where: {
      venda_id: vendaId,
    },
    include: {
      parcelas: true,
    },
    orderBy: {
      data_recebimento: "desc",
    },
  });

  return NextResponse.json(
    recebimentos.map((r) => ({
      id: r.id,
      data: r.data_recebimento,
      valor: Number(r.valor || 0),
      forma_pagamento: r.forma_pagamento || "---",
      observacao: r.observacao || "",
      parcela_id: r.parcela_id,
      parcela_numero: r.parcelas?.numero || null,
      parcela_valor: r.parcelas?.valor ? Number(r.parcelas.valor) : 0,
      parcela_saldo: r.parcelas?.saldo ? Number(r.parcelas.saldo) : 0,
      parcela_status: r.parcelas?.status || "",
    }))
  );
}