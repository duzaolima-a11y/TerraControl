import { Element as XMLElement } from "@xmldom/xmldom";
import type { CamadaDetectada } from "./types";

const INKSCAPE_NS = "http://www.inkscape.org/namespaces/inkscape";

function getLabel(el: XMLElement) {
  return (
    el.getAttributeNS(INKSCAPE_NS, "label") ||
    el.getAttribute("inkscape:label") ||
    el.getAttribute("id") ||
    ""
  );
}

export function detectarCamadas(elementos: XMLElement[]): CamadaDetectada[] {
  return elementos
    .filter((el) => el.tagName?.toLowerCase() === "g")
    .map((g) => ({
      nome: getLabel(g),
      id: g.getAttribute("id") || "",
      totalElementos: Array.from(g.getElementsByTagName("*")).length,
    }))
    .filter((c) => c.nome);
}