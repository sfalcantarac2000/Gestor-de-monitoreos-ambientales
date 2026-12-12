# Gestor de Monitoreos Ambientales – MAC 01 (Web)

Aplicación web interactiva construida con **Next.js (React + TypeScript)**, **Leaflet** y **Supabase** para la visualización geoespacial y evaluación de cumplimiento normativo de estaciones de monitoreo ambiental.

## Estructura del proyecto

- `public/PERIMETROS.kml`: Polígonos KML de los lotes.
- `src/app/`: Rutas y estilos globales de Next.js.
- `src/components/`: Barra superior (`Header`), filtros (`FilterBar`), mapa satelital (`MapView`) y tabla de resultados (`ReportPanel`).
- `src/lib/`: Cliente de Supabase, lectura paginada de datos, conversión UTM `EPSG:32717` → WGS84, parser KML y motor de evaluación normativa.
- `src/types/`: Tipos TypeScript de monitoreos y polígonos.

## Variables de entorno

Copia `.env.example` como `.env.local` para ejecutar localmente, o configúralas en **Vercel → Settings → Environment Variables**:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SUPABASE_TABLE` (por defecto: `monitoreos`)

## Ejecución local

```bash
npm install
npm run dev
```
