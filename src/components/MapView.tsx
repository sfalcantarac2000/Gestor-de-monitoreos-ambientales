"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet.markercluster";
import { matchPolygonToLote } from "@/lib/kml";
import type { KmlPolygon, MonitoreoRecord, SelectedStation } from "@/types/monitoreo";

interface MapViewProps {
  polygons: KmlPolygon[];
  uniquePoints: MonitoreoRecord[];
  loteSel: string;
  selectedStation: SelectedStation | null;
  onSelectStation: (station: SelectedStation) => void;
}

const CIRCLE_SVG = `<svg width="24" height="24" xmlns="http://www.w3.org/2000/svg"><defs><filter id="g"><feGaussianBlur stdDeviation="1.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><circle cx="12" cy="12" r="9" fill="#0ea5e9" stroke="white" stroke-width="2.5" filter="url(#g)"/></svg>`;
const ICON_DATA_URL = `data:image/svg+xml;base64,${typeof window !== "undefined" ? btoa(CIRCLE_SVG) : ""}`;

export default function MapView({
  polygons,
  uniquePoints,
  loteSel,
  selectedStation,
  onSelectStation,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const polyLayerRef = useRef<L.LayerGroup | null>(null);
  const clusterLayerRef = useRef<L.MarkerClusterGroup | null>(null);
  const onSelectRef = useRef(onSelectStation);

  useEffect(() => {
    onSelectRef.current = onSelectStation;
  }, [onSelectStation]);

  // Inicializar mapa una sola vez
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [-6.22, -79.95],
      zoom: 10,
      zoomControl: true,
    });

    L.tileLayer("https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}", {
      attribution: "Google Satellite Hybrid",
      maxZoom: 20,
    }).addTo(map);

    const polyLayer = L.layerGroup().addTo(map);
    const clusterLayer = L.markerClusterGroup({
      maxClusterRadius: 30,
      spiderfyOnMaxZoom: true,
      spiderfyDistanceMultiplier: 1.6,
      zoomToBoundsOnClick: true,
    });
    map.addLayer(clusterLayer);

    const resizeWatermarks = () => {
      const zoom = map.getZoom();
      const size = Math.max(8, (zoom - 8) * 6);
      const els = containerRef.current?.querySelectorAll<HTMLElement>(".watermark-text");
      els?.forEach((el) => {
        el.style.fontSize = `${size}pt`;
      });
    };

    map.on("zoomend", resizeWatermarks);
    mapRef.current = map;
    polyLayerRef.current = polyLayer;
    clusterLayerRef.current = clusterLayer;

    return () => {
      map.off("zoomend", resizeWatermarks);
      map.remove();
      mapRef.current = null;
      polyLayerRef.current = null;
      clusterLayerRef.current = null;
    };
  }, []);

  // Dibujar polígonos KML y centrar cuando cambia el lote seleccionado
  useEffect(() => {
    const map = mapRef.current;
    const polyLayer = polyLayerRef.current;
    if (!map || !polyLayer) return;

    polyLayer.clearLayers();

    for (const poly of polygons) {
      const isSelected = Boolean(loteSel && matchPolygonToLote(loteSel, poly.name));
      const color = isSelected ? "#22c55e" : "#06b6d4";

      L.polygon(poly.points, {
        color,
        weight: isSelected ? 3 : 2,
        opacity: isSelected ? 0.9 : 0.5,
        fill: true,
        fillOpacity: isSelected ? 0.15 : 0.08,
      })
        .bindPopup(poly.name)
        .addTo(polyLayer);

      if (poly.points.length > 0) {
        const meanLat = poly.points.reduce((acc, p) => acc + p[0], 0) / poly.points.length;
        const meanLon = poly.points.reduce((acc, p) => acc + p[1], 0) / poly.points.length;
        const wmColor = isSelected ? "rgba(134, 239, 172, 0.95)" : "rgba(255,255,255,0.6)";
        const zoom = map.getZoom();
        const fontSize = Math.max(8, (zoom - 8) * 6);

        L.marker([meanLat, meanLon], {
          interactive: false,
          icon: L.divIcon({
            className: "",
            html: `<div class="watermark-text" style="font-family:'Segoe UI',sans-serif;font-size:${fontSize}pt;color:${wmColor};font-weight:900;text-align:center;white-space:nowrap;transform:translate(-50%,-50%);pointer-events:none;">${poly.name}</div>`,
          }),
        }).addTo(polyLayer);
      }
    }

    // Centrar mapa según lote seleccionado
    if (loteSel) {
      const matched = polygons.filter((p) => matchPolygonToLote(loteSel, p.name));
      if (matched.length > 0) {
        const allPts = matched.flatMap((p) => p.points);
        const lat = allPts.reduce((a, p) => a + p[0], 0) / allPts.length;
        const lon = allPts.reduce((a, p) => a + p[1], 0) / allPts.length;
        map.setView([lat, lon], loteSel.toUpperCase() === "ARV" ? 12 : 13);
      } else {
        const validPts = uniquePoints.filter((pt) => pt.lat !== null && pt.lon !== null);
        if (validPts.length > 0) {
          const lat = validPts.reduce((a, p) => a + (p.lat ?? 0), 0) / validPts.length;
          const lon = validPts.reduce((a, p) => a + (p.lon ?? 0), 0) / validPts.length;
          map.setView([lat, lon], 13);
        }
      }
    } else {
      map.setView([-6.22, -79.95], 10);
    }
  }, [polygons, loteSel, uniquePoints]);

  // Dibujar marcadores con cluster
  useEffect(() => {
    const clusterLayer = clusterLayerRef.current;
    if (!clusterLayer) return;

    clusterLayer.clearLayers();

    for (const row of uniquePoints) {
      if (row.lat === null || row.lon === null) continue;

      const isActive =
        selectedStation !== null &&
        selectedStation.punto === row.punto &&
        selectedStation.lote === row.lote &&
        selectedStation.matriz === row.matriz;

      const labelText = loteSel
        ? `${row.punto} (${row.matriz})`
        : `${row.punto} [${row.lote}] (${row.matriz})`;

      const popupHtml = `<div style="font-family:'Google Sans','Roboto',sans-serif;font-size:11px;line-height:1.4;color:#202124;min-width:140px;">
        <div style="font-weight:700;font-size:13px;color:#0284c7;margin-bottom:4px;">${row.punto}</div>
        <div><b>Lote:</b> <span style="color:#0369a1;font-weight:600;">${row.lote}</span></div>
        <div><b>Matriz:</b> <span style="color:#15803d;font-weight:600;">${row.matriz}</span></div>
      </div>`;

      const icon = L.icon({
        iconUrl: ICON_DATA_URL,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        className: isActive ? "marker-active-glow" : "",
      });

      const marker = L.marker([row.lat, row.lon], { icon })
        .bindTooltip(labelText, {
          permanent: false,
          direction: "right",
          className: "my-label",
        })
        .bindPopup(popupHtml, { maxWidth: 220 });

      marker.on("click", () => {
        onSelectRef.current({
          punto: row.punto,
          lote: row.lote,
          matriz: row.matriz,
        });
      });

      clusterLayer.addLayer(marker);
    }
  }, [uniquePoints, loteSel, selectedStation]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[420px] rounded-[10px] border border-[#dadce0] shadow-[0_1px_4px_rgba(60,64,67,0.08)] overflow-hidden"
    />
  );
}
