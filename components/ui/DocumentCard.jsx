"use client";

import { useState } from "react";

import ActionButton from "./ActionButton";
import StatusBadge from "./StatusBadge";

export default function DocumentCard({
  documento,
  vigente = true,
  onAbrir,
  onImprimir,
  onNovaVersao,
  onWhatsapp,
  onEmail,
  onAlterarStatus,
}) {
  const [menuAberto, setMenuAberto] = useState(false);

  const tipo = obterTipoDocumento(documento?.tipo);
  const status = documento?.status || "gerado";

  return (
    <article
      style={{
        ...styles.card,
        opacity: status === "cancelado" ? 0.7 : 1,
      }}
    >
      <div style={styles.topo}>
        <div
          style={{
            ...styles.icone,
            background: tipo.background,
            color: tipo.color,
          }}
        >
          {tipo.icone}
        </div>

        <div style={styles.identificacao}>
          <strong style={styles.titulo}>
            {documento?.titulo || tipo.texto}
          </strong>

          <span style={styles.tipo}>{tipo.texto}</span>
        </div>

        <StatusBadge status={status} />
      </div>

      <div
        style={{
          ...styles.validade,
          ...(vigente
            ? styles.validadeVigente
            : styles.validadeAntiga),
        }}
      >
        <strong>
          {vigente
            ? "✓ Documento vigente"
            : "⚠ Existe uma versão mais recente"}
        </strong>

        <span>
          Versão {documento?.versao || 1}
        </span>
      </div>

      <div style={styles.informacoes}>
        <Info
          label="Criado em"
          value={formatarDataHora(documento?.criado_em)}
        />

        <Info
          label="Última alteração"
          value={formatarDataHora(
            documento?.atualizado_em || documento?.criado_em
          )}
        />

        <Info
          label="Referência"
          value={formatarReferencia(documento)}
        />

        <Info
          label="Status"
          value={formatarStatus(status)}
        />
      </div>

      {status === "enviado" && documento?.enviado_em && (
        <Registro
          titulo="Enviado em"
          valor={formatarDataHora(documento.enviado_em)}
        />
      )}

      {status === "assinado" && documento?.assinado_em && (
        <Registro
          titulo="Assinado em"
          valor={formatarDataHora(documento.assinado_em)}
        />
      )}

      {status === "arquivado" && documento?.arquivado_em && (
        <Registro
          titulo="Arquivado em"
          valor={formatarDataHora(documento.arquivado_em)}
        />
      )}

      <div style={styles.acoes}>
        <ActionButton
          variante="primary"
          onClick={() => onAbrir?.(documento)}
        >
          Abrir
        </ActionButton>

        <ActionButton
          variante="secondary"
          onClick={() => onImprimir?.(documento)}
        >
          Imprimir
        </ActionButton>

        {onWhatsapp && (
          <ActionButton
            variante="success"
            onClick={() => onWhatsapp(documento)}
          >
            WhatsApp
          </ActionButton>
        )}

        {onEmail && (
          <ActionButton
            variante="secondary"
            onClick={() => onEmail(documento)}
          >
            E-mail
          </ActionButton>
        )}

        <ActionButton
          variante="secondary"
          onClick={() => setMenuAberto((valor) => !valor)}
        >
          Mais ações
        </ActionButton>
      </div>

      {menuAberto && (
        <div style={styles.menu}>
          {status === "gerado" && (
            <BotaoMenu
              onClick={() => onAlterarStatus?.(documento, "enviado")}
            >
              🔵 Marcar como enviado
            </BotaoMenu>
          )}

          {status !== "assinado" &&
            status !== "arquivado" &&
            status !== "cancelado" && (
              <BotaoMenu
                onClick={() => onAlterarStatus?.(documento, "assinado")}
              >
                🟢 Marcar como assinado
              </BotaoMenu>
            )}

          {status === "assinado" && (
            <BotaoMenu
              onClick={() => onAlterarStatus?.(documento, "arquivado")}
            >
              ⚫ Arquivar documento
            </BotaoMenu>
          )}

          {onNovaVersao &&
            documento?.tipo === "contrato_compra_venda" && (
              <BotaoMenu
                onClick={() => onNovaVersao(documento)}
              >
                📑 Gerar nova versão
              </BotaoMenu>
            )}

          {status !== "cancelado" && (
            <BotaoMenu
              perigo
              onClick={() => onAlterarStatus?.(documento, "cancelado")}
            >
              🔴 Cancelar documento
            </BotaoMenu>
          )}
        </div>
      )}
    </article>
  );
}

