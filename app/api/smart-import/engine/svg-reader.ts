import { DOMParser, Element as XMLElement } from "@xmldom/xmldom";
import type { DiagnosticoSVG, SvgElementType } from "./types";

const INKSCAPE_NS = "http://www.inkscape.org/namespaces/inkscape";

function tipoElemento(el: XMLElement): SvgElementType {
  const tag = el.tagName?.toLowerCase();

  if (
    tag === "rect" ||
    tag === "path" ||
    tag === "polygon" ||
    tag === "polyline" ||
    tag === "line" ||
    tag === "circle" ||
    tag === "ellipse" ||
    tag === "text" ||
    tag === "image" ||
    tag === "g"
  ) {
    return tag;
  }

  return "other";
}

function getLabel(el: XMLElement) {
  return (
    el.getAttributeNS(INKSCAPE_NS, "label") ||
    el.getAttribute("inkscape:label") ||
    el.getAttribute("id") ||
    ""
  );
}

export function lerSVG(svg: string) {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const todos = Array.from(doc.getElementsByTagName("*")) as XMLElement[];

  return { doc, todos };
}

export function diagnosticarSVG(svg: string): DiagnosticoSVG {
  const { todos } = lerSVG(svg);

  const porTipo: Record<string, number> = {};

  for (const el of todos) {
    const tipo = tipoElemento(el);
    porTipo[tipo] = (porTipo[tipo] || 0) + 1;
  }

  const grupos = todos.filter((el) => el.tagName?.toLowerCase() === "g");

  const camadas = grupos
    .map((g) => ({
      nome: getLabel(g),
      id: g.getAttribute("id") || "",
      totalElementos: Array.from(g.getElementsByTagName("*")).length,
    }))
    .filter((c) => c.nome);

  return {
    totalElementos: todos.length,
    porTipo,
    camadas,
  };
}