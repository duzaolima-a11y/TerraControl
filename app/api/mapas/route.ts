import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!body.svg) {
    return NextResponse.json(
      { error: "SVG não informado." },
      { status: 400 }
    );
  }

  await prisma.mapas.updateMany({
    where: {
      empresa_id: body.empresa_id || 1,
      empreendimento_id: body.empreendimento_id || 1,
      ativo: true,
    },
    data: {
      ativo: false,
    },
  });

  const mapa = await prisma.mapas.create({
    data: {
      empresa_id: body.empresa_id || 1,
      empreendimento_id: body.empreendimento_id || 1,
      nome: body.nome || "Mapa publicado pelo Map Builder",
      svg: body.svg,
      ativo: true,
    },
  });

  return NextResponse.json({
    success: true,
    mapa,
  });
}