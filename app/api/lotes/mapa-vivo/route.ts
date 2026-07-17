import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const lotes = await prisma.lotes.findMany({
      orderBy: {
        id: "asc",
      },

      include: {
        vendas: {
          where: {
            status: {
              not: "cancelada",
            },
          },

          orderBy: {
            id: "desc",
          },

          take: 1,

          include: {
            clientes: {
              select: {
                id: true,
                nome: true,
                telefone: true,
              },
            },

            parcelas: {
              orderBy: {
                vencimento: "asc",
              },

              select: {
                id: true,
                numero: true,
                vencimento: true,
                valor: true,
                valor_pago: true,
                saldo: true,
                status: true,
              },
            },

            documentos: {
              where: {
                tipo: "contrato_compra_venda",
              },

              select: {
                id: true,
              },

              take: 1,
            },
          },
        },
      },
    });

    const hoje = inicioDoDia(new Date());

    const resultado = lotes.reduce<Record<string, unknown>>(
      (acumulador, lote) => {
        const venda = lote.vendas[0] || null;

        if (!venda) {
          acumulador[lote.id] = situacaoSemVenda(lote);
          return acumulador;
        }

        const parcelasAtivas = venda.parcelas.filter(
          (parcela) =>
            parcela.status !== "quitada" &&
            parcela.status !== "renegociada" &&
            numero(parcela.saldo) > 0
        );

        const parcelasVencidas = parcelasAtivas.filter(
          (parcela) =>
            inicioDoDia(parcela.vencimento).getTime() < hoje.getTime()
        );

        const proximaParcela =
          parcelasAtivas
            .slice()
            .sort(
              (a, b) =>
                new Date(a.vencimento).getTime() -
                new Date(b.vencimento).getTime()
            )[0] || null;

        const totalRecebidoParcelas = venda.parcelas.reduce(
          (total, parcela) => total + numero(parcela.valor_pago),
          0
        );

        const entrada = numero(venda.entrada);
        const totalRecebido = entrada + totalRecebidoParcelas;

        const valorTotal = numero(venda.valor_total);

        const saldo = venda.parcelas.reduce(
          (total, parcela) => total + numero(parcela.saldo),
          0
        );

        const percentual =
          valorTotal > 0
            ? Math.min((totalRecebido / valorTotal) * 100, 100)
            : 0;

        const possuiContrato = venda.documentos.length > 0;

        const situacao = classificarVenda({
          saldo,
          parcelasVencidas: parcelasVencidas.length,
          proximaParcela,
          possuiContrato,
          hoje,
        });

        acumulador[lote.id] = {
          lote_id: lote.id,
          status_lote: lote.status,

          situacao: situacao.codigo,
          situacao_texto: situacao.texto,
          cor: situacao.cor,

          venda_id: venda.id,

          cliente: venda.clientes
            ? {
                id: venda.clientes.id,
                nome: venda.clientes.nome,
                telefone: venda.clientes.telefone,
              }
            : null,

          financeiro: {
            valor_total: valorTotal,
            total_recebido: totalRecebido,
            saldo,
            percentual,
            parcelas_vencidas: parcelasVencidas.length,
            parcelas_restantes: parcelasAtivas.length,
          },

          proxima_parcela: proximaParcela
            ? {
                id: proximaParcela.id,
                numero: proximaParcela.numero,
                vencimento: proximaParcela.vencimento,
                saldo: numero(proximaParcela.saldo),
                status: proximaParcela.status,
              }
            : null,
        };

        return acumulador;
      },
      {}
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Erro ao carregar Mapa Vivo:", error);

    return NextResponse.json(
      {
        error: "Não foi possível carregar as informações do Mapa Vivo.",
      },
      {
        status: 500,
      }
    );
  }
}

function situacaoSemVenda(lote: {
  status: string | null;
  id: string;
}) {
  const configuracoes: Record<
    string,
    {
      codigo: string;
      texto: string;
      cor: string;
    }
  > = {
    disponivel: {
      codigo: "disponivel",
      texto: "Disponível",
      cor: "#16A34A",
    },

    reservado: {
      codigo: "reservado",
      texto: "Reservado",
      cor: "#F59E0B",
    },

    bloqueado: {
      codigo: "bloqueado",
      texto: "Bloqueado",
      cor: "#52525B",
    },
  };

  const situacao =
    configuracoes[lote.status || ""] || configuracoes.disponivel;

  return {
    lote_id: lote.id,
    status_lote: lote.status,
    situacao: situacao.codigo,
    situacao_texto: situacao.texto,
    cor: situacao.cor,
    venda_id: null,
    cliente: null,
    financeiro: null,
    proxima_parcela: null,
  };
}

function classificarVenda({
  saldo,
  parcelasVencidas,
  proximaParcela,
  possuiContrato,
  hoje,
}: {
  saldo: number;
  parcelasVencidas: number;
  proximaParcela:
    | {
        vencimento: Date;
      }
    | null;
  possuiContrato: boolean;
  hoje: Date;
}) {
  if (saldo <= 0) {
    return {
      codigo: "quitado",
      texto: "Venda quitada",
      cor: "#2563EB",
    };
  }

  if (parcelasVencidas > 0) {
    return {
      codigo: "inadimplente",
      texto: `${parcelasVencidas} parcela(s) vencida(s)`,
      cor: "#DC2626",
    };
  }

  if (proximaParcela) {
    const dias = diferencaEmDias(
      hoje,
      inicioDoDia(proximaParcela.vencimento)
    );

    if (dias >= 0 && dias <= 7) {
      return {
        codigo: "vence_breve",
        texto: dias === 0 ? "Vence hoje" : `Vence em ${dias} dia(s)`,
        cor: "#EAB308",
      };
    }
  }

  if (!possuiContrato) {
    return {
      codigo: "contrato_pendente",
      texto: "Contrato pendente",
      cor: "#7C3AED",
    };
  }

  return {
    codigo: "adimplente",
    texto: "Venda em dia",
    cor: "#0F766E",
  };
}

function inicioDoDia(valor: Date | string) {
  const data = new Date(valor);
  data.setHours(0, 0, 0, 0);
  return data;
}

function diferencaEmDias(inicio: Date, fim: Date) {
  const milissegundosPorDia = 1000 * 60 * 60 * 24;

  return Math.ceil(
    (fim.getTime() - inicio.getTime()) / milissegundosPorDia
  );
}

function numero(valor: unknown) {
  return Number(valor || 0);
}