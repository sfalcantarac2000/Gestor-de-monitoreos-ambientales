"use client";

import { useEffect, useRef, useState } from "react";

interface FilterBarProps {
  aniosDisponibles: string[];
  aniosSel: string[];
  onAniosChange: (anios: string[]) => void;

  lotesDisponibles: string[];
  loteSel: string;
  onLoteChange: (lote: string) => void;

  matricesDisponibles: string[];
  matrizSel: string;
  onMatrizChange: (matriz: string) => void;

  puntosDisponibles: string[];
  puntoSel: string;
  onPuntoChange: (punto: string) => void;

  onMostrar: () => void;
  onLimpiar: () => void;
}

export function FilterBar({
  aniosDisponibles,
  aniosSel,
  onAniosChange,
  lotesDisponibles,
  loteSel,
  onLoteChange,
  matricesDisponibles,
  matrizSel,
  onMatrizChange,
  puntosDisponibles,
  puntoSel,
  onPuntoChange,
  onMostrar,
  onLimpiar,
}: FilterBarProps) {
  const [anioMenuOpen, setAnioMenuOpen] = useState(false);
  const anioRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (anioRef.current && !anioRef.current.contains(e.target as Node)) {
        setAnioMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleAnio = (anio: string) => {
    if (aniosSel.includes(anio)) {
      onAniosChange(aniosSel.filter((a) => a !== anio));
    } else {
      onAniosChange([...aniosSel, anio].sort());
    }
  };

  return (
    <div className="w-full bg-white border-b border-[#e0e3e7] shadow-[0_1px_2px_rgba(60,64,67,0.05)] px-3.5 py-1.5 flex flex-wrap items-center gap-2 shrink-0">
      {/* Multi-select Año */}
      <div ref={anioRef} className="relative min-w-[130px] max-w-[220px]">
        <div
          onClick={() => setAnioMenuOpen((v) => !v)}
          className="h-[26px] bg-[#f8f9fa] hover:bg-white border border-[#dadce0] hover:border-[#0d3b2e] rounded-md px-1.5 flex items-center justify-between gap-1 cursor-pointer transition"
        >
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {aniosSel.length === 0 ? (
              <span className="text-[11px] text-[#5f6368] px-1">Año</span>
            ) : (
              aniosSel.map((anio) => (
                <span
                  key={anio}
                  className="inline-flex items-center gap-1 h-[18px] px-1.5 rounded text-[10.5px] font-medium bg-[#0d3b2e] text-white shrink-0"
                >
                  {anio}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAnio(anio);
                    }}
                    className="text-white/80 hover:text-white leading-none cursor-pointer"
                    aria-label={`Quitar ${anio}`}
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>
          <span className="text-[10px] text-[#5f6368] pl-1">▾</span>
        </div>

        {anioMenuOpen && (
          <div className="absolute left-0 top-[30px] z-[1100] w-full min-w-[140px] bg-white border border-[#dadce0] rounded-md shadow-lg py-1 max-h-48 overflow-y-auto">
            {aniosDisponibles.length === 0 ? (
              <div className="px-2.5 py-1.5 text-[11px] text-[#5f6368]">Sin años</div>
            ) : (
              aniosDisponibles.map((anio) => {
                const checked = aniosSel.includes(anio);
                return (
                  <label
                    key={anio}
                    className="flex items-center gap-2 px-2.5 py-1 text-[11.5px] text-[#202124] hover:bg-[#f1f3f4] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAnio(anio)}
                      className="accent-[#0d3b2e] cursor-pointer"
                    />
                    <span>{anio}</span>
                  </label>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Select Lote */}
      <select
        value={loteSel}
        onChange={(e) => onLoteChange(e.target.value)}
        className="h-[26px] min-w-[105px] bg-[#f8f9fa] hover:bg-white focus:bg-white border border-[#dadce0] hover:border-[#0d3b2e] focus:border-[#0d3b2e] focus:outline-none rounded-md px-2 text-[11px] text-[#202124] transition cursor-pointer"
        aria-label="Filtrar por Lote"
      >
        <option value="">Lote</option>
        {lotesDisponibles.map((l) => (
          <option key={l} value={l}>
            {l}
          </option>
        ))}
      </select>

      {/* Select Matriz */}
      <select
        value={matrizSel}
        onChange={(e) => onMatrizChange(e.target.value)}
        className="h-[26px] min-w-[130px] max-w-[180px] bg-[#f8f9fa] hover:bg-white focus:bg-white border border-[#dadce0] hover:border-[#0d3b2e] focus:border-[#0d3b2e] focus:outline-none rounded-md px-2 text-[11px] text-[#202124] transition cursor-pointer"
        aria-label="Filtrar por Matriz"
      >
        <option value="">Matriz</option>
        {matricesDisponibles.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      {/* Select Punto */}
      <select
        value={puntoSel}
        onChange={(e) => onPuntoChange(e.target.value)}
        className="h-[26px] min-w-[120px] max-w-[170px] bg-[#f8f9fa] hover:bg-white focus:bg-white border border-[#dadce0] hover:border-[#0d3b2e] focus:border-[#0d3b2e] focus:outline-none rounded-md px-2 text-[11px] text-[#202124] transition cursor-pointer"
        aria-label="Filtrar por Punto"
      >
        <option value="">Punto</option>
        {puntosDisponibles.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>

      {/* Botón Mostrar puntos */}
      <button
        type="button"
        onClick={onMostrar}
        className="h-[26px] px-3 rounded-md bg-[#0d3b2e] hover:bg-[#145341] text-white text-[11px] font-medium shadow-xs transition cursor-pointer"
      >
        Mostrar puntos
      </button>

      {/* Botón Limpiar */}
      <button
        type="button"
        onClick={onLimpiar}
        className="h-[26px] px-2.5 rounded-md bg-white hover:bg-[#f8f9fa] text-[#3c4043] border border-[#dadce0] hover:border-[#bdc1c6] text-[11px] font-medium transition cursor-pointer"
      >
        ↻ Limpiar
      </button>
    </div>
  );
}
