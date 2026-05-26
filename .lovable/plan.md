
## Objetivo

Desde `/story/:id` el usuario podrá pulsar un botón **"Explorar ruta literaria"** que lo lleva al mapa (`/map`), centra la vista en la ubicación del libro, abre la tarjeta de la historia y dispara automáticamente la generación de la ruta (mismo flujo que hoy se activa con el botón "Generar ruta literaria" dentro del mapa). Así la ruta propuesta siempre concuerda con el libro seleccionado.

## Cambios

### 1. `src/pages/StoryDetailPage.tsx`
- Añadir un botón nuevo bajo los actuales ("Hablar con personaje" / audio), con el ícono `Route` de lucide y estilo coherente (borde dorado, similar al CTA secundario del mapa).
- Al hacer click: `navigate('/map', { state: { autoRouteStoryId: story.id } })`.

### 2. `src/pages/MapPage.tsx`
- Leer `location.state?.autoRouteStoryId` con `useLocation`.
- En un `useEffect` (una sola vez por id): buscar la historia en `stories`, hacer `setSelected(story)`, `setFlyTo({lat,lng})` y llamar a `generateRoute(story)`.
- Limpiar el `state` del history (`navigate(location.pathname, { replace: true, state: {} })`) tras dispararlo para que no se re-ejecute al cambiar de tab.

## Fuera de alcance
- No se cambia la lógica de `generate-book-route` ni los datos.
- No se modifica `BookCover`, `BottomNav`, ni el diseño general.
- No se cambia el flujo manual existente dentro del mapa.

## Detalles técnicos
- Se usa `react-router-dom` `useLocation` (ya está en deps).
- Se mantiene `RoutePoint`/`BookRoute` actuales; sólo se reutiliza `generateRoute`.
- El efecto depende de `[location.state?.autoRouteStoryId]` para evitar loops.
