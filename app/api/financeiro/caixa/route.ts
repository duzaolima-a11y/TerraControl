import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const movimentos = await prisma.caixa.findMany({
    orderBy: {
      data_movimento: "desc",
    },
    take: 100,
    include: {
      vendas: true,
      recebimentos: true,
      categorias_financeiras: true,
    },
  });

  const entradas = movimentos
    .filter((m) => m.tipo === "entrada")
    .reduce((acc, m) => acc + Number(m.valor || 0), 0);

  const saidas = movimentos
    .filter((m) => m.tipo === "saida")
    .reduce((acc, m) => acc + Number(m.valor || 0), 0);

  return NextResponse.json({
    entradas,
    saidas,
    saldo: entradas - saidas,
    movimentos: movimentos.map((m) => ({
      id: m.id,
      tipo: m.tipo,
      descricao: m.descricao,
      valor: Number(m.valor || 0),
      data_movimento: m.data_movimento,
      origem: m.origem,
      categoria: m.categorias_financeiras?.nome || "---",
      venda_id: m.venda_id,
      recebimento_id: m.recebimento_id,
    })),
  });
}