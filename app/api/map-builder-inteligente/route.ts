import { NextRequest, NextResponse } from "next/server";
import {
  DOMParser,
  XMLSerializer,
  Element as XMLElement,
  Document as XMLDocument,
} from "@xmldom/xmldom";

type LoteDetectado = {
  id: string;
  quadra: string;
  lote: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

const INKSCAPE_NS = "http://www.inkscape.org/namespaces/inkscape";

function numero2(valor: string | number) {
  return String(valor).replace(/\D/g, "").padStart(2, "0");
}

function getAttrNum(el: XMLElement, attr: string) {
  const valor = el.getAttribute(attr);
  if (!valor) return 0;
  return Number(String(valor).replace(",", "."));
}

function getTexto(el: XMLElement) {
  return el.textContent?.trim().replace(/\D/g, "") || "";
}

function centroRetangulo(rect: XMLElement) {
  const x = getAttrNum(rect, "x");
  const y = getAttrNum(rect, "y");
  const width = getAttrNum(rect, "width");
  const height = getAttrNum(rect, "height");

  return {
    x,
    y,
    width,
    height,
    cx: x + width / 2,
    cy: y + height / 2,
  };
}

function textoDentroDoRect(texto: XMLElement, rect: XMLElement) {
  const tx = getAttrNum(texto, "x");
  const ty = getAttrNum(texto, "y");
  const r = centroRetangulo(rect);

  return tx >= r.x && tx <= r.x + r.width && ty >= r.y && ty <= r.y + r.height;
}

function distancia(a: { cx: number; cy: number }, b: { cx: number; cy: number }) {
  return Math.hypot(a.cx - b.cx, a.cy - b.cy);
}

function detectarQuadras(doc: XMLDocument) {
  const circles = Array.from(doc.getElementsByTagName("circle"));
  const texts = Array.from(doc.getElementsByTagName("text"));

  return circles
    .map((circle) => {
      const cx = getAttrNum(circle, "cx");
      const cy = getAttrNum(circle, "cy");

      const textoMaisProximo = texts
        .map((text) => ({
          text,
          valor: getTexto(text),
          dist: distancia(
            { cx, cy },
            { cx: getAttrNum(text, "x"), cy: getAttrNum(text, "y") }
          ),
        }))
        .filter((item) => item.valor)
        .sort((a, b) => a.dist - b.dist)[0];

      if (!textoMaisProximo || textoMaisProximo.dist > 80) return null;

      return {
        quadra: numero2(textoMaisProximo.valor),
        cx,
        cy,
      };
    })
    .filter((q): q is { quadra: string; cx: number; cy: number } => q !== null);
}

function quadraMaisProxima(
  lote: { cx: number; cy: number },
  quadras: { quadra: string; cx: number; cy: number }[]
) {
  if (!quadras.length) return "00";

  return quadras
    .map((q) => ({
      ...q,
      dist: distancia(lote, q),
    }))
    .sort((a, b) => a.dist - b.dist)[0].quadra;
}

function gerarSQL(lotes: LoteDetectado[]) {
  if (!lotes.length) return "";

  return `INSERT INTO lotes (id, quadra, lote, status, empresa_id, empreendimento_id)
VALUES
${lotes
  .map(
    (l) =>
      `('${l.id}', '${l.quadra}', '${l.lote}', 'disponivel', 1, 1)`
  )
  .join(",\n")}
ON CONFLICT (id) DO NOTHING;`;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const svg = String(body.svg || "");

  if (!svg.trim()) {
    return NextResponse.json({ error: "SVG vazio." }, { status: 400 });
  }

  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");

  const rects = Array.from(doc.getElementsByTagName("rect"));
  const texts = Array.from(doc.getElementsByTagName("text"));

  const quadras = detectarQuadras(doc);

  const lotes: LoteDetectado[] = [];

  for (const rect of rects) {
    const r = centroRetangulo(rect);

    if (r.width < 2 || r.height < 2) continue;

    const textoDoLote = texts
      .map((text) => ({
        text,
        valor: getTexto(text),
      }))
      .filter((item) => item.valor && textoDentroDoRect(item.text, rect))
      .sort(
        (a, b) =>
          distancia(
            { cx: r.cx, cy: r.cy },
            { cx: getAttrNum(a.text, "x"), cy: getAttrNum(a.text, "y") }
          ) -
          distancia(
            { cx: r.cx, cy: r.cy },
            { cx: getAttrNum(b.text, "x"), cy: getAttrNum(b.text, "y") }
          )
      )[0];

    if (!textoDoLote) continue;

    const lote = numero2(textoDoLote.valor);
    const quadra = quadraMaisProxima({ cx: r.cx, cy: r.cy }, quadras);
    const id = `Q${quadra}_L${lote}`;

    rect.setAttribute("id", id);
    rect.setAttributeNS(INKSCAPE_NS, "inkscape:label", id);

    rect.setAttribute(
      "style",
      (rect.getAttribute("style") || "")
        .replace(/display\s*:\s*none\s*;?/gi, "")
        .replace(/visibility\s*:\s*hidden\s*;?/gi, "")
        .replace(/opacity\s*:\s*0\s*;?/gi, "")
    );

    lotes.push({
      id,
      quadra,
      lote,
      x: r.x,
      y: r.y,
      width: r.width,
      height: r.height,
    });
  }

  lotes.sort((a, b) => {
    if (a.quadra !== b.quadra) return Number(a.quadra) - Number(b.quadra);
    return Number(a.lote) - Number(b.lote);
  });

  const duplicados = lotes
    .map((l) => l.id)
    .filter((id, index, arr) => arr.indexOf(id) !== index);

  const conferencia = [...new Set(lotes.map((l) => l.quadra))].map((quadra) => {
    const encontrados = lotes.filter((l) => l.quadra === quadra);

    return {
      quadra,
      esperado: null,
      encontrado: encontrados.length,
      faltando: [],
      ok: true,
    };
  });

  const svgCorrigido = new XMLSerializer().serializeToString(doc);
  const sql = gerarSQL(lotes);

  return NextResponse.json({
    total: lotes.length,
    lotes,
    quadrasDetectadas: quadras,
    duplicados: [...new Set(duplicados)],
    conferencia,
    svgCorrigido,
    sql,
  });
}