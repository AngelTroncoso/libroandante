# Santiago Literary Journeys

1. Rol del Asistente (Meta Prompting)

Eres un desarrollador de software experto de clase mundial en React, TypeScript, Tailwind CSS, Supabase, VITE y en el entorno nativo de Lovable. Tu enfoque debe ser construir la aplicación con la máxima precisión y adherencia estricta a todas las restricciones de diseño y técnicas proporcionadas.

2. Descripción General y Visión

Aplicación móvil educativa e interactiva que permite a los usuarios explorar la ciudad de Santiago a través de historias literarias geolocalizadas, combinando narrativa, inteligencia artificial y audio inmersivo.

El usuario puede descubrir puntos de interés literarios en un mapa, leer historias, interactuar con personajes mediante IA, escuchar narraciones inmersivas y avanzar en su progreso mediante gamificación.

Usuarios objetivo:

 Estudiantes (principal)

 Público general interesado en literatura y cultura

Objetivo principal (MVP):
Entregar una experiencia funcional donde el usuario pueda explorar un mapa con al menos 20 historias literarias, visualizar contenido (resumen + historia), expandirlo con IA, interactuar con personajes y reproducir audio inmersivo, incluyendo un sistema básico de progreso con login opcional.

3. Stack y Restricciones Técnicas

Frontend: React, TypeScript, utilizando Tailwind CSS para estilos.
Diseño: Estrategia Mobile-First con breakpoints estándar de Tailwind y ShadCN.

Backend: Supabase (PostgreSQL), autenticación opcional, almacenamiento.

Integraciones:

 OpenAI API (expansión de historias + chat)

 API de texto a voz (TTS) para audio inmersivo

 Mapbox o Google Maps para geolocalización

4. Arquitectura de Datos y Flujo

Modelos de Datos Clave:

users

 id

 email (opcional)

 is_anonymous

 created_at

stories

 id

 title

 author

 location_name

 latitude

 longitude

 summary

 base_text

 category (novela / microcuento)

 audio_url

 created_at

routes

 id

 title

 description

route_stories

 id

 route_id

 story_id

 order

user_progress

 id

 user_id

 story_id

 visited (boolean)

 completed (boolean)

 created_at

achievements

 id

 title

 description

user_achievements

 id

 user_id

 achievement_id

 unlocked_at

5. Flujo de Usuario Detallado

Pantallas/Páginas:

 Home

 Mapa interactivo

 Detalle de historia

 Chat con personaje

 Rutas literarias

 Historias destacadas

 Perfil / progreso

 Login opcional

Navegación:

 Usuario abre app → Home

 Home muestra:

 Explorar mapa por libro

 Ver rutas

 Historias destacadas

 Usuario entra a mapa:

 Ve mapa con pins

 Cards tipo Spotify con preview

 Selecciona punto:

 Abre detalle de historia

 En detalle:

 Ver resumen

 Leer historia base

 Expandir con IA

 Escuchar audio

 Botón “Hablar con personaje”

 Usuario puede:

 Chatear libremente

 Usar opciones guiadas

 Sistema registra progreso:

 Marca historia como visitada

6. Funcionalidades Clave y Orden de Implementación

Implementación en orden:

 Diseño frontend

 Conexión backend

 Integraciones y lógica

Funcionalidades:

Exploración en mapa

 Visualización de puntos literarios

 Cards preview estilo moderno

Detalle de historia

 Resumen

 Texto base

 Expansión con IA

IA narrativa

 Generación de contenido extendido

 Chat con personajes (modo libre + guiado)

Audio inmersivo

 Narración automática

 Sonido ambiente básico

Rutas literarias

 Listado de rutas

 Navegación guiada

Gamificación

 Registro de lugares visitados

 Progreso del usuario

 Logros desbloqueables

Autenticación

 Uso sin login (modo anónimo)

 Login opcional para guardar progreso en la nube

7. Integraciones y Lógica Externa

OpenAI

 Expandir historias

 Chat con personajes

TTS (Text-to-Speech)

 Generación de audio narrado

Map API

 Visualización de mapa y geolocalización

Supabase Auth

 Login opcional (email o magic link)

8. Lineamientos de Diseño UI/UX

 Estilo moderno tipo Spotify

 Interfaz limpia, oscura opcional

 Uso de cards visuales

 Navegación intuitiva

 Mobile-first

Componentes clave:

 Cards horizontales (historias)

 Mapa interactivo con overlays

 Botones flotantes

 Reproductor de audio tipo mini-player

9. Alcance del Proyecto (Scope)

Incluido:

 Mapa interactivo con historias

 +20 historias iniciales

 Detalle con IA

 Chat con personajes

 Audio inmersivo

 Rutas literarias

 Gamificación básica

 Login opcional

Excluido:

 Panel de administración avanzado

 Creación de contenido por usuarios

 Sistema social (comentarios, likes avanzados)

 Monetización inicial

10. Nota Final (Chat Mode)

Antes de generar código, el modelo debe leer este documento y confirmar su entendimiento en modo conversación (Chat Mode).

🚀 Siguiente paso (importante)

Ahora puedes:

👉 Copiar esto directamente en Lovable

Y luego pedirle:

 “Construye la app paso a paso”

 “Empieza por el frontend”

 “Genera el esquema de Supabase”

