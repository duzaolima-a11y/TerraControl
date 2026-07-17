import { prisma } from "@/lib/prisma";

export async function buscarDashboardExecutivo() {
  const agora = new Date();

  const inicioHoje = new Date(agora);
  inicioHoje.setHours(0, 0, 0, 0);

  const fimHoje = new Date(inicioHoje);
  fimHoje.setDate(fimHoje.getDate() + 1);

  const inicioMes = new Date(
    agora.getFullYear(),
    agora.getMonth(),
    1
  );

  const inicioHistorico = new Date(
    agora.getFullYear(),
    agora.getMonth() - 5,
    1
  );

  const [
    lotes,
    vendasMes,
    recebimentosHoje,
    recebimentosMes,
    recebimentosHistorico,
    parcelasPendentes,
    reservasPendentes,
    ultimasVendas,
    ultimosRecebimentos,
    proximosVencimentos,
    ultimosDocumentos,
  ] = await Promise.all([
    prisma.lotes.findMany({
      select: {
        id: true,
        status: true,
      },
    }),

    prisma.vendas.findMany({
      where: {
        status: {
          not: "cancelada",
        },
        data_venda: {
          gte: inicioMes,
        },
      },
      select: {
        id: true,
        valor_total: true,
      },
    }),

    prisma.recebimentos.findMany({
      where: {
        data_recebimento: {
          gte: inicioHoje,
          lt: fimHoje,
        },
        vendas: {
          status: {
            not: "cancelada",
          },
        },
      },
      select: {
        valor: true,
      },
    }),

    prisma.recebimentos.findMany({
      where: {
        data_recebimento: {
          gte: inicioMes,
        },
        vendas: {
          status: {
            not: "cancelada",
          },
        },
      },
      select: {
        valor: true,
      },
    }),

    prisma.recebimentos.findMany({
      where: {
        data_recebimento: {
          gte: inicioHistorico,
        },
        vendas: {
          status: {
            not: "cancelada",
          },
        },
      },
      select: {
        valor: true,
        data_recebimento: true,
      },
    }),

    prisma.parcelas.findMany({
      where: {
        status: {
          notIn: ["quitada", "renegociada"],
        },
        saldo: {
          gt: 0,
        },
        vendas: {
          status: {
            not: "cancelada",
          },
        },
      },
      select: {
        vencimento: true,
        saldo: true,
      },
    }),

    prisma.reservas.findMany({
      where: {
        status: "pendente",
      },
      orderBy: {
        data_reserva: "asc",
      },
      take: 8,
      select: {
        id: true,
        lote_id: true,
        nome: true,
        telefone: true,
        data_reserva: true,
        status: true,
      },
    }),

    prisma.vendas.findMany({
      where: {
        status: {
          not: "cancelada",
        },
      },
      orderBy: {
        data_venda: "desc",
      },
      take: 6,
      include: {
        clientes: {
          select: {
            id: true,
            nome: true,
          },
        },
        lotes: {
          select: {
            quadra: true,
            lote: true,
          },
        },
      },
    }),

    prisma.recebimentos.findMany({
      where: {
        vendas: {
          status: {
            not: "cancelada",
          },
        },
      },
      orderBy: {
        data_recebimento: "desc",
      },
      take: 6,
      include: {
        vendas: {
          include: {
            clientes: {
              select: {
                id: true,
                nome: true,
              },
            },
          },
        },
      },
    }),

    prisma.parcelas.findMany({
      where: {
        status: {
          notIn: ["quitada", "renegociada"],
        },
        saldo: {
          gt: 0,
        },
        vencimento: {
          gte: inicioHoje,
        },
        vendas: {
          status: {
            not: "cancelada",
          },
        },
      },
      orderBy: {
        vencimento: "asc",
      },
      take: 8,
      include: {
        vendas: {
          include: {
            clientes: {
              select: {
                id: true,
                nome: true,
                telefone: true,
              },
            },
          },
        },
      },
    }),

    prisma.documentos.findMany({
      orderBy: {
        criado_em: "desc",
      },
      take: 6,
      include: {
        vendas: {
          include: {
            clientes: {
              select: {
                id: true,
                nome: true,
              },
            },
          },
        },
      },
    }),
  ]);

  const hojeComparacao = inicioDoDia(new Date());

  const parcelasVencidas = parcelasPendentes.filter(
    (parcela) =>
      inicioDoDia(parcela.vencimento).getTime() <
      hojeComparacao.getTime()
  );

  const valorVencido = somar(
    parcelasVencidas,
    (parcela) => parcela.saldo
  );

  const resumoLotes = {
    total: lotes.length,

    disponiveis: lotes.filter(
      (lote) => lote.status === "disponivel"
    ).length,

    vendidos: lotes.filter(
      (lote) => lote.status === "vendido"
    ).length,

    reservados: lotes.filter(
      (lote) => lote.status === "reservado"
    ).length,

    bloqueados: lotes.filter(
      (lote) => lote.status === "bloqueado"
    ).length,
  };

  const recebidoHoje = somar(
    recebimentosHoje,
    (item) => item.valor
  );

  const recebidoMes = somar(
    recebimentosMes,
    (item) => item.valor
  );

  const valorVendasMes = somar(
    vendasMes,
    (item) => item.valor_total
  );

  return {
    indicadores: {
      recebidoHoje,
      recebidoMes,
      vendasMes: vendasMes.length,
      valorVendasMes,

      lotesTotal: resumoLotes.total,
      lotesDisponiveis: resumoLotes.disponiveis,
      lotesVendidos: resumoLotes.vendidos,
      lotesReservados: resumoLotes.reservados,
      lotesBloqueados: resumoLotes.bloqueados,

      parcelasVencidas: parcelasVencidas.length,
      valorVencido,

      reservasPendentes: reservasPendentes.length,
    },

    movimentoMensal: criarMovimentoMensal(
      recebimentosHistorico,
      agora
    ),

    ultimasVendas: ultimasVendas.map((venda) => ({
      id: venda.id,
      lote_id: venda.lote_id,
      cliente_id: venda.cliente_id,
      cliente: venda.clientes?.nome || "Cliente não informado",
      quadra: venda.lotes?.quadra || null,
      lote: venda.lotes?.lote || null,
      valor_total: numero(venda.valor_total),
      data_venda: venda.data_venda
        ? venda.data_venda.toISOString()
        : null,
      status: venda.status,
    })),

    ultimosRecebimentos: ultimosRecebimentos.map(
      (recebimento) => ({
        id: recebimento.id,
        venda_id: recebimento.venda_id,
        cliente_id:
          recebimento.vendas?.clientes?.id || null,
        cliente:
          recebimento.vendas?.clientes?.nome ||
          "Cliente não informado",
        valor: numero(recebimento.valor),
        forma_pagamento:
          recebimento.forma_pagamento || null,
        data_recebimento: recebimento.data_recebimento
          ? recebimento.data_recebimento.toISOString()
          : null,
      })
    ),

    proximosVencimentos: proximosVencimentos.map(
      (parcela) => ({
        id: parcela.id,
        numero: parcela.numero,
        venda_id: parcela.venda_id,
        lote_id: parcela.vendas?.lote_id || null,
        cliente_id:
          parcela.vendas?.clientes?.id || null,
        cliente:
          parcela.vendas?.clientes?.nome ||
          "Cliente não informado",
        telefone:
          parcela.vendas?.clientes?.telefone || null,
        saldo: numero(parcela.saldo),
        vencimento: parcela.vencimento
          ? parcela.vencimento.toISOString()
          : null,
        status: parcela.status,
      })
    ),

    reservasPendentes: reservasPendentes.map(
      (reserva) => ({
        id: reserva.id,
        lote_id: reserva.lote_id,
        nome: reserva.nome || "Cliente não informado",
        telefone: reserva.telefone || null,
        data_reserva: reserva.data_reserva
          ? reserva.data_reserva.toISOString()
          : null,
        status: reserva.status,
      })
    ),

    ultimosDocumentos: ultimosDocumentos.map(
      (documento) => ({
        id: documento.id,
        venda_id: documento.venda_id,
        cliente_id:
          documento.vendas?.clientes?.id || null,
        cliente:
          documento.vendas?.clientes?.nome ||
          "Cliente não informado",
        titulo: documento.titulo || "Documento",
        tipo: documento.tipo,
        versao: documento.versao || 1,
        criado_em: documento.criado_em
          ? documento.criado_em.toISOString()
          : null,
      })
    ),
  };
}

