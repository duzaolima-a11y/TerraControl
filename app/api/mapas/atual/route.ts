import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const mapa = await prisma.mapas.findFirst({
    where: {
      empresa_id: 1,
      empreendimento_id: 1,
      ativo: true,
    },
    orderBy: {
      criado_em: "desc",
    },
  });

  if (!mapa) {
    return NextResponse.json(
      { error: "Nenhum mapa publicado." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    id: mapa.id,
    nome: mapa.nome,
    svg: mapa.svg,
  });
}