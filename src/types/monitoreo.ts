export type CumplimientoEstado = "Cumple" | "No cumple" | "No aplica";

export interface MonitoreoRecord {
  id: number;
  lote: string;
  matriz: string;
  punto: string;
  este: number | null;
  norte: number | null;
  lat: number | null;
  lon: number | null;
  parametro: string;
  unidad: string;
  estandarTextual: string;
  estandarLogico: string;
  estandarNumerico: string;
  estandarDisplay: string;
  frecuencia: string;
  anio: string;
  periodo: string;
  dia: string;
  valorTextual: string;
  valorLogico: string;
  valorNumerico: string;
  valorDisplay: string;
  cumplimiento: CumplimientoEstado;
}

export interface KmlPolygon {
  name: string;
  points: [number, number][];
}

export interface SelectedStation {
  punto: string;
  lote: string;
  matriz: string;
}
