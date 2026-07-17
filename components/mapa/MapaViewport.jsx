'use client';

import { useRef, useState } from "react";

export default function MapaViewport({ children }) {
  const containerRef = useRef(null);

  const [zoom, setZoom] = useState(1);
  const [arrastando, setArrastando] = useState(false);

  const dragRef = useRef({
    ativo: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  function aumentar() {
    setZoom((z) => Math.min(z + 0.2, 5));
  }

  function diminuir() {
    setZoom((z) => Math.max(z - 0.2, 0.4));
  }

  function resetar() {
    setZoom(1);

    if (containerRef.current) {
      containerRef.current.scrollTo({
        left: 0,
        top: 0,
        behavior: "smooth",
      });
    }
  }

  function wheel(e) {
    if (!e.ctrlKey) return;

    e.preventDefault();
    e.stopPropagation();

    const delta = e.deltaY < 0 ? 0.2 : -0.2;

    setZoom((z) => {
        const novoZoom = z + delta;
        return Math.min(Math.max(novoZoom, 0.4), 5);
    });
  }


  function iniciarArrasto(e) {
    if (!containerRef.current) return;

    dragRef.current = {
      ativo: true,
      startX: e.pageX,
      startY: e.pageY,
      scrollLeft: containerRef.current.scrollLeft,
      scrollTop: containerRef.current.scrollTop,
    };

    setArrastando(true);
  }

  function moverArrasto(e) {
    if (!dragRef.current.ativo || !containerRef.current) return;

    e.preventDefault();

    const dx = e.pageX - dragRef.current.startX;
    const dy = e.pageY - dragRef.current.startY;

    containerRef.current.scrollLeft = dragRef.current.scrollLeft - dx;
    containerRef.current.scrollTop = dragRef.current.scrollTop - dy;
  }

  function pararArrasto() {
    dragRef.current.ativo = false;
    setArrastando(false);
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.floatingControls}>
        <button onClick={aumentar} style={styles.controlButton}>
          ＋
        </button>

        <button onClick={diminuir} style={styles.controlButton}>
          －
        </button>

        <button onClick={resetar} style={styles.centerButton}>
          ⌖
        </button>

        <div style={styles.zoomBadge}>
          {(zoom * 100).toFixed(0)}%
        </div>
      </div>

      <div
        ref={containerRef}
        onWheelCapture={wheel}
        onMouseDown={iniciarArrasto}
        onMouseMove={moverArrasto}
        onMouseUp={pararArrasto}
        onMouseLeave={pararArrasto}
        style={{
          ...styles.viewport,
          cursor: arrastando ? "grabbing" : "grab",
          userSelect: arrastando ? "none" : "auto",
        }}
      >
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
            width: "fit-content",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    position: "relative",
  },

  floatingControls: {
    position: "absolute",
    top: 14,
    right: 14,
    zIndex: 20,
    display: "grid",
    gap: 8,
    background: "rgba(255,255,255,.94)",
    border: "1px solid #E5E7EB",
    borderRadius: 16,
    padding: 8,
    boxShadow: "0 12px 28px rgba(15,23,42,.18)",
  },

  controlButton: {
    width: 42,
    height: 42,
    border: "none",
    borderRadius: 12,
    background: "#0F4C81",
    color: "#fff",
    fontSize: 22,
    fontWeight: 900,
    cursor: "pointer",
  },

  centerButton: {
    width: 42,
    height: 42,
    border: "1px solid #CBD5E1",
    borderRadius: 12,
    background: "#fff",
    color: "#0F4C81",
    fontSize: 20,
    fontWeight: 900,
    cursor: "pointer",
  },

  zoomBadge: {
    textAlign: "center",
    fontSize: 12,
    fontWeight: 900,
    color: "#334155",
  },

  tip: {
    position: "absolute",
    left: 14,
    top: 14,
    zIndex: 20,
    background: "rgba(15,23,42,.82)",
    color: "#fff",
    padding: "8px 12px",
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 700,
    pointerEvents: "none",
  },

  viewport: {
    overflow: "auto",
    height: "72vh",
    border: "1px solid #E5E7EB",
    borderRadius: 14,
    background: "#F8FAFC",
  },
};