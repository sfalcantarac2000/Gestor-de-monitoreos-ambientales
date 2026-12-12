"use client";

import type { MonitoreoRecord, SelectedStation } from "@/types/monitoreo";

interface ReportPanelProps {
  station: SelectedStation | null;
  records: MonitoreoRecord[];
  multipleLotesWarning: { punto: string; lotes: string[] } | null;
}

export function ReportPanel({
  station,
  records,
  multipleLotesWarning,
}: ReportPanelProps) {
  if (multipleLotesWarning) {
    return (
      <div className="bg-white border border-[#cbd5e1] rounded-[10px] p-10 text-center h-full min-h-[420px] flex flex-col items-center justify-center shadow-xs">
        <div className="w-12 h-12 rounded-xl bg-[#e0f2fe] flex items-center justify-center mb-3">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0284c7"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>
        <div className="text-[14px] font-bold text-[#0f172a] mb-2">
          Punto{" "}
          <code className="bg-[#0f172a] text-white px-2 py-0.5 rounded text-[12px] font-mono">
            {multipleLotesWarning.punto}
          </code>{" "}
          presente en varios lotes
        </div>
        <div className="text-[12px] text-[#64748b] leading-relaxed max-w-[400px]">
          Existe de forma independiente en los lotes:{" "}
          <span className="inline-flex flex-wrap gap-1 justify-center mt-1">
            {multipleLotesWarning.lotes.map((l) => (
              <span
                key={l}
                className="bg-[#e0f2fe] text-[#0369a1] px-2 py-0.5 rounded font-bold"
              >
                {l}
              </span>
            ))}
          </span>
          <p className="mt-3">
            Haga clic en el marcador deseado en el mapa o elija el{" "}
            <strong>Lote</strong> en la barra superior.
          </p>
        </div>
      </div>
    );
  }

  if (!station) {
    return (
      <div className="bg-white border border-[#cbd5e1] rounded-[10px] p-10 text-center h-full min-h-[420px] flex flex-col items-center justify-center shadow-xs">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#f0fdf4] to-[#e0f2fe] border border-[#e2e8f0] flex items-center justify-center mb-3.5">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#059669"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
            <line x1="8" y1="2" x2="8" y2="18" />
            <line x1="16" y1="6" x2="16" y2="22" />
          </svg>
        </div>
        <div className="text-[14px] font-semibold text-[#1e293b]">
          Seleccione una estación en el mapa
        </div>
        <div className="text-[12px] text-[#64748b] mt-1 max-w-[320px]">
          Haga clic sobre cualquier marcador o seleccione un punto en los filtros
          superiores para ver los resultados normativos.
        </div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="bg-white border border-[#cbd5e1] rounded-[10px] p-10 text-center h-full min-h-[420px] flex flex-col items-center justify-center shadow-xs">
        <div className="w-12 h-12 rounded-xl bg-[#fef3c7] flex items-center justify-center mb-3">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#d97706"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <div className="text-[13.5px] font-bold text-[#334155]">
          No se encontraron parámetros
        </div>
        <div className="text-[11.5px] text-[#94a3b8] mt-1">
          Ajuste los filtros e intente nuevamente
        </div>
      </div>
    );
  }

  const totalParams = records.length;
  const cumpleCount = records.filter((r) => r.cumplimiento === "Cumple").length;
  const noCumpleCount = records.filter((r) => r.cumplimiento === "No cumple").length;
  const naCount = records.filter((r) => r.cumplimiento === "No aplica").length;
  const regulados = cumpleCount + noCumpleCount;

  const footerDotColor =
    noCumpleCount > 0 ? "#ef4444" : regulados > 0 ? "#10b981" : "#94a3b8";
  const footerTextColor =
    noCumpleCount > 0 ? "#b91c1c" : regulados > 0 ? "#202124" : "#5f6368";
  const footerText =
    noCumpleCount > 0
      ? `${noCumpleCount}/${regulados} parámetros regulados NO conformes con la normativa`
      : regulados > 0
      ? `${cumpleCount}/${regulados} parámetros regulados conformes con la normativa`
      : "Sin parámetros regulados evaluados";

  return (
    <div className="bg-white border border-[#dadce0] rounded-[10px] overflow-hidden shadow-[0_1px_4px_rgba(60,64,67,0.08)] flex flex-col h-full min-h-[420px]">
      {/* Header de tarjeta */}
      <div className="px-4 py-3 bg-white border-b border-[#e0e3e7] flex items-center justify-between gap-2.5 flex-wrap shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#e8f5e9] border border-[#c8e6c9] flex items-center justify-center shrink-0">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0d3b2e"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-[#0d3b2e] text-white font-mono font-semibold text-[11.5px] px-2 py-0.5 rounded-[5px] tracking-[0.04em]">
                {station.punto}
              </span>
              <span className="text-[13.5px] font-semibold text-[#202124]">
                {station.matriz}
              </span>
            </div>
            <div className="text-[11px] text-[#5f6368] mt-0.5">
              Lote <strong className="text-[#0d3b2e]">{station.lote}</strong> ·{" "}
              {totalParams} registros
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {cumpleCount > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]">
              ● {cumpleCount} Cumple
            </span>
          )}
          {noCumpleCount > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#fef2f2] text-[#b91c1c] border border-[#fecaca]">
              ● {noCumpleCount} No cumple
            </span>
          )}
          {naCount > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#f8fafc] text-[#64748b] border border-[#e2e8f0]">
              {naCount} N.A.
            </span>
          )}
        </div>
      </div>

      {/* Tabla scrolleable */}
      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[#f8fafc] border-b border-[#e2e8f0]">
              <th className="px-2.5 py-2 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#64748b] text-left">
                Año
              </th>
              <th className="px-2.5 py-2 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#64748b] text-left">
                Periodo
              </th>
              <th className="px-2.5 py-2 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#64748b] text-left">
                Parámetro
              </th>
              <th className="px-2.5 py-2 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#64748b] text-left">
                Unidad
              </th>
              <th className="px-2.5 py-2 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#64748b] text-right">
                Estándar
              </th>
              <th className="px-2.5 py-2 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#64748b] text-right">
                Valor
              </th>
              <th className="px-3 py-2 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#64748b] text-center">
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {records.map((row) => {
              const periodoDisp =
                row.dia && row.dia !== "-"
                  ? `${row.periodo} (Día ${row.dia})`
                  : row.periodo;

              const pillClasses =
                row.cumplimiento === "Cumple"
                  ? "bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]"
                  : row.cumplimiento === "No cumple"
                  ? "bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]"
                  : "bg-[#f8fafc] text-[#64748b] border-[#e2e8f0]";

              const dotColor =
                row.cumplimiento === "Cumple"
                  ? "#10b981"
                  : row.cumplimiento === "No cumple"
                  ? "#ef4444"
                  : "#94a3b8";

              return (
                <tr
                  key={row.id}
                  className="border-b border-[#f1f3f4] hover:bg-[#f8f9fa] transition-colors"
                >
                  <td className="px-2.5 py-2 font-mono font-medium text-[11px] text-[#5f6368] whitespace-nowrap">
                    {row.anio}
                  </td>
                  <td className="px-2.5 py-2 text-[11px] text-[#5f6368] whitespace-nowrap">
                    {periodoDisp}
                  </td>
                  <td className="px-2.5 py-2 text-[11.5px] font-medium text-[#202124]">
                    {row.parametro}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-[10.5px] text-[#5f6368] whitespace-nowrap">
                    {row.unidad}
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono text-[11px] text-[#5f6368] whitespace-nowrap">
                    {row.estandarDisplay}
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono text-[11.5px] font-semibold text-[#202124] whitespace-nowrap">
                    {row.valorDisplay}
                  </td>
                  <td className="px-3 py-2 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${pillClasses}`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full inline-block"
                        style={{ backgroundColor: dotColor }}
                      />
                      {row.cumplimiento}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer de resumen */}
      <div className="px-4 py-2 bg-[#f8fafc] border-t border-[#e2e8f0] flex items-center gap-2 shrink-0">
        <span
          className="w-2 h-2 rounded-full inline-block"
          style={{
            backgroundColor: footerDotColor,
            boxShadow: `0 0 0 3px ${footerDotColor}28`,
          }}
        />
        <span
          className="text-[11.5px] font-semibold"
          style={{ color: footerTextColor }}
        >
          {footerText}
        </span>
      </div>
    </div>
  );
}
