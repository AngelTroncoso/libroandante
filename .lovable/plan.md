
## Objetivo

Cuando el usuario seleccione un libro/historia en el mapa, mostrar una **ruta visual con línea punteada** que conecte:
1. La ubicación principal del libro
2. Lugares mencionados en pasajes o citas del libro (generados por IA)
3. Estaciones de metro cercanas
4. Cafés literarios cercanos como puntos de descanso

La ruta debe permanecer visible incluso después de cerrar la tarjeta del libro, hasta que el usuario seleccione otro libro o limpie la ruta.

## Cómo funcionará

1. Usuario toca un marcador de libro en el mapa (ej: "El lugar sin límites")
2. Aparece la tarjeta del libro como ahora + un botón nuevo: **"Generar ruta del libro"**
3. Al pulsarlo, una edge function de IA (Gemini) devuelve 2-4 ubicaciones literarias mencionadas en el libro con coordenadas en Santiago
4. El frontend cruza esas coordenadas con un dataset local de metros y cafés literarios de Santiago para añadir paradas cercanas (radio ~500 m)
5. Se dibuja en el mapa una **polyline punteada dorada** que conecta: libro → lugares literarios → metro más cercano → café literario más cercano
6. Cada punto extra usa un marcador propio (📍 lugar, 🚇 metro, ☕ café)
7. Botón "Limpiar ruta" en la tarjeta para quitar la polyline

## Arquitectura técnica

### Nuevos archivos

| Archivo | Propósito |
|---|---|
| `supabase/functions/generate-book-route/index.ts` | Edge function: recibe título, autor, baseText y locationName del libro. Pide a Gemini un JSON con 2-4 lugares de Santiago mencionados en pasajes/citas, cada uno con `name`, `lat`, `lng`, `quote` (cita del libro que lo menciona) |
| `src/data/landmarks.ts` | Dataset local de ~15 estaciones de metro céntricas + ~10 cafés literarios de Santiago (Café Literario Parque Bustamante, Lastarria, Café del Opera, etc.) con lat/lng |
| `src/lib/geo.ts` | Helper `haversineDistance()` y `findNearest(point, list, maxKm)` |

### Archivos modificados

| Archivo | Cambio |
|---|---|
| `src/pages/MapPage.tsx` | Importar `Polyline` de react-leaflet. Estado nuevo: `bookRoute` con `{ storyId, points: Array<{lat, lng, type, label, quote?}> }`. Renderizar marcadores extra (metro/café/lugar) con iconos divIcon distintos. Renderizar `<Polyline positions={...} dashArray="8 8" color="hsl(38 92% 50%)" weight={3} />`. Botón en la tarjeta de libro: "Generar ruta literaria" / "Limpiar ruta" |
| `src/index.css` | Estilos para los nuevos marcadores `.landmark-marker.metro`, `.landmark-marker.cafe`, `.landmark-marker.literary` |
| `supabase/config.toml` | Registrar la nueva edge function (auto) |

### Flujo de datos

```text
Click marcador libro
   │
   ▼
Tarjeta libro + botón "Generar ruta literaria"
   │
   ▼
invoke('generate-book-route', { story })
   │
   ▼
Gemini devuelve JSON: [{ name, lat, lng, quote }, …]
   │
   ▼
Frontend: por cada punto literario,
  buscar metro más cercano (<800 m)
  buscar café literario más cercano (<800 m)
   │
   ▼
Polyline punteada dorada conecta todo en orden
Marcadores extra renderizados con iconos por tipo
```

### Modelo IA

- `google/gemini-2.5-flash` vía Lovable AI Gateway (ya configurado)
- Respuesta forzada a JSON estricto con `response_format: { type: "json_object" }`
- Prompt pedirá lugares **realmente mencionados** en el libro y descartará invenciones cuando no existan

### UX de fallback

- Si Gemini no devuelve lugares válidos → toast "No se encontraron lugares específicos en este libro" y solo se muestra metro+café cercanos a la ubicación principal
- Estado de carga con spinner en el botón
- La ruta persiste al cerrar la tarjeta; se limpia al seleccionar otro libro o pulsar "Limpiar ruta"

## Resumen de archivos

- **Crear**: `supabase/functions/generate-book-route/index.ts`, `src/data/landmarks.ts`, `src/lib/geo.ts`
- **Modificar**: `src/pages/MapPage.tsx`, `src/index.css`
