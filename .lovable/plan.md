
## Problema

En `/map`, al abrir una ruta (especialmente vía "Explorar ruta literaria" desde `/story/:id`), Leaflet sólo renderiza un fragmento de tiles y la polyline + paradas no son visibles. Es el clásico bug de Leaflet cuando el contenedor cambia de tamaño/layout después del `init`: el mapa no llama a `invalidateSize()` y los tiles no se piden. Además, hoy hacemos `flyTo` sólo al punto del libro, sin ajustar el zoom para que entren todas las paradas de la ruta.

## Cambios (todo en `src/pages/MapPage.tsx`)

### 1. Forzar `invalidateSize` cuando cambia el layout
Crear un pequeño componente `MapResizer` que use `useMap()` y dispare `map.invalidateSize()`:
- Al montar (con un `setTimeout(..., 0)` y otro a 250ms por seguridad tras animaciones).
- Cuando cambien las props `panelOpen` (hay `RouteStopsPanel` abierto) y `cardOpen` (tarjeta de historia abierta), para reajustar tras la animación del panel lateral / tarjeta inferior.
- Registrar un `ResizeObserver` sobre el contenedor del mapa para cubrir cambios de viewport en general; limpiar en cleanup.

### 2. Ajustar la vista a la ruta completa
Reemplazar el comportamiento actual de `FlyToStory` cuando hay `bookRoute` activo:
- Nuevo helper `FitRouteBounds` que, cuando `bookRoute` cambia y tiene ≥2 puntos, calcula `L.latLngBounds(points)` y hace `map.fitBounds(bounds, { padding: [80, 80], maxZoom: 15, duration: 0.8 })` (usando `flyToBounds` si está disponible).
- Si sólo hay 1 punto (sólo libro), mantener el `flyTo` actual al libro.
- En el `useEffect` del `autoRouteStoryId`, dejar de setear `flyTo` manualmente cuando se va a generar ruta — el fit bounds tomará el control al llegar `bookRoute`. Sí mantener `setSelected(story)`.

### 3. Asegurar tamaño del contenedor
Verificar que el `<MapContainer>` siga teniendo `h-full w-full` y que su padre (`<main>`) tenga altura definida (`h-screen`). Ya es así, pero añadir `style={{ height: "100dvh" }}` al `<main>` como fallback para móviles donde `h-screen` puede dar 0 antes del primer paint.

## Fuera de alcance
- No tocar `generate-book-route`, los datos de `landmarks`/`stories`, ni el diseño del panel/tarjeta.
- No cambiar el comportamiento sin ruta activa (clic individual sobre un marcador sigue haciendo `flyTo` al libro).

## Detalles técnicos
- `MapResizer` y `FitRouteBounds` son componentes hijos de `<MapContainer>` que usan `useMap()`; no requieren refs externos.
- `invalidateSize` se llama también justo después de `setBookRoute(...)` mediante el cambio de la prop `panelOpen`.
- La polyline y los markers ya están conectados a `bookRoute.points`; el bug visual es sólo el tamaño del mapa, no los datos.
