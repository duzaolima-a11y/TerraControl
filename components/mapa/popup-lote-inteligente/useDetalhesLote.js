"use client";

import { useEffect, useState } from "react";

export default function useDetalhesLote(loteId) {
  const [estado, setEstado] = useState({
    dados: null,
    carregando: true,
    erro: "",
  });

  useEffect(() => {
    if (!loteId) return;

    const controller = new AbortController();

    async function carregar() {
      try {
        const res = await fetch(
          `/api/lotes/${loteId}/detalhes`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const data = await lerJsonSeguro(res);

        if (!res.ok) {
          setEstado({
            dados: null,
            carregando: false,
            erro:
              data?.error ||
              "Erro ao carregar o lote.",
          });

          return;
        }

        setEstado({
          dados: data,
          carregando: false,
          erro: "",
        });
      } catch (error) {
        if (error?.name === "AbortError") {
          return;
        }

        console.error(
          "Erro ao carregar detalhes do lote:",
          error
        );

        setEstado({
          dados: null,
          carregando: false,
          erro:
            "Não foi possível carregar o lote.",
        });
      }
    }

    carregar();

    return () => {
      controller.abort();
    };
  }, [loteId]);

  return estado;
}

async function lerJsonSeguro(res) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}