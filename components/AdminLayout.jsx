'use client';

import Link from "next/link";
import { useState } from "react";
import useIsMobile from "./hooks/useIsMobile";
import "./AdminLayout.css";

const menu = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/lotes", label: "Mapa", icon: "🗺️" },
  { href: "/admin/reservas", label: "Reservas", icon: "📝" },
  { href: "/admin/vendas", label: "Vendas", icon: "💰" },
  { href: "/admin/clientes", label: "Clientes", icon: "👥" },
  { href: "/admin/financeiro", label: "Financeiro", icon: "💳" },
  { href: "/admin/cobranca", label: "Cobrança", icon: "📣"},
  { href: "/admin/contratos", label: "Contratos", icon: "📄" },
  { href: "/admin/relatorios", label: "Relatórios", icon: "📈" },
  { href: "/admin/configuracoes", label: "Configurações", icon: "⚙️" },
  { href: "/admin/map-builder", label: "Map Builder", icon: "🧩" },
  
];

export default function AdminLayout({ title, children }) {
  const { mounted, isMobile } = useIsMobile();
  const [menuAberto, setMenuAberto] = useState(false);

  function fecharMenuMobile() {
    if (isMobile) setMenuAberto(false);
  }

  function sairDoControle() {
    localStorage.removeItem("terracontrol_admin");
    window.location.assign("/");
  }

  return (
    <main className="admin-page">
      {mounted && isMobile && (
        <header className="mobile-admin-header">
          <strong>TerraControl</strong>

          <button
            onClick={() => setMenuAberto(true)}
            className="mobile-menu-button"
          >
            ☰ Menu
          </button>
        </header>
      )}

      {mounted && isMobile && menuAberto && (
        <div
          className="mobile-menu-backdrop"
          onClick={() => setMenuAberto(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${mounted && isMobile ? "mobile-drawer" : ""} ${
          menuAberto ? "drawer-open" : ""
        }`}
        style={styles.sidebar}
      >
        <div style={styles.logoBox}>
          <div style={styles.logoIcon}>TC</div>

          <div>
            <strong style={styles.logoText}>TerraControl</strong>
            <small style={styles.logoSub}>Gestão de Loteamentos</small>
          </div>
        </div>

        <nav style={styles.nav}>
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              style={styles.navLink}
              onClick={fecharMenuMobile}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <button onClick={sairDoControle} style={styles.logoutButton}>
          🚪 Sair do Controle
        </button>

        <div style={styles.userBox}>
          <div style={styles.userAvatar}>P</div>

          <div>
            <strong style={styles.userName}>Paulo</strong>
            <small style={styles.userRole}>Administrador</small>
          </div>
        </div>

        <Link href="/" style={styles.publicLink} onClick={fecharMenuMobile}>
          ← Voltar ao mapa público
        </Link>
      </aside>

      <section className="admin-content" style={styles.content}>
        <header style={styles.header}>
          <h1 className="admin-title" style={styles.title}>
            {title}
          </h1>
          <p style={styles.subtitle}>Painel administrativo TerraControl</p>
        </header>

        <div className="admin-card" style={styles.card}>
          {children}
        </div>
      </section>
    </main>
  );
}

const styles = {
  sidebar: {
    background: "linear-gradient(180deg,#0F4C81,#08365C)",
    color: "#fff",
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },

  logoBox: {
    display: "flex",
    gap: 12,
    alignItems: "center",
    paddingBottom: 20,
    borderBottom: "1px solid rgba(255,255,255,.18)",
  },

  logoIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    background: "#FFC107",
    color: "#0F4C81",
    display: "grid",
    placeItems: "center",
    fontWeight: 900,
    fontSize: 18,
  },

  logoText: {
    display: "block",
    fontSize: 20,
    lineHeight: 1,
  },

  logoSub: {
    display: "block",
    color: "#D1E7FF",
    marginTop: 4,
    fontSize: 14,
  },

  nav: {
    display: "grid",
    gap: 7,
  },

  navLink: {
    color: "#EAF4FF",
    textDecoration: "none",
    padding: "12px 13px",
    borderRadius: 12,
    display: "flex",
    gap: 10,
    alignItems: "center",
    fontWeight: 700,
  },

  navIcon: {
    width: 24,
    display: "inline-block",
  },

  logoutButton: {
    width: "100%",
    marginTop: 8,
    padding: "12px 16px",
    border: "none",
    borderRadius: 10,
    background: "#DC2626",
    color: "#fff",
    fontWeight: 800,
    cursor: "pointer",
  },

  userBox: {
    marginTop: "auto",
    display: "flex",
    gap: 10,
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    background: "rgba(255,255,255,.10)",
  },

  userAvatar: {
    width: 38,
    height: 38,
    borderRadius: "50%",
    background: "#16A34A",
    display: "grid",
    placeItems: "center",
    fontWeight: 900,
  },

  userName: {
    display: "block",
    fontSize: 15,
  },

  userRole: {
    display: "block",
    color: "#D1E7FF",
    fontSize: 14,
  },

  publicLink: {
    color: "#D1E7FF",
    textDecoration: "none",
    fontWeight: 700,
    fontSize: 14,
  },

  content: {
    padding: 24,
    minWidth: 0,
  },

  header: {
    marginBottom: 16,
  },

  title: {
    margin: 0,
    fontSize: 34,
    color: "#0F172A",
  },

  subtitle: {
    margin: "6px 0 0 0",
    color: "#64748B",
    fontSize: 16,
  },

  card: {
    background: "#fff",
    borderRadius: 20,
    border: "1px solid #E5E7EB",
    padding: 20,
    boxShadow: "0 12px 30px rgba(15,23,42,.08)",
    minHeight: "72vh",
    overflow: "auto",
  },
};