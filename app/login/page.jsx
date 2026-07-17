'use client';

import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("admin@sistema.com");
  const [senha, setSenha] = useState("123456");
  const [erro, setErro] = useState("");

  async function entrar(e) {
    e.preventDefault();

    const res = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, senha }),
    });

    if (!res.ok) {
      setErro("Usuário ou senha inválidos.");
      return;
    }

    localStorage.setItem("terracontrol_admin", "true");
    window.location.href = `${window.location.origin}/admin`;
  }

  return (
    <main style={styles.page}>
      <form onSubmit={entrar} style={styles.card}>
        <h1 style={styles.title}>Acesso Administrativo</h1>
        <p style={styles.text}>Entre para gerenciar reservas, vendas e lotes.</p>

        {erro && <p style={styles.error}>{erro}</p>}

        <label style={styles.label}>
          E-mail
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />
        </label>

        <label style={styles.label}>
          Senha
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            style={styles.input}
          />
        </label>

        <button style={styles.button}>Entrar</button>
      </form>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    background: "linear-gradient(180deg,#eef2f7,#ffffff)",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    width: 380,
    maxWidth: "92vw",
    background: "#fff",
    padding: 26,
    borderRadius: 18,
    boxShadow: "0 20px 45px rgba(0,0,0,.15)",
  },
  title: {
    marginTop: 0,
  },
  text: {
    color: "#666",
  },
  error: {
    color: "#dc2626",
    fontWeight: 700,
  },
  label: {
    display: "block",
    marginTop: 14,
    fontWeight: 700,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    marginTop: 6,
    padding: 11,
    borderRadius: 10,
    border: "1px solid #ccc",
  },
  button: {
    width: "100%",
    marginTop: 20,
    padding: 12,
    border: "none",
    borderRadius: 10,
    background: "#111827",
    color: "#fff",
    fontWeight: 800,
    cursor: "pointer",
  },
};