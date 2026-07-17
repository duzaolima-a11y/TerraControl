import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const clienteId = Number(id);

  if (!Number.isInteger(clienteId) || clienteId <= 0) {
    return NextResponse.json(
      { error: "Cliente inválido." },
      { status: 400 }
    );
  }

  const cliente = await prisma.clientes.findUnique({
    where: {
      id: clienteId,
    },
    include: {
      vendas: {
        include: {
          lotes: true,
          parcelas: true,
          recebimentos: true,
        },
        orderBy: {
          id: "desc",
        },
      },
    },
  });

  if (!cliente) {
    return NextResponse.json(
      { error: "Cliente não encontrado." },
      { status: 404 }
    );
  }

  type VendaDoCliente =
    (typeof cliente.vendas)[number];

  type ParcelaDaVenda =
    VendaDoCliente["parcelas"][number];

  const vendas = cliente.vendas.map(
    (venda: VendaDoCliente) => {
      const totalParcelas =
        venda.parcelas.reduce(
          (
            acumulado: number,
            parcela: ParcelaDaVenda
          ) =>
            acumulado +
            Number(parcela.valor ?? 0),
          0
        );

      const totalPago =
        venda.parcelas.reduce(
          (
            acumulado: number,
            parcela: ParcelaDaVenda
          ) =>
            acumulado +
            Number(parcela.valor_pago ?? 0),
          0
        );

      const saldo =
        venda.parcelas.reduce(
          (
            acumulado: number,
            parcela: ParcelaDaVenda
          ) =>
            acumulado +
            Number(parcela.saldo ?? 0),
          0
        );

      return {
        id: venda.id,
        lote_id: venda.lote_id,
        quadra: venda.lotes?.quadra ?? "",
        lote: venda.lotes?.lote ?? "",
        status: venda.status,
        data_venda: venda.data_venda,
        valor_total: Number(
          venda.valor_total ?? 0
        ),
        entrada: Number(venda.entrada ?? 0),
        qtd_parcelas: venda.qtd_parcelas,
        total_parcelado: totalParcelas,
        total_pago: totalPago,
        saldo,
        parcelas: venda.parcelas.length,
        recebimentos:
          venda.recebimentos.length,
      };
    }
  );

  return NextResponse.json({
    id: cliente.id,
    nome: cliente.nome,
    cpf: cliente.cpf,
    telefone: cliente.telefone,
    email: cliente.email,
    rg: cliente.rg,
    endereco: cliente.endereco,
    cidade: cliente.cidade,
    uf: cliente.uf,
    estado_civil: cliente.estado_civil,
    profissao: cliente.profissao,
    observacoes: cliente.observacoes,
    vendas,
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const clienteId = Number(id);

  if (!Number.isInteger(clienteId) || clienteId <= 0) {
    return NextResponse.json(
      { error: "Cliente inválido." },
      { status: 400 }
    );
  }

  const body = await req.json();

  try {
    const cliente = await prisma.clientes.update({
      where: {
        id: clienteId,
      },
      data: {
        nome: body.nome?.trim() || null,
        cpf: body.cpf?.trim() || null,
        telefone: body.telefone?.trim() || null,
        email: body.email?.trim() || null,
        rg: body.rg?.trim() || null,
        endereco: body.endereco?.trim() || null,
        cidade: body.cidade?.trim() || null,
        uf: body.uf?.trim() || null,
        estado_civil:
          body.estado_civil?.trim() || null,
        profissao:
          body.profissao?.trim() || null,
        observacoes:
          body.observacoes?.trim() || null,
      },
    });

    return NextResponse.json({
      success: true,
      cliente,
    });
  } catch (error) {
    console.error(
      "Erro ao atualizar cliente:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Não foi possível atualizar o cliente.",
      },
      { status: 500 }
    );
  }
}