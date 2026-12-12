import type { KmlPolygon } from "@/types/monitoreo";

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Compara el nombre del lote seleccionado con el nombre del polígono KML.
 * Soporta coincidencias exactas, abreviaciones y sufijos (ej. 'B1' con 'B1-b').
 */
export function matchPolygonToLote(loteStr: string | null, polyName: string): boolean {
  if (!loteStr || !polyName) return false;
  const l = loteStr.trim().toLowerCase();
  const p = polyName.trim().toLowerCase();
  if (l === p) return true;
  const regex = new RegExp(`(^|[^a-z0-9])${escapeRegExp(l)}([^a-z0-9]|$)`);
  return regex.test(p);
}

/**
 * Carga y parsea el archivo KML público con los polígonos de los lotes.
 */
export async function fetchKmlPolygons(url = "/PERIMETROS.kml"): Promise<KmlPolygon[]> {
  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const xmlText = await res.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlText, "application/xml");

    const placemarks = Array.from(xml.getElementsByTagName("Placemark"));
    const polygons: KmlPolygon[] = [];

    for (const pm of placemarks) {
      const nameNode = pm.getElementsByTagName("name")[0];
      const coordsNode = pm.getElementsByTagName("coordinates")[0];
      if (!coordsNode?.textContent) continue;

      const name = nameNode?.textContent?.trim() || "Sin nombre";
      const points: [number, number][] = [];

      const tokens = coordsNode.textContent.trim().split(/\s+/);
      for (const token of tokens) {
        const parts = token.split(",");
        if (parts.length >= 2) {
          const lon = parseFloat(parts[0]);
          const lat = parseFloat(parts[1]);
          if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
            points.push([lat, lon]);
          }
        }
      }

      if (points.length > 0) {
        polygons.push({ name, points });
      }
    }

    return polygons;
  } catch (err) {
    console.warn("No se pudo cargar el archivo KML:", err);
    return [];
  }
}
