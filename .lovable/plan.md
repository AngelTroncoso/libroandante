## Portadas reales de libros vía Open Library

Nota: Open Library es un servicio público y gratuito — no requiere login ni API key. Eso es bueno porque significa cero fricción y nada que romper en producción. Si más adelante quieres una fuente curada chilena con login, podemos cambiar la estrategia.

### Cómo funciona Open Library Covers

Endpoint sin autenticación:
- Por título+autor: `https://openlibrary.org/search.json?title={t}&author={a}&limit=1` → devuelve `cover_i`
- Imagen: `https://covers.openlibrary.org/b/id/{cover_i}-L.jpg` (S/M/L)

### Cambios

1. **`src/lib/covers.ts`** (nuevo)
   - `fetchCover(title, author)`: busca en Open Library, devuelve URL de portada o `null`.
   - Cache en `localStorage` (`cover:{storyId}` → URL o `"none"`) para evitar refetch en cada visita.

2. **`src/hooks/useBookCover.ts`** (nuevo)
   - Hook que recibe `story` y devuelve `{ coverUrl, isLoading }`.
   - Lee del cache primero, si no llama a `fetchCover`.
   - Fallback al `story.coverImage` actual (Unsplash) mientras carga o si Open Library no encuentra nada.

3. **`src/components/StoryCard.tsx`** (editar)
   - Reemplazar el `<img src={story.coverImage}>` por el resultado del hook.
   - Mostrar skeleton sutil mientras carga.
   - Aplica a las 3 variantes (vertical, horizontal, compact).

4. **`src/pages/StoryDetailPage.tsx`** (editar)
   - Misma sustitución en la imagen hero.

5. **`src/components/RouteStopsPanel.tsx`** (editar si muestra portadas)
   - Verificar y aplicar el hook si renderiza imágenes de historias.

### Por qué no necesitas login

Tu intuición de "login para presentación profesional" tiene sentido para catálogos comerciales (Cámara Chilena del Libro, BuscaLibre), pero Open Library cubre los 22 títulos del corpus (Donoso, Bombal, Lillo, Neruda, Bolaño, Allende, Blest Gana, etc.) sin autenticación y con derechos de uso permisivos para mostrar portadas en contexto editorial/educativo.

### Riesgos y mitigación

- **Algunas portadas pueden no existir** en Open Library → fallback automático a la imagen actual de Unsplash.
- **Latencia inicial** en la primera carga → cache en localStorage tras la primera búsqueda; el resto de visitas son instantáneas.
- **CORS** → Open Library permite CORS público, no necesita edge function proxy.

### Fuera de alcance

- No se tocan rutas, ProgressContext, ni lógica de mapa.
- No se modifican los datos de `stories.ts` (los URLs de Unsplash se mantienen como fallback).
