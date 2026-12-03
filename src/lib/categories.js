// Los nombres se guardan tal cual en Firestore: no renombrar sin migrar datos.
export const CATEGORIES = [
    { name: "Comida", icon: "food" },
    { name: "Transporte", icon: "transport" },
    { name: "Supermercado", icon: "cart" },
    { name: "Servicios", icon: "bolt" },
    { name: "Suscripciones", icon: "repeat" },
    { name: "Salud", icon: "heart" },
    { name: "Ocio", icon: "sparkles" },
    { name: "Hogar", icon: "home" },
    { name: "Alquiler", icon: "key" },
    { name: "Impuestos", icon: "receipt" },
    { name: "Sueldo", icon: "wallet" },
    { name: "Otros", icon: "dots" },
];

const byName = new Map(CATEGORIES.map((c) => [c.name, c]));

export const categoryIcon = (name) => byName.get(name)?.icon ?? "dots";

// Paleta de gráficos: rojos, violetas, verdes y grises.
export const CHART_COLORS = [
    "#e5254a",
    "#8b5cf6",
    "#34d399",
    "#ff8a9b",
    "#c4b5fd",
    "#059669",
    "#b4173a",
    "#6d28d9",
    "#6ee7b7",
    "#9a8f94",
    "#f6f2f3",
    "#5a1224",
];
