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

  const parcelas = await prisma.parcelas.findMany({
    where: {
      venda_id: vendaId,
    },
    orderBy: {
      numero: "asc",
    },
  });

  return NextResponse.json(
    parcelas.map((p) => ({
      id: p.id,
      numero: p.numero,
      vencimento: p.vencimento,
      valor: p.valor ? Number(p.valor) : 0,
      juros: p.juros ? Number(p.juros) : 0,
      multa: p.multa ? Number(p.multa) : 0,
      desconto: p.desconto ? Number(p.desconto) : 0,
      valor_pago: p.valor_pago ? Number(p.valor_pago) : 0,
      data_pagamento: p.data_pagamento,
      status: p.status || "aberta",
      observacao: p.observacao || "",
    }))
  );
}