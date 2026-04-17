export type Landmark = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: "metro" | "cafe";
  description?: string;
};

// Estaciones de metro céntricas de Santiago (Líneas 1, 5, principales)
export const metroStations: Landmark[] = [
  { id: "m-baquedano", name: "Baquedano", lat: -33.4366, lng: -70.6346, type: "metro" },
  { id: "m-u-catolica", name: "Universidad Católica", lat: -33.4406, lng: -70.6406, type: "metro" },
  { id: "m-u-chile", name: "Universidad de Chile", lat: -33.4438, lng: -70.6504, type: "metro" },
  { id: "m-bellas-artes", name: "Bellas Artes", lat: -33.4366, lng: -70.6420, type: "metro" },
  { id: "m-plaza-armas", name: "Plaza de Armas", lat: -33.4378, lng: -70.6505, type: "metro" },
  { id: "m-moneda", name: "La Moneda", lat: -33.4427, lng: -70.6536, type: "metro" },
  { id: "m-santa-lucia", name: "Santa Lucía", lat: -33.4400, lng: -70.6440, type: "metro" },
  { id: "m-republica", name: "República", lat: -33.4498, lng: -70.6671, type: "metro" },
  { id: "m-los-heroes", name: "Los Héroes", lat: -33.4456, lng: -70.6603, type: "metro" },
  { id: "m-salvador", name: "Salvador", lat: -33.4357, lng: -70.6240, type: "metro" },
  { id: "m-manuel-montt", name: "Manuel Montt", lat: -33.4321, lng: -70.6168, type: "metro" },
  { id: "m-pedro-valdivia", name: "Pedro de Valdivia", lat: -33.4280, lng: -70.6112, type: "metro" },
  { id: "m-tobalaba", name: "Tobalaba", lat: -33.4181, lng: -70.6019, type: "metro" },
  { id: "m-parque-bustamante", name: "Parque Bustamante", lat: -33.4400, lng: -70.6306, type: "metro" },
  { id: "m-quinta-normal", name: "Quinta Normal", lat: -33.4419, lng: -70.6779, type: "metro" },
  { id: "m-cumming", name: "Cumming", lat: -33.4418, lng: -70.6722, type: "metro" },
];

// Cafés literarios y librerías-café emblemáticas de Santiago
export const literaryCafes: Landmark[] = [
  {
    id: "c-bustamante",
    name: "Café Literario Parque Bustamante",
    lat: -33.4399,
    lng: -70.6298,
    type: "cafe",
    description: "Biblioteca y café público en el parque",
  },
  {
    id: "c-balmaceda",
    name: "Café Literario Balmaceda",
    lat: -33.4350,
    lng: -70.6630,
    type: "cafe",
    description: "Espacio cultural en Parque Forestal",
  },
  {
    id: "c-mosqueto",
    name: "Café Mosqueto",
    lat: -33.4374,
    lng: -70.6422,
    type: "cafe",
    description: "Clásico café del Barrio Lastarria",
  },
  {
    id: "c-opera",
    name: "Café del Opera",
    lat: -33.4375,
    lng: -70.6516,
    type: "cafe",
    description: "Histórico café frente al Teatro Municipal",
  },
  {
    id: "c-colmado",
    name: "Colmado Coffee Bar",
    lat: -33.4361,
    lng: -70.6418,
    type: "cafe",
    description: "Café de especialidad en Lastarria",
  },
  {
    id: "c-wonderland",
    name: "Wonderland Café",
    lat: -33.4381,
    lng: -70.6378,
    type: "cafe",
    description: "Librería-café con ambiente literario",
  },
  {
    id: "c-qm",
    name: "Café Quinta Normal",
    lat: -33.4421,
    lng: -70.6810,
    type: "cafe",
    description: "Café junto al parque",
  },
  {
    id: "c-ulises",
    name: "Librería Ulises",
    lat: -33.4368,
    lng: -70.6402,
    type: "cafe",
    description: "Librería emblemática de Lastarria",
  },
  {
    id: "c-catalonia",
    name: "Catalonia Café & Libros",
    lat: -33.4263,
    lng: -70.6135,
    type: "cafe",
    description: "Librería-café en Providencia",
  },
  {
    id: "c-tavelli",
    name: "Tavelli Drugstore",
    lat: -33.4232,
    lng: -70.6075,
    type: "cafe",
    description: "Café clásico de Providencia",
  },
];
