import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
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

  const documentos = await prisma.documentos.findMany({
    where: {
      venda_id: vendaId,
    },
    orderBy: {
      criado_em: "desc",
    },
  });

  return NextResponse.json(
    documentos.map((doc) => ({
      id: doc.id,
      venda_id: doc.venda_id,
      cliente_id: doc.cliente_id,
      tipo: doc.tipo,
      titulo: doc.titulo,
      conteudo: doc.conteudo,
      status: doc.status,
      versao: doc.versao,
      criado_em: doc.criado_em,
    }))
  );
}