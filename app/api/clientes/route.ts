import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type ClienteListado = {
  id: number;
  nome: string | null;
  cpf: string | null;
  telefone: string | null;
  email: string | null;
  cidade: string | null;
  uf: string | null;
  vendas: Array<{
    id: number;
  }>;
};

type DadosCliente = {
  nome?: unknown;
  cpf?: unknown;
  telefone?: unknown;
  email?: unknown;
  rg?: unknown;
  endereco?: unknown;
  cidade?: unknown;
  uf?: unknown;
  estado_civil?: unknown;
  profissao?: unknown;
  observacoes?: unknown;
};

function textoOpcional(valor: unknown): string | null {
  if (typeof valor !== "string") {
    return null;
  }

  const texto = valor.trim();

  return texto || null;
}

export async function GET() {
  try {
    const clientes =
      await prisma.clientes.findMany({
        orderBy: {
          nome: "asc",
        },
        include: {
          vendas: {
            select: {
              id: true,
            },
          },
        },
      });

    const resultado = clientes.map(
      (cliente: ClienteListado) => ({
        id: cliente.id,
        nome: cliente.nome ?? "",
        cpf: cliente.cpf ?? "",
        telefone: cliente.telefone ?? "",
        email: cliente.email ?? "",
        cidade: cliente.cidade ?? "",
        uf: cliente.uf ?? "",
        vendas: cliente.vendas.length,
      })
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error(
      "Erro ao listar clientes:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Não foi possível carregar os clientes.",
      },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest
) {
  try {
    const body =
      (await req.json()) as DadosCliente;

    const nome = textoOpcional(body.nome);

    if (!nome) {
      return NextResponse.json(
        {
          error:
            "Informe o nome do cliente.",
        },
        { status: 400 }
      );
    }

    const cliente =
      await prisma.clientes.create({
        data: {
          nome,
          cpf: textoOpcional(body.cpf),
          telefone: textoOpcional(
            body.telefone
          ),
          email: textoOpcional(body.email),
          rg: textoOpcional(body.rg),
          endereco: textoOpcional(
            body.endereco
          ),
          cidade: textoOpcional(body.cidade),
          uf: textoOpcional(body.uf),
          estado_civil: textoOpcional(
            body.estado_civil
          ),
          profissao: textoOpcional(
            body.profissao
          ),
          observacoes: textoOpcional(
            body.observacoes
          ),
        },
      });

    return NextResponse.json(
      {
        success: true,
        cliente,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Erro ao cadastrar cliente:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Não foi possível cadastrar o cliente.",
      },
      { status: 500 }
    );
  }
}