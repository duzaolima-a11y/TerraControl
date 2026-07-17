"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import DashboardMapa from "./DashboardMapa";
import ModalLote from "./ModalLote";
import PopupSucesso from "./PopupSucesso";
import SVGMapaDinamico from "./SVGMapaDinamico";
import ToolbarMapa from "./ToolbarMapa";
import useLotes from "./useLotes";
import { cores, styles } from "./styles";
import MapaViewport from "./MapaViewport";
import TooltipLote from "./TooltipLote";
import PopupLoteInteligente from "./PopupLoteInteligente";

export default function MapaLotes({ modoInicial = "cliente" }) {
  const router = useRouter();
  const mapRef = useRef(null);

  const [popup, setPopup] = useState(null);
  const [sucessoReserva, setSucessoReserva] = useState(null);
  const [modo] = useState(modoInicial);

  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [atualizarMapa, setAtualizarMapa] = useState(0);
  const [tooltip, setTooltip] = useState(null);

  const [loteInteligenteId, setLoteInteligenteId] = useState(null);

  const [mapaVivo, setMapaVivo] = useState({});
  const [mapaVivoAtivo, setMapaVivoAtivo] = useState(
    modoInicial === "admin"
  );

  const {
    lotes,
    carregarLotes,
    carregarReservas,
    carregarTudo,
  } = useLotes();

  useEffect(() => {
    async function iniciarMapa() {
      await carregarTudo(modo);

      window.setTimeout(() => {
        setAtualizarMapa((valor) => valor + 1);
      }, 300);
    }

    iniciarMapa();
  }, [carregarTudo, modo]);

  useEffect(() => {
    if (modo !== "admin") return;

    let ativo = true;

    async function carregarMapaVivo() {
      try {
        const res = await fetch("/api/lotes/mapa-vivo", {
          cache: "no-store",
        });

        let data = {};

        try {
          data = await res.json();
        } catch {
          data = {};
        }

        if (!ativo) return;

        if (!res.ok) {
          console.error(
            data?.error || "Erro ao carregar o Mapa Vivo."
          );

          setMapaVivo({});
          return;
        }

        setMapaVivo(
          data && typeof data === "object" && !Array.isArray(data)
            ? data
            : {}
        );
      } catch (error) {
        console.error("Erro ao carregar o Mapa Vivo:", error);

        if (ativo) {
          setMapaVivo({});
        }
      }
    }

    carregarMapaVivo();

    return () => {
      ativo = false;
    };
  }, [modo, atualizarMapa]);

  const resumo = useMemo(() => {
    const lista = Object.values(lotes);

    return {
      total: lista.length,

      disponiveis: lista.filter(
        (lote) => lote?.status === "disponivel"
      ).length,

      vendidos: lista.filter(
        (lote) => lote?.status === "vendido"
      ).length,

      reservados: lista.filter(
        (lote) => lote?.status === "reservado"
      ).length,

      bloqueados: lista.filter(
        (lote) => lote?.status === "bloqueado"
      ).length,
    };
  }, [lotes]);

  function abrirPopupCliente(id, dados, status) {
    if (status !== "disponivel") {
      setPopup({
        tipo: "status",
        id,
        status,
      });

      return;
    }

    setPopup({
      tipo: "reserva",
      id,
      ...dados,
      status,
    });
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const mapa = mapRef.current;

      if (!mapa) return;

      const elementosLotes = Array.from(
        mapa.querySelectorAll('[id^="Q"][id*="_L"]')
      ).filter((elemento) =>
        /^Q\d{2}_L\d{2}$/.test(elemento.id)
      );

      elementosLotes.forEach((lote) => {
        const dados = lotes[lote.id] || {};
        const status = dados.status || "disponivel";

        const dadosVivos = mapaVivo[lote.id] || null;

        const corPadrao = cores[status] || "#ffffff";

        const cor =
          modo === "admin" &&
          mapaVivoAtivo &&
          dadosVivos?.cor
            ? dadosVivos.cor
            : corPadrao;

        const ocultarPeloFiltro =
          filtroStatus !== "todos" &&
          status !== filtroStatus;

        lote.style.setProperty("fill", cor, "important");

        lote.style.setProperty(
          "fill-opacity",
          ocultarPeloFiltro ? "0.08" : "0.40",
          "important"
        );

        lote.style.setProperty(
          "opacity",
          "1",
          "important"
        );

        lote.style.stroke = "#111827";
        lote.style.strokeWidth = "0.35";

        lote.style.transition =
          "fill-opacity .18s ease, filter .18s ease, stroke-width .18s ease, transform .18s ease";

        lote.style.pointerEvents = "auto";

        const clicavel =
          modo === "admin" ||
          status === "disponivel";

        lote.style.cursor = clicavel
          ? "pointer"
          : "default";

        lote.onclick = () => {
          if (!clicavel) return;

          setTooltip(null);

          if (modo === "admin") {
            setLoteInteligenteId(lote.id);
            return;
          }

          abrirPopupCliente(
            lote.id,
            dados,
            status
          );
        };

        lote.onmouseenter = (event) => {
          if (window.innerWidth <= 768) return;
          if (!clicavel) return;

          lote.style.setProperty(
            "fill-opacity",
            ocultarPeloFiltro ? "0.15" : "0.60",
            "important"
          );

          lote.style.setProperty(
            "opacity",
            "1",
            "important"
          );

          lote.style.filter =
            "drop-shadow(0 0 5px rgba(0,0,0,0.45)) brightness(1.08)";

          lote.style.strokeWidth = "0.75";

          const tooltipFinanceiro =
            modo === "admin" &&
            mapaVivoAtivo &&
            dadosVivos
              ? {
                  situacao:
                    dadosVivos.situacao_texto || null,

                  percentual:
                    dadosVivos.financeiro?.percentual ??
                    null,

                  saldo:
                    dadosVivos.financeiro?.saldo ??
                    null,

                  proxima_parcela:
                    dadosVivos.proxima_parcela ??
                    null,
                }
              : {};

          setTooltip({
            visible: true,
            x: event.clientX,
            y: event.clientY,

            lote: {
              id: lote.id,
              quadra: dados.quadra || "---",
              lote: dados.lote || "---",
              status,
              area: dados.area || null,
              valor: dados.valor || null,

              cliente:
                dadosVivos?.cliente?.nome ||
                dados.cliente ||
                null,

              ...tooltipFinanceiro,
            },
          });
        };

        lote.onmousemove = (event) => {
          setTooltip((atual) => {
            if (!atual) return atual;

            return {
              ...atual,
              x: event.clientX,
              y: event.clientY,
            };
          });
        };

        lote.onmouseleave = () => {
          lote.style.setProperty(
            "fill-opacity",
            ocultarPeloFiltro ? "0.08" : "0.40",
            "important"
          );

          lote.style.setProperty(
            "opacity",
            "1",
            "important"
          );

          lote.style.filter = "none";
          lote.style.strokeWidth = "0.35";
          lote.style.transform = "scale(1)";

          setTooltip(null);
        };
      });
    }, 150);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    lotes,
    modo,
    filtroStatus,
    atualizarMapa,
    sucessoReserva,
    mapaVivo,
    mapaVivoAtivo,
  ]);

  async function enviarReserva(event) {
    event.preventDefault();

    const form = new FormData(
      event.currentTarget
    );

    const formaCompra = String(
      form.get("forma_compra") || ""
    );

    const valorInformado = Number(
      form.get("entrada") || 0
    );

    const quantidadeParcelas =
      formaCompra === "avista"
        ? 0
        : Number(form.get("qtd_parcelas") || 0);

    const dadosReserva = {
      lote_id: popup.id,
      nome: form.get("nome"),
      telefone: form.get("telefone"),
      cpf: form.get("cpf"),
      email: form.get("email"),
      forma_compra: form.get("forma_compra"),
      entrada: valorInformado,
      qtd_parcelas: quantidadeParcelas,
      observacao: form.get("observacao"),
    };

    try {
      const res = await fetch("/api/reservas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dadosReserva),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.error ||
            "Erro ao enviar reserva."
        );
      }

      setPopup(null);
      setSucessoReserva(data);
    } catch (error) {
      console.error(error);

      alert(
        error?.message ||
          "Não foi possível enviar a reserva."
      );
    }
  }

  async function aprovarReserva(reservaId) {
    const confirmar = confirm(
      "Deseja aprovar esta reserva e transformar o lote em vendido?"
    );

    if (!confirmar) return;

    const res = await fetch(
      `/api/reservas/${reservaId}/aprovar`,
      {
        method: "POST",
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(
        data?.error ||
          "Erro ao aprovar reserva."
      );

      return;
    }

    setPopup(null);

    await carregarTudo(modo);

    setAtualizarMapa(
      (valor) => valor + 1
    );
  }

  async function cancelarReserva(reservaId) {
    const motivo = prompt(
      "Informe o motivo do cancelamento:",
      "Cancelada pelo administrador"
    );

    if (motivo === null) return;

    const res = await fetch(
      `/api/reservas/${reservaId}/cancelar`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          motivo,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(
        data?.error ||
          "Erro ao cancelar reserva."
      );

      return;
    }

    setPopup(null);

    await carregarTudo(modo);

    setAtualizarMapa(
      (valor) => valor + 1
    );
  }

  async function fecharPopup() {
    setPopup(null);

    await carregarTudo(modo);

    setAtualizarMapa(
      (valor) => valor + 1
    );
  }

  async function fecharSucessoReserva() {
    await carregarLotes();

    if (modo === "admin") {
      await carregarReservas();
    }

    setAtualizarMapa(
      (valor) => valor + 1
    );

    setSucessoReserva(null);
  }

  return (
    <main style={styles.page}>
      <section style={styles.hero}>
        <div>
          <div style={styles.badge}>
            Mapa interativo do loteamento
          </div>

          <h1 style={styles.title}>
            Sistema de Vendas de Lotes
          </h1>

          <p style={styles.subtitle}>
            Consulte a disponibilidade em tempo
            real. Lotes verdes estão disponíveis
            para solicitação de reserva.
          </p>
        </div>

        <div style={styles.headerActions}>
          {modo !== "admin" && (
            <Link
              href="/login"
              style={styles.adminButton}
            >
              🔒 Meu Controle
            </Link>
          )}
        </div>
      </section>

      <DashboardMapa resumo={resumo} />

      <ToolbarMapa
        modo={modo}
        filtroStatus={filtroStatus}
        setFiltroStatus={setFiltroStatus}
      />

      {modo === "admin" && (
        <section style={mapaVivoStyles.controles}>
          <div>
            <strong style={mapaVivoStyles.titulo}>
              ⚡ Mapa Vivo
            </strong>

            <span style={mapaVivoStyles.descricao}>
              Visualização financeira dos lotes
              vendidos.
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              setMapaVivoAtivo(
                (valor) => !valor
              )
            }
            style={{
              ...mapaVivoStyles.botao,

              ...(mapaVivoAtivo
                ? mapaVivoStyles.botaoAtivo
                : {}),
            }}
          >
            {mapaVivoAtivo
              ? "Mapa Vivo ativado"
              : "Ativar Mapa Vivo"}
          </button>
        </section>
      )}

      {modo === "admin" &&
        mapaVivoAtivo && (
          <section style={mapaVivoStyles.legenda}>
            <Legenda
              cor="#16A34A"
              texto="Disponível"
            />

            <Legenda
              cor="#0F766E"
              texto="Venda em dia"
            />

            <Legenda
              cor="#EAB308"
              texto="Vence em até 7 dias"
            />

            <Legenda
              cor="#DC2626"
              texto="Parcela vencida"
            />

            <Legenda
              cor="#2563EB"
              texto="Quitado"
            />

            <Legenda
              cor="#7C3AED"
              texto="Contrato pendente"
            />

            <Legenda
              cor="#F59E0B"
              texto="Reservado"
            />

            <Legenda
              cor="#52525B"
              texto="Bloqueado"
            />
          </section>
        )}

      <section style={styles.mapCard}>
        <div style={styles.mapInstruction}>
          {modo === "admin"
            ? "Modo controle: clique em qualquer lote para visualizar informações completas."
            : "Modo cliente: clique somente nos lotes verdes para solicitar uma reserva."}
        </div>

        <MapaViewport>
          <SVGMapaDinamico
            mapRef={mapRef}
            style={styles.mapInner}
          />
        </MapaViewport>
      </section>

      <PopupSucesso
        sucessoReserva={sucessoReserva}
        onFechar={fecharSucessoReserva}
      />

      <ModalLote
        popup={popup}
        onFechar={fecharPopup}
        onEnviarReserva={enviarReserva}
        onAprovarReserva={aprovarReserva}
        onCancelarReserva={cancelarReserva}
        onAbrirVenda={(vendaId) =>
          router.push(
            `/admin/vendas/${vendaId}`
          )
        }
        onAbrirReserva={(dados) =>
          setPopup(dados)
        }
      />

      <TooltipLote
        visible={tooltip?.visible}
        x={tooltip?.x}
        y={tooltip?.y}
        lote={tooltip?.lote}
      />

      {loteInteligenteId && (
        <PopupLoteInteligente
          key={loteInteligenteId}
          loteId={loteInteligenteId}
          onFechar={() =>
            setLoteInteligenteId(null)
          }
        />
      )}
    </main>
  );
}

