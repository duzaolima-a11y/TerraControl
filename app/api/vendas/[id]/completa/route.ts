import { NextRequest, NextResponse } from "next/server";
import { buscarVendaCompleta } from "@/lib/vendas/buscarVendaCompleta";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const venda = await buscarVendaCompleta(id);

  if (!venda) {
    return NextResponse.json(
      { error: "Venda não encontrada." },
      { status: 404 }
    );
  }

  return NextResponse.json(venda);
}