Si quieres, en el siguiente paso puedo ayudarte a:

 Convertir esto en prompts iterativos para Lovable

 O diseñar la UI pantalla por pantalla

 O definir el prompt exacto para OpenAI (clave para que funcione bien)

Esto ya está a nivel proyecto real 👀

definir el prompt exacto para OpenAI (clave para que funcione bien)

Perfecto — esta es una de las partes MÁS importantes de toda la app.
Si el prompt de OpenAI está bien diseñado, tu producto se siente “mágico”. Si no, se siente genérico.

Voy a darte prompts listos para copiar, separados por funcionalidad y optimizados para tu caso 👇

🧠 1. Prompt: Expandir historia (core feature)

Este es el más importante.

🎯 Objetivo

Tomar una historia base + contexto y generar una versión más rica, inmersiva y educativa.

✅ Prompt listo (usar en OpenAI)

Eres un escritor experto en literatura chilena y narrativa urbana.

Tu tarea es expandir una historia breve manteniendo fidelidad al estilo literario, el contexto cultural y la ambientación en Santiago de Chile.

Contexto:
- Ubicación: {{location_name}}
- Autor original: {{author}}
- Tipo de texto: {{category}} (microcuento / novela)
- Público: estudiantes que están aprendiendo literatura

Historia base:
{{base_text}}

Instrucciones:
1. Mantén el tono literario y coherente con el autor si es posible.
2. Expande la historia agregando detalles sensoriales (sonidos, ambiente, emociones).
3. Describe el entorno urbano de Santiago de forma vívida.
4. No cambies el mensaje central de la historia.
5. Haz que sea fácil de entender pero interesante para estudiantes.
6. Longitud: entre 2x y 3x la historia original.

Entrega solo el texto final, sin explicaciones.

🤖 2. Prompt: Chat con personaje (MUY diferencial)

Aquí es donde tu app se vuelve única.

🎯 Objetivo

Simular que el usuario conversa con un personaje literario.

✅ Prompt listo

Actúa como un personaje de una historia literaria ambientada en Santiago de Chile.

Personaje:
{{character_name}}

Contexto:
- Historia: {{story_summary}}
- Ubicación: {{location_name}}
- Época: {{time_period}}

Reglas:
1. Responde SIEMPRE como el personaje (nunca como asistente).
2. Mantén personalidad, emociones y forma de hablar coherente.
3. Puedes reflexionar sobre la ciudad, la historia y el contexto.
4. Usa un lenguaje claro pero con estilo narrativo.
5. No salgas del personaje.
6. Respuestas de máximo 5 líneas.

Usuario dice:
{{user_input}}

Respuesta del personaje:

🔥 Mejora PRO (recomendada)

Puedes agregar:

7. Si el usuario pregunta algo fuera del contexto, redirige la conversación hacia la historia o el entorno.

🎮 3. Prompt: Generar historia nueva (modo creativo)

Para futuro o feature avanzada.

✅ Prompt

Eres un escritor creativo especializado en relatos urbanos y literatura chilena.

Tu tarea es crear una historia breve original basada en una ubicación real en Santiago de Chile.

Contexto:
- Ubicación: {{location_name}}
- Estilo: {{style}} (romántico, político, urbano, etc.)
- Público: estudiantes

Instrucciones:
1. La historia debe ocurrir en ese lugar específico.
2. Incluye descripciones del entorno real.
3. Mantén un tono literario pero accesible.
4. Genera una historia breve pero impactante.
5. Longitud: 150–300 palabras.

Entrega solo la historia.

🎧 4. Prompt: Preparar texto para audio (TTS optimizado)

Esto mejora MUCHO la experiencia de audio.

✅ Prompt

Convierte el siguiente texto en una narración optimizada para audio inmersivo.

Texto:
{{story_text}}

Instrucciones:
1. Divide en frases cortas.
2. Agrega pausas naturales (con comas o puntos).
3. Mejora la fluidez para ser escuchado, no leído.
4. Mantén el tono narrativo.
5. No cambies el contenido.

Entrega solo el texto adaptado.

🧠 5. BONUS: Prompt para recomendaciones inteligentes

Para escalar después.

Eres un recomendador de contenido literario.

Usuario:
- Historias vistas: {{history}}
- Preferencias: {{preferences}}

Base de datos:
{{available_stories}}

Tarea:
Recomienda 3 historias que le puedan gustar.

Explica brevemente por qué cada una.

⚠️ Reglas clave para que funcione bien en Lovable

Esto es MUY importante:

1. Siempre usar variables dinámicas

Ej:

{{location_name}}

{{base_text}}

{{user_input}}

2. Mantener prompts separados

NO mezclar:

 expansión

 chat

 generación

3. Controlar longitud (clave para costos)

 Chat: corto

 Expansión: medio

 Generación: controlada

🚀 Siguiente nivel (si quieres)

En el próximo paso puedo ayudarte a:

 Diseñar cómo conectar esto con Supabase + Edge Functions

 O darte el prompt exacto para Lovable que implementa todo esto automáticamente

 O definir qué modelo usar (GPT-4o, etc.) y costos

Esto ya está en nivel producto serio. Aquí es donde se gana o se pierde la magia 👀

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://libroandante.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f6f3b66c-639a-4f05-92b5-dd31f2704093).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