function Legenda({ cor, texto }) {
  return (
    <span style={mapaVivoStyles.itemLegenda}>
      <span
        style={{
          ...mapaVivoStyles.corLegenda,
          background: cor,
        }}
      />

      {texto}
    </span>
  );
}

const mapaVivoStyles = {
  controles: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
    background: "#FFFFFF",
    border: "1px solid #E5E7EB",
    borderRadius: 14,
    padding: "12px 14px",
    marginBottom: 10,
  },

  titulo: {
    display: "block",
    color: "#0F172A",
  },

  descricao: {
    display: "block",
    color: "#64748B",
    fontSize: 13,
    marginTop: 3,
  },

  botao: {
    padding: "10px 14px",
    borderRadius: 10,

    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#CBD5E1",

    background: "#FFFFFF",
    color: "#334155",
    fontWeight: 900,
    cursor: "pointer",
  },

  botaoAtivo: {
    background: "#0F4C81",
    borderColor: "#0F4C81",
    color: "#FFFFFF",
  },

  legenda: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    flexWrap: "wrap",
    background: "#F8FAFC",
    border: "1px solid #E5E7EB",
    borderRadius: 12,
    padding: "10px 13px",
    marginBottom: 10,
  },

  itemLegenda: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    color: "#334155",
    fontSize: 13,
    fontWeight: 800,
  },

  corLegenda: {
    width: 13,
    height: 13,
    borderRadius: "50%",
    boxShadow:
      "inset 0 0 0 1px rgba(0,0,0,.16)",
  },
};