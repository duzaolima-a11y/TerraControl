export type SvgElementType =
  | "rect"
  | "path"
  | "polygon"
  | "polyline"
  | "line"
  | "circle"
  | "ellipse"
  | "text"
  | "image"
  | "g"
  | "other";

export type CamadaDetectada = {
  nome: string;
  id: string;
  totalElementos: number;
};

export type DiagnosticoSVG = {
  totalElementos: number;
  porTipo: Record<string, number>;
  camadas: CamadaDetectada[];
};