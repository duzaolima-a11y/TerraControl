'use client';

import { useEffect, useState } from "react";

export default function ReservasPendentes() {
  const [reservas, setReservas] = useState([]);
  const [carregando, setCarregando] = useState(true);

  async function atualizarReservas() {
    try {
      const res = await fetch("/api/reservas", {
        cache: "no-store",
      });

      const data = await res.json();

      setReservas(data);
    } catch (error) {
      console.error("Erro ao carregar reservas:", error);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    let ativo = true;

    (async () => {
      try {
        const res = await fetch("/api/reservas", {
          cache: "no-store",
        });

        const data = await res.json();

        if (ativo) {
          setReservas(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    })();

    return () => {
      ativo = false;
    };
  }, []);

  async function aprovar(id) {
    if (!confirm("Aprovar esta reserva e transformar em venda?")) return;

    const res = await fetch(`/api/reservas/${id}/aprovar`, {
      method: "POST",
    });

    if (!res.ok) {
      alert("Erro ao aprovar reserva.");
      return;
    }

    await atualizarReservas();
  }

  async function cancelar(id) {
    const motivo = prompt(
      "Motivo do cancelamento:",
      "Cancelada pelo administrador"
    );

    if (motivo === null) return;

    const res = await fetch(`/api/reservas/${id}/cancelar`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ motivo }),
    });

    if (!res.ok) {
      alert("Erro ao cancelar reserva.");
      return;
    }

    await atualizarReservas();
  }

  if (carregando) {
    return <p>Carregando reservas...</p>;
  }

  if (reservas.length === 0) {
    return <p>Nenhuma reserva pendente no momento.</p>;
  }

  return (
    <div style={styles.grid}>
      {reservas.map((r) => (
        <div key={r.id} style={styles.card}>
          <h3 style={styles.title}>{r.nome}</h3>

          <p><strong>Lote:</strong> {r.lote_id}</p>
          <p><strong>Telefone:</strong> {r.telefone}</p>
          <p><strong>CPF:</strong> {r.cpf || "---"}</p>
          <p><strong>E-mail:</strong> {r.email || "---"}</p>
          <p><strong>Forma:</strong> {r.forma_compra || "---"}</p>

          <p>
            <strong>Entrada:</strong>{" "}
            {r.entrada
              ? Number(r.entrada).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })
              : "---"}
          </p>

          <p><strong>Parcelas:</strong> {r.qtd_parcelas || "---"}</p>
          <p><strong>Observação:</strong> {r.observacao || "---"}</p>

          <div style={styles.actions}>
            <button
              onClick={() => aprovar(r.id)}
              style={styles.aprovar}
            >
              Aprovar
            </button>

            <button
              onClick={() => cancelar(r.id)}
              style={styles.cancelar}
            >
              Cancelar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
    gap: 16,
  },

  card: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 18,
    boxShadow: "0 8px 20px rgba(0,0,0,.06)",
  },

  title: {
    marginTop: 0,
    marginBottom: 12,
  },

  actions: {
    display: "flex",
    gap: 10,
    marginTop: 18,
  },

  aprovar: {
    flex: 1,
    padding: "10px 14px",
    border: "none",
    borderRadius: 10,
    background: "#16a34a",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 700,
  },

  cancelar: {
    flex: 1,
    padding: "10px 14px",
    border: "none",
    borderRadius: 10,
    background: "#dc2626",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 700,
  },
};