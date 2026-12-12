import type { CumplimientoEstado } from "@/types/monitoreo";

const EMPTY_TOKENS = new Set(["", "-", "nan", "none", "null", "undefined", "<na>"]);

export function cleanCell(val: unknown): string {
  if (val === null || val === undefined) return "-";
  const s = String(val).trim();
  if (EMPTY_TOKENS.has(s.toLowerCase())) return "-";
  return s;
}

export function formatEstandar(
  estandarTextual: string,
  estandarLogico: string,
  estandarNumerico: string
): string {
  const txt = estandarTextual.trim();
  const log = estandarLogico.trim();
  const num = estandarNumerico.trim();

  if (txt && !EMPTY_TOKENS.has(txt.toLowerCase())) return txt;
  if (log === "[]") {
    return !EMPTY_TOKENS.has(num.toLowerCase()) ? num : "-";
  }
  if (["<", "<=", ">", ">="].includes(log)) {
    return !EMPTY_TOKENS.has(num.toLowerCase()) ? `${log} ${num}` : log;
  }
  if (!EMPTY_TOKENS.has(num.toLowerCase())) return num;
  return "-";
}

export function formatValor(
  valorTextual: string,
  valorLogico: string,
  valorNumerico: string
): string {
  const txt = valorTextual.trim();
  const log = valorLogico.trim();
  const num = valorNumerico.trim();

  if (txt && !EMPTY_TOKENS.has(txt.toLowerCase())) return txt;
  if (["<", ">", "<=", ">="].includes(log)) {
    return !EMPTY_TOKENS.has(num.toLowerCase()) ? `${log}${num}` : log;
  }
  if (!EMPTY_TOKENS.has(num.toLowerCase())) return num;
  return "-";
}

export function evaluarCumplimiento(params: {
  estandarTextual: string;
  estandarLogico: string;
  estandarNumerico: string;
  valorTextual: string;
  valorLogico: string;
  valorNumerico: string;
  parametro: string;
  matriz: string;
}): CumplimientoEstado {
  try {
    const estLog = params.estandarLogico.trim();
    const estNum = params.estandarNumerico.trim();
    const estTxt = params.estandarTextual.trim();

    const valLog = params.valorLogico.trim();
    const valNum = params.valorNumerico.trim();
    const valTxt = params.valorTextual.trim();

    const param = params.parametro.trim().toLowerCase();
    const matriz = params.matriz.trim().toLowerCase();

    // 1. Estados textuales informativos o no monitoreados
    const valTxtUpper = valTxt.toUpperCase();
    if (
      ["INACTIVO", "INFORMATIVO", "NO SE MONITOREO", "NO SE MONITOREÓ"].some((s) =>
        valTxtUpper.includes(s)
      )
    ) {
      return "No aplica";
    }

    // 2. Casos cualitativos (ej. Aceptable)
    if (estTxt.toLowerCase() === "aceptable") {
      if (valTxt.toLowerCase() === "aceptable") return "Cumple";
      if (EMPTY_TOKENS.has(valTxt.toLowerCase())) return "No aplica";
      return "No cumple";
    }

    // 3. Estándar textual No aplica o sin estándar
    if (["no aplica", "n/a", "na"].includes(estTxt.toLowerCase())) {
      return "No aplica";
    }

    if (
      EMPTY_TOKENS.has(estLog.toLowerCase()) &&
      EMPTY_TOKENS.has(estNum.toLowerCase())
    ) {
      return "No aplica";
    }

    if (
      EMPTY_TOKENS.has(valLog.toLowerCase()) &&
      EMPTY_TOKENS.has(valNum.toLowerCase())
    ) {
      return "No aplica";
    }

    // Regla específica: Parámetros microbiológicos en Agua Potable (ausencia)
    const bacterias = ["coliformes", "e. coli", "escherichia coli", "helmintos", "virus"];
    if (matriz === "agua potable" && bacterias.some((b) => param.includes(b))) {
      if (valLog === "<" && ["1", "1.0", "1.8", "0"].includes(valNum)) {
        return "Cumple";
      }
    }

    // 4. Evaluación de intervalo en estándar (ej. pH 6.5-8.5)
    if (estLog === "[]" || estNum.includes("-")) {
      const m = estNum.match(/^([\d.]+)\s*-\s*([\d.]+)$/);
      if (m) {
        const minVal = parseFloat(m[1]);
        const maxVal = parseFloat(m[2]);
        const v = parseFloat(valNum.replace(",", "."));
        if (Number.isNaN(v)) return "No aplica";
        return v >= minVal && v <= maxVal ? "Cumple" : "No cumple";
      }
    }

    // 5. Evaluación numérica para límites (<, <=, >, >=)
    const estClean = estNum.replace(",", ".").replace(/[^\d.]/g, "");
    const valClean = valNum.replace(",", ".").replace(/[^\d.]/g, "");
    if (!estClean || !valClean) return "No aplica";

    const estVal = parseFloat(estClean);
    const v = parseFloat(valClean);
    if (Number.isNaN(estVal) || Number.isNaN(v)) return "No aplica";

    if (estLog === "<" || estLog === "<=") {
      if (valLog === "<") return v <= estVal ? "Cumple" : "No cumple";
      if (["=", "-", ""].includes(valLog)) return v <= estVal ? "Cumple" : "No cumple";
      if (valLog === ">") return v < estVal ? "Cumple" : "No cumple";
    } else if (estLog === ">" || estLog === ">=") {
      if (["=", "-", ""].includes(valLog)) {
        return (estLog === ">=" ? v >= estVal : v > estVal) ? "Cumple" : "No cumple";
      }
      if (valLog === ">") return v >= estVal ? "Cumple" : "No cumple";
      if (valLog === "<") {
        return (estLog === ">=" ? v > estVal : v >= estVal) ? "Cumple" : "No cumple";
      }
    }

    return v <= estVal ? "Cumple" : "No cumple";
  } catch {
    return "No aplica";
  }
}
