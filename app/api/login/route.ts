import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { email, senha } = await req.json();

  const usuario = await prisma.usuarios.findFirst({
    where: {
      email,
      senha,
      ativo: true,
    },
  });

  if (!usuario) {
    return NextResponse.json(
      { error: "Usuário ou senha inválidos." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({
    success: true,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      nivel: usuario.nivel,
    },
  });

  response.cookies.set("admin_logado", "true", {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  return response;
}