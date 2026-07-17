import { useCallback, useState } from "react";

export default function useLotes() {
  const [lotes, setLotes] = useState({});
  const [reservas, setReservas] = useState([]);

  const carregarLotes = useCallback(async () => {
    try {
      const res = await fetch(`${window.location.origin}/api/lotes`, {cache: "no-store",})
      const data = await res.json();
      setLotes(data);
    } catch (error) {
      console.error("Erro ao carregar lotes:", error);
    }
  }, []);

  const carregarReservas = useCallback(async () => {
    try {
      const res = await fetch("/api/reservas", { cache: "no-store" });
      const data = await res.json();
      setReservas(data);
    } catch (error) {
      console.error("Erro ao carregar reservas:", error);
    }
  }, []);

  const carregarTudo = useCallback(async (modo) => {
    await carregarLotes();
    if (modo === "admin") await carregarReservas();
  }, [carregarLotes, carregarReservas]);

  return { lotes, reservas, carregarLotes, carregarReservas, carregarTudo };
}
