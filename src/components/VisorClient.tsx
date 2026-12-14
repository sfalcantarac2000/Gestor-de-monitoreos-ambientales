"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { FilterBar } from "@/components/FilterBar";
import { ReportPanel } from "@/components/ReportPanel";
import { fetchKmlPolygons } from "@/lib/kml";
import { fetchAllMonitoreos } from "@/lib/monitoreoService";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { SessionUser } from "@/lib/auth";
import type { KmlPolygon, MonitoreoRecord, SelectedStation } from "@/types/monitoreo";

interface VisorClientProps {
  user?: SessionUser | null;
  onLogout?: () => void;
  isLoggingOut?: boolean;
}

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[420px] rounded-[10px] border border-[#dadce0] bg-white flex items-center justify-center text-[12px] text-[#5f6368]">
      Cargando mapa satelital...
    </div>
  ),
});

export function VisorClient({
  user,
  onLogout,
  isLoggingOut = false,
}: VisorClientProps) {
  const [records, setRecords] = useState<MonitoreoRecord[]>([]);
  const [polygons, setPolygons] = useState<KmlPolygon[]>([]);
  const [status, setStatus] = useState<"loading" | "connected" | "unconfigured" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filtros
  const [mostrar, setMostrar] = useState(true);
  const [aniosSel, setAniosSel] = useState<string[]>([]);
  const [loteSel, setLoteSel] = useState("");
  const [matrizSel, setMatrizSel] = useState("");
  const [puntoSel, setPuntoSel] = useState("");
  const [selectedStation, setSelectedStation] = useState<SelectedStation | null>(null);

  const loadData = useCallback(async () => {
    setIsRefreshing(true);
    setErrorMessage(null);

    if (!isSupabaseConfigured()) {
      setStatus("unconfigured");
      setIsRefreshing(false);
      return;
    }

    try {
      setStatus("loading");
      const [rows, kmlPolys] = await Promise.all([
        fetchAllMonitoreos(),
        fetchKmlPolygons("/PERIMETROS.kml"),
      ]);
      setRecords(rows);
      setPolygons(kmlPolys);
      setStatus("connected");

      const years = Array.from(new Set(rows.map((r) => r.anio).filter((a) => a && a !== "-"))).sort();
      setAniosSel((prev) => {
        if (prev.length > 0) return prev.filter((a) => years.includes(a));
        if (years.includes("2026")) return ["2026"];
        return years.length > 0 ? [years[years.length - 1]] : [];
      });
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Error desconocido al conectar con Supabase.");
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Opciones en cascada
  const aniosDisponibles = useMemo(
    () => Array.from(new Set(records.map((r) => r.anio).filter((a) => a && a !== "-"))).sort(),
    [records]
  );

  const lotesDisponibles = useMemo(() => {
    if (aniosSel.length === 0) return [];
    const subset = records.filter((r) => aniosSel.includes(r.anio));
    return Array.from(new Set(subset.map((r) => r.lote).filter((l) => l && l !== "-"))).sort();
  }, [records, aniosSel]);

  const matricesDisponibles = useMemo(() => {
    if (aniosSel.length === 0) return [];
    const subset = records.filter(
      (r) => aniosSel.includes(r.anio) && (!loteSel || r.lote === loteSel)
    );
    return Array.from(new Set(subset.map((r) => r.matriz).filter((m) => m && m !== "-"))).sort();
  }, [records, aniosSel, loteSel]);

  const puntosDisponibles = useMemo(() => {
    if (aniosSel.length === 0) return [];
    const subset = records.filter(
      (r) =>
        aniosSel.includes(r.anio) &&
        (!loteSel || r.lote === loteSel) &&
        (!matrizSel || r.matriz === matrizSel)
    );
    return Array.from(new Set(subset.map((r) => r.punto).filter((p) => p && p !== "-"))).sort();
  }, [records, aniosSel, loteSel, matrizSel]);

  // Limpiar selecciones huérfanas si cambian filtros padre
  useEffect(() => {
    if (loteSel && !lotesDisponibles.includes(loteSel)) setLoteSel("");
  }, [loteSel, lotesDisponibles]);

  useEffect(() => {
    if (matrizSel && !matricesDisponibles.includes(matrizSel)) setMatrizSel("");
  }, [matrizSel, matricesDisponibles]);

  useEffect(() => {
    if (puntoSel && !puntosDisponibles.includes(puntoSel)) setPuntoSel("");
  }, [puntoSel, puntosDisponibles]);

  // Registros filtrados
  const filteredRecords = useMemo(() => {
    if (!mostrar || aniosSel.length === 0) return [];
    return records.filter(
      (r) =>
        aniosSel.includes(r.anio) &&
        (!loteSel || r.lote === loteSel) &&
        (!matrizSel || r.matriz === matrizSel) &&
        (!puntoSel || r.punto === puntoSel)
    );
  }, [records, mostrar, aniosSel, loteSel, matrizSel, puntoSel]);

  // Puntos únicos para el mapa (por Lote + Matriz + Punto)
  const uniquePoints = useMemo(() => {
    const map = new Map<string, MonitoreoRecord>();
    for (const r of filteredRecords) {
      const key = `${r.lote}||${r.matriz}||${r.punto}`;
      if (!map.has(key)) {
        map.set(key, r);
      }
    }
    return Array.from(map.values());
  }, [filteredRecords]);

  // Resolver estación activa y advertencia de múltiples lotes
  const { activeStation, multipleLotesWarning } = useMemo(() => {
    if (puntoSel) {
      const matching = uniquePoints.filter((u) => u.punto === puntoSel);
      if (loteSel) {
        const hit = matching.find((u) => u.lote === loteSel);
        if (hit) {
          return {
            activeStation: { punto: hit.punto, lote: hit.lote, matriz: hit.matriz },
            multipleLotesWarning: null,
          };
        }
      } else {
        const lotes = Array.from(new Set(matching.map((u) => u.lote)));
        if (lotes.length === 1 && matching[0]) {
          return {
            activeStation: {
              punto: matching[0].punto,
              lote: matching[0].lote,
              matriz: matching[0].matriz,
            },
            multipleLotesWarning: null,
          };
        }
        if (lotes.length > 1) {
          return {
            activeStation: null,
            multipleLotesWarning: { punto: puntoSel, lotes },
          };
        }
      }
    }

    if (selectedStation) {
      const stillValid = uniquePoints.some(
        (u) =>
          u.punto === selectedStation.punto &&
          u.lote === selectedStation.lote &&
          u.matriz === selectedStation.matriz
      );
      if (stillValid) {
        return { activeStation: selectedStation, multipleLotesWarning: null };
      }
    }

    return { activeStation: null, multipleLotesWarning: null };
  }, [puntoSel, loteSel, uniquePoints, selectedStation]);

  // Registros para el panel derecho
  const stationRecords = useMemo(() => {
    if (!activeStation) return [];
    return filteredRecords.filter(
      (r) =>
        r.punto === activeStation.punto &&
        r.lote === activeStation.lote &&
        r.matriz === activeStation.matriz
    );
  }, [filteredRecords, activeStation]);

  const handleLimpiar = () => {
    setMostrar(true);
    setAniosSel(aniosDisponibles.includes("2026") ? ["2026"] : aniosDisponibles.slice(-1));
    setLoteSel("");
    setMatrizSel("");
    setPuntoSel("");
    setSelectedStation(null);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#f8f9fa] overflow-hidden">
      <Header
        status={status}
        recordCount={records.length}
        onRefresh={loadData}
        isRefreshing={isRefreshing}
        user={user}
        onLogout={onLogout}
        isLoggingOut={isLoggingOut}
      />

      <FilterBar
        aniosDisponibles={aniosDisponibles}
        aniosSel={aniosSel}
        onAniosChange={setAniosSel}
        lotesDisponibles={lotesDisponibles}
        loteSel={loteSel}
        onLoteChange={setLoteSel}
        matricesDisponibles={matricesDisponibles}
        matrizSel={matrizSel}
        onMatrizChange={setMatrizSel}
        puntosDisponibles={puntosDisponibles}
        puntoSel={puntoSel}
        onPuntoChange={setPuntoSel}
        onMostrar={() => setMostrar(true)}
        onLimpiar={handleLimpiar}
      />

      {status === "unconfigured" && (
        <div className="mx-3 mt-2 p-3 rounded-lg bg-[#fffbeb] border border-[#fde68a] text-[#92400e] text-[12px]">
          <strong>Falta configurar Supabase:</strong> agrega las variables{" "}
          <code className="bg-[#fef3c7] px-1.5 py-0.5 rounded font-mono text-[11px]">
            NEXT_PUBLIC_SUPABASE_URL
          </code>{" "}
          y{" "}
          <code className="bg-[#fef3c7] px-1.5 py-0.5 rounded font-mono text-[11px]">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>{" "}
          en tu archivo <code className="font-mono">.env.local</code> (en tu PC) o en{" "}
          <strong>Environment Variables</strong> de Vercel.
        </div>
      )}

      {status === "error" && errorMessage && (
        <div className="mx-3 mt-2 p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[12px]">
          <strong>Error de conexión:</strong> {errorMessage}
        </div>
      )}

      <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-2.5 p-2.5">
        <div className="min-h-0 h-full">
          <MapView
            polygons={polygons}
            uniquePoints={uniquePoints}
            loteSel={loteSel}
            selectedStation={activeStation}
            onSelectStation={setSelectedStation}
          />
        </div>

        <div className="min-h-0 h-full">
          <ReportPanel
            station={activeStation}
            records={stationRecords}
            multipleLotesWarning={multipleLotesWarning}
          />
        </div>
      </main>
    </div>
  );
}
