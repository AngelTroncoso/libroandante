
# Mejora de UX en Home

Objetivo: home más limpio, ordenado y con jerarquía clara estilo Netflix de libros, conservando secciones (Destacadas, Rutas, Novelas, Microcuentos) y la estética dark/gold.

## Problemas detectados en la captura

1. **Destacadas**: las portadas tienen distinta proporción (algunas 3/4, otras se ven recortadas) y el badge "Novela/Microcuento" amarillo está flotando sobre el centro de la portada, ensuciando la imagen.
2. **Texto duplicado**: "Explora la ciudad a través de sus historias" aparece dos veces en el hero.
3. **Sin contenedor máximo**: en desktop (2352px) las filas se estiran a todo el ancho sin respiración.
4. **Tarjetas inconsistentes**: Destacadas usa 160px, Novelas 260px con thumb 64x80, Microcuentos full‑width — falta un sistema visual unificado.
5. **Badges**: el chip dorado encima de la portada compite con el título del libro impreso.

## Cambios (solo `src/pages/HomePage.tsx` + ajustes menores)

### Hero
- Eliminar el `<p>` duplicado bajo el `<h1>`.
- Reducir padding vertical y dar `max-w-6xl mx-auto` al contenido.
- Mantener CTAs y barra de progreso, pero alinear progreso a la izquierda con ancho fijo.

### Layout global
- Envolver todo el `<main>` en `max-w-7xl mx-auto` con padding lateral consistente (`px-5 md:px-8`).
- Espaciado vertical uniforme entre secciones (`mt-10`).
- Encabezado de sección unificado: título + "Ver todas" alineados, tipografía consistente.

### Destacadas (carrusel principal — el "Netflix")
- Tarjetas todas con misma proporción `aspect-[2/3]` (formato libro real) y ancho fijo `w-44`.
- Quitar el badge dorado sobre la portada. Mover categoría como pequeño texto bajo el autor (`Novela · Barrio Yungay`).
- Overlay inferior con gradiente sutil solo para legibilidad del título (sin chip de color).
- Hover: leve scale + sombra dorada.

### Rutas Literarias
- Tarjetas con altura fija (`h-40`), grid uniforme, emoji en círculo dorado tenue arriba a la izquierda.
- Mantener scroll horizontal en mobile, grid de 5 columnas en desktop (`md:grid md:grid-cols-5`).

### Novelas (fila horizontal compacta)
- Tarjetas de 280px con portada `aspect-[2/3] w-20` (proporción consistente con Destacadas).
- Layout: portada | autor + título + barrio, sin badges.

### Microcuentos
- Mantener lista vertical pero limitar a `max-w-3xl` y centrar.
- Thumb `aspect-[2/3] w-12`, divisores sutiles entre items en vez de cards individuales.

## Detalles técnicos

- Solo se edita `src/pages/HomePage.tsx`. No se tocan datos, rutas, ni `BookCover`.
- Se usan tokens existentes (`bg-card`, `text-primary`, `bg-gradient-gold`, `shadow-card`). Sin colores hardcoded.
- Responsive: scroll horizontal en mobile (`flex overflow-x-auto`), grid en `md:` para Rutas; el resto mantiene scroll horizontal estilo Netflix también en desktop.
- Sin cambios en lógica de negocio ni en otros archivos.

## Fuera de alcance

- No se cambian otras páginas (Map, Stories, Routes, etc.).
- No se modifica `BookCover` ni el sistema de portadas.
- No se rediseñan el `BottomNav` ni el sistema de colores.
