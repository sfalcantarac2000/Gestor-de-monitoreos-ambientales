"use client";

interface HeaderProps {
  status: "loading" | "connected" | "unconfigured" | "error";
  recordCount: number;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function Header({
  status,
  recordCount,
  onRefresh,
  isRefreshing,
}: HeaderProps) {
  const dotColor =
    status === "connected"
      ? "#34d399"
      : status === "loading"
      ? "#fbbf24"
      : "#f87171";

  const statusLabel =
    status === "connected"
      ? "conectada"
      : status === "loading"
      ? "cargando..."
      : status === "unconfigured"
      ? "sin configurar"
      : "con error";

  return (
    <header className="w-full h-9 bg-[#0d3b2e] px-4 flex items-center justify-between shadow-sm shrink-0">
      <div className="flex items-center gap-3.5">
        <div className="flex items-center gap-2.5">
          <span className="text-[14px] font-semibold text-white tracking-[-0.01em] leading-none">
            Gestor de Monitoreos
          </span>
          <span className="px-2 py-0.5 text-[9px] uppercase font-semibold tracking-[0.06em] bg-white/12 text-white/90 rounded-full border border-white/20 leading-tight">
            WEB · MAC 01
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 pl-3.5 border-l border-white/20">
          <span
            className="w-1.5 h-1.5 rounded-full inline-block"
            style={{ backgroundColor: dotColor }}
          />
          <span className="text-[11px] text-white/80 leading-none">
            Supabase <strong className="text-white font-medium">{statusLabel}</strong>
            {status === "connected" && recordCount > 0 ? (
              <span className="text-white/60 ml-1">({recordCount.toLocaleString("es-PE")} reg.)</span>
            ) : null}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        title="Recargar datos desde Supabase"
        className="text-[11px] font-medium text-white/90 hover:text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-md px-2.5 h-6 flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
      >
        <span className={isRefreshing ? "animate-spin inline-block" : "inline-block"}>↻</span>
        <span>Actualizar</span>
      </button>
    </header>
  );
}