function BotaoMenu({ children, onClick, perigo = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        ...styles.botaoMenu,
        color: perigo ? "#991B1B" : "#334155",
      }}
    >
      {children}
    </button>
  );
}

function Registro({ titulo, valor }) {
  return (
    <div style={styles.registro}>
      <strong>{titulo}</strong>
      <span>{valor}</span>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <span style={styles.infoLabel}>{label}</span>
      <strong style={styles.infoValue}>
        {value || "---"}
      </strong>
    </div>
  );
}

function obterTipoDocumento(tipo) {
  const tipos = {
    contrato_compra_venda: {
      texto: "Contrato de compra e venda",
      icone: "📑",
      background: "#EDE9FE",
      color: "#6D28D9",
    },

    recibo_provisorio: {
      texto: "Recibo provisório",
      icone: "🧾",
      background: "#FEF3C7",
      color: "#92400E",
    },

    recibo_definitivo: {
      texto: "Recibo definitivo",
      icone: "🧾",
      background: "#DCFCE7",
      color: "#166534",
    },

    recibo_parcela: {
      texto: "Recibo de pagamento",
      icone: "💰",
      background: "#DBEAFE",
      color: "#1D4ED8",
    },

    termo_quitacao: {
      texto: "Termo de quitação",
      icone: "🏁",
      background: "#DCFCE7",
      color: "#166534",
    },
  };

  return (
    tipos[tipo] || {
      texto: tipo || "Documento",
      icone: "📄",
      background: "#F1F5F9",
      color: "#475569",
    }
  );
}

function formatarStatus(status) {
  const mapa = {
    gerado: "Gerado",
    enviado: "Enviado",
    assinado: "Assinado",
    arquivado: "Arquivado",
    cancelado: "Cancelado",
  };

  return mapa[status] || status || "---";
}

function formatarReferencia(documento) {
  if (!documento?.referencia_tipo) return "Venda";

  const mapa = {
    venda: "Venda",
    parcela: "Parcela",
    recebimento: "Recebimento",
    cliente: "Cliente",
    documento: "Documento",
    renegociacao: "Renegociação",
  };

  const texto =
    mapa[documento.referencia_tipo] ||
    documento.referencia_tipo;

  return documento.referencia_id
    ? `${texto} #${documento.referencia_id}`
    : texto;
}

function formatarDataHora(valor) {
  if (!valor) return "Não informado";

  return new Date(valor).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

const styles = {
  card: {
    position: "relative",
    background: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 15,
    display: "grid",
    gap: 13,
    boxShadow: "0 8px 20px rgba(15,23,42,.05)",
  },

  topo: {
    display: "grid",
    gridTemplateColumns: "48px minmax(0,1fr) auto",
    alignItems: "center",
    gap: 12,
  },

  icone: {
    width: 48,
    height: 48,
    borderRadius: 14,
    display: "grid",
    placeItems: "center",
    fontSize: 22,
  },

  identificacao: {
    minWidth: 0,
  },

  titulo: {
    display: "block",
    color: "#0F172A",
  },

  tipo: {
    display: "block",
    marginTop: 4,
    color: "#64748B",
    fontSize: 12,
  },

  validade: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    flexWrap: "wrap",
    borderRadius: 10,
    padding: "9px 11px",
    fontSize: 12,
  },

  validadeVigente: {
    background: "#F0FDF4",
    color: "#166534",
  },

  validadeAntiga: {
    background: "#FFF7ED",
    color: "#9A3412",
  },

  informacoes: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(125px,1fr))",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    background: "#F8FAFC",
  },

  infoLabel: {
    display: "block",
    color: "#64748B",
    fontSize: 11,
    marginBottom: 4,
  },

  infoValue: {
    color: "#334155",
    fontSize: 13,
  },

  registro: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    flexWrap: "wrap",
    padding: "9px 11px",
    background: "#EFF6FF",
    color: "#1E3A8A",
    borderRadius: 10,
    fontSize: 12,
  },

  acoes: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },

  menu: {
    display: "grid",
    gap: 5,
    padding: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E5E7EB",
    borderRadius: 10,
    background: "#F8FAFC",
  },

  botaoMenu: {
    width: "100%",
    textAlign: "left",
    border: "none",
    borderRadius: 8,
    padding: "9px 10px",
    background: "#FFFFFF",
    fontWeight: 800,
    cursor: "pointer",
  },
};