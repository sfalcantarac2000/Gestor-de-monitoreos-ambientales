import proj4 from "proj4";
import { getSupabaseClient, SUPABASE_TABLE } from "@/lib/supabase";
import {
  cleanCell,
  evaluarCumplimiento,
  formatEstandar,
  formatValor,
} from "@/lib/compliance";
import type { MonitoreoRecord } from "@/types/monitoreo";

// UTM Zona 17 Sur (EPSG:32717) -> WGS84 (EPSG:4326)
const UTM_17S = "+proj=utm +zone=17 +south +datum=WGS84 +units=m +no_defs";
const WGS84 = "EPSG:4326";

function normalizeKey(key: string): string {
  return key
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function normalizeRowKeys(raw: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    out[normalizeKey(k)] = v;
  }
  return out;
}

function pick(row: Record<string, unknown>, candidates: string[]): unknown {
  for (const key of candidates) {
    if (key in row && row[key] !== undefined) {
      return row[key];
    }
  }
  return undefined;
}

function toLatLon(este: number | null, norte: number | null): { lat: number | null; lon: number | null } {
  if (este === null || norte === null || Number.isNaN(este) || Number.isNaN(norte)) {
    return { lat: null, lon: null };
  }
  try {
    const [lon, lat] = proj4(UTM_17S, WGS84, [este, norte]);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      return { lat, lon };
    }
  } catch {
    // Coordenada fuera de rango
  }
  return { lat: null, lon: null };
}

function mapRawRow(raw: Record<string, unknown>, fallbackId: number): MonitoreoRecord {
  const r = normalizeRowKeys(raw);

  const idRaw = Number(pick(r, ["id"]));
  const id = Number.isFinite(idRaw) && idRaw > 0 ? idRaw : fallbackId;

  const lote = cleanCell(pick(r, ["lote", "lot"]));
  let matriz = cleanCell(pick(r, ["matriz", "matrix"]));
  if (matriz.toLowerCase() === "agua superficial") {
    matriz = "Agua Superficial";
  }

  const punto = cleanCell(pick(r, ["punto", "point"]));

  const esteNum = Number(
    String(pick(r, ["coordenada_este", "este", "east_coordinate", "east"]) ?? "").replace(",", ".")
  );
  const norteNum = Number(
    String(
      pick(r, ["coordenada_norte", "norte", "north_coordinate", "west_coordinate", "north"]) ?? ""
    ).replace(",", ".")
  );
  const este = Number.isFinite(esteNum) && esteNum !== 0 ? esteNum : null;
  const norte = Number.isFinite(norteNum) && norteNum !== 0 ? norteNum : null;
  const { lat, lon } = toLatLon(este, norte);

  const rawParam = cleanCell(pick(r, ["parametro", "parameter"]));
  const parametro = rawParam
    .replace(/(\w)[\r\n]+(\w)/g, "$1-$2")
    .replace(/\s+/g, " ")
    .trim();

  const unidad = cleanCell(pick(r, ["unidad", "unit"]));
  const estandarTextual = cleanCell(pick(r, ["estandar_textual", "textual_standard"]));
  const estandarLogico = cleanCell(pick(r, ["estandar_logico", "logical_standard"]));
  const estandarNumerico = cleanCell(
    pick(r, ["estandar_numerico", "estandar", "numerical_standard", "numeric_standard"])
  );

  const frecuencia = cleanCell(pick(r, ["frecuencia", "frecuency", "frequency"]));
  const anio = cleanCell(pick(r, ["anio", "ano", "year"]));
  const periodo = cleanCell(pick(r, ["periodo", "period"]));
  const dia = cleanCell(pick(r, ["periodo_dia", "dia", "period_day"]));

  const valorTextual = cleanCell(pick(r, ["valor_textual", "valo_textual", "textual_value"]));
  const valorLogico = cleanCell(pick(r, ["valor_logico", "logical_value"]));
  const valorNumerico = cleanCell(
    pick(r, ["valor_numerico", "valor", "numerical_value", "numeric_value"])
  );

  const estandarDisplay = formatEstandar(estandarTextual, estandarLogico, estandarNumerico);
  const valorDisplay = formatValor(valorTextual, valorLogico, valorNumerico);

  const cumplimiento = evaluarCumplimiento({
    estandarTextual,
    estandarLogico,
    estandarNumerico,
    valorTextual,
    valorLogico,
    valorNumerico,
    parametro,
    matriz,
  });

  return {
    id,
    lote,
    matriz,
    punto,
    este,
    norte,
    lat,
    lon,
    parametro,
    unidad,
    estandarTextual,
    estandarLogico,
    estandarNumerico,
    estandarDisplay,
    frecuencia,
    anio,
    periodo,
    dia,
    valorTextual,
    valorLogico,
    valorNumerico,
    valorDisplay,
    cumplimiento,
  };
}

/**
 * Descarga TODOS los registros de Supabase paginando en bloques de 1000 filas
 * (evita el límite por defecto de 1000 filas de PostgREST).
 */
export async function fetchAllMonitoreos(): Promise<MonitoreoRecord[]> {
  const supabase = getSupabaseClient();
  const pageSize = 1000;
  const allRows: Record<string, unknown>[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from(SUPABASE_TABLE)
      .select("*")
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(`Error leyendo tabla "${SUPABASE_TABLE}" en Supabase: ${error.message}`);
    }

    if (!data || data.length === 0) break;

    allRows.push(...(data as Record<string, unknown>[]));
    if (data.length < pageSize) break;
    from += pageSize;
  }

  return allRows.map((row, idx) => mapRawRow(row, idx + 1));
}
