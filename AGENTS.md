# Project architecture
- Keep the dark literary theme in global semantic tokens and shared Button variants so screens remain consistent.
- Route all literary generation through `supabase/functions/_shared/google-ai.ts`; provider keys remain server-side and quota errors never trigger a paid provider automatically.
- Import Leaflet's installed CSS from the map module, not a remote CSS URL, so map layout does not depend on a separate stylesheet network request.
- Keep the book selected while a generated route is visible, and reserve independent space for the map's stop panel on mobile and desktop.
- Share safe invocation error parsing in `src/lib/function-errors.ts` so quota and access failures remain visible across literary flows.
- Visualize microphone and character audio through a dedicated AudioWaveform component to keep sound resource cleanup separate from chat state.
