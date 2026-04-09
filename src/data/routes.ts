import { Route } from "@/types";

export const routes: Route[] = [
  {
    id: "1",
    title: "Santiago Clásico",
    description: "Recorre los lugares emblemáticos de la literatura chilena clásica en el centro histórico.",
    storyIds: ["3", "9", "14", "5"],
    emoji: "🏛️",
    duration: "2h 30min",
    distance: "3.2 km",
  },
  {
    id: "2",
    title: "Ruta de los Poetas",
    description: "Sigue los pasos de Neruda, Huidobro y otros grandes poetas por cerros y parques.",
    storyIds: ["7", "6", "10", "18"],
    emoji: "✍️",
    duration: "2h",
    distance: "2.8 km",
  },
  {
    id: "3",
    title: "Santiago Oscuro",
    description: "Explora el lado sombrío de la literatura chilena: marginalidad, poder y resistencia.",
    storyIds: ["1", "8", "15", "17"],
    emoji: "🌑",
    duration: "3h",
    distance: "4.1 km",
  },
  {
    id: "4",
    title: "Mujeres de Letras",
    description: "Historias escritas por y sobre mujeres que desafiaron su época.",
    storyIds: ["2", "11", "18", "19"],
    emoji: "💫",
    duration: "2h 15min",
    distance: "3.5 km",
  },
  {
    id: "5",
    title: "Santiago Moderno",
    description: "La capital contemporánea vista por Bolaño, Fuguet y Eltit.",
    storyIds: ["13", "16", "17", "21"],
    emoji: "🌃",
    duration: "2h 45min",
    distance: "5 km",
  },
];