function criarMovimentoMensal(recebimentos, referencia) {
  const meses = [];

  for (let indice = 5; indice >= 0; indice -= 1) {
    const data = new Date(
      referencia.getFullYear(),
      referencia.getMonth() - indice,
      1
    );

    meses.push({
      chave: `${data.getFullYear()}-${String(
        data.getMonth() + 1
      ).padStart(2, "0")}`,

      nome: data.toLocaleDateString("pt-BR", {
        month: "short",
        year: "2-digit",
      }),

      valor: 0,
    });
  }

  const mapa = new Map(
    meses.map((mes) => [mes.chave, mes])
  );

  recebimentos.forEach((recebimento) => {
    if (!recebimento.data_recebimento) return;

    const data = new Date(
      recebimento.data_recebimento
    );

    const chave = `${data.getFullYear()}-${String(
      data.getMonth() + 1
    ).padStart(2, "0")}`;

    const mes = mapa.get(chave);

    if (mes) {
      mes.valor += numero(recebimento.valor);
    }
  });

  return meses;
}

function somar(lista, obterValor) {
  return lista.reduce(
    (total, item) =>
      total + numero(obterValor(item)),
    0
  );
}

function numero(valor) {
  return Number(valor || 0);
}

function inicioDoDia(valor) {
  const data = new Date(valor);
  data.setHours(0, 0, 0, 0);
  return data;
}