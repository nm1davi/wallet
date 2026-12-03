// Modo demo: solo en desarrollo (`npm run dev`) y con `?demo` en la URL.
// Permite ver y probar la interfaz sin iniciar sesión ni tocar Firestore.
export const isDemo =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    (new URLSearchParams(window.location.search).has("demo") || sessionStorage.getItem("fm-demo") === "1");

if (isDemo) sessionStorage.setItem("fm-demo", "1");

export const demoUser = { uid: "demo", email: "demo@fmwallet.app", displayName: "Demo" };

const now = new Date();
const at = (day, month = now.getMonth()) => new Date(now.getFullYear(), month, day);
const today = now.getDate();
const d = (back) => at(Math.max(1, today - back));

let seq = 0;
const row = (type, category, amount, date, note = "") => ({ id: `demo-${seq++}`, type, category, amount, date, note });

let store = [
    row("income", "Sueldo", 1450000, at(1), "Sueldo mensual"),
    row("expense", "Alquiler", 620000, at(2), "Alquiler"),
    row("expense", "Suscripciones", 9990, d(0), "Spotify"),
    row("expense", "Comida", 18500, d(0), "Almuerzo"),
    row("expense", "Supermercado", 84300, d(1), "Compra semanal"),
    row("expense", "Transporte", 12000, d(1), "SUBE"),
    row("income", "Otros", 95000, d(2), "Venta usada"),
    row("expense", "Servicios", 46800, d(3), "Luz y gas"),
    row("expense", "Salud", 32000, d(4), "Farmacia"),
    row("expense", "Ocio", 27500, d(5), "Cine y cena"),
    row("expense", "Suscripciones", 20000, d(6), "Figma"),
    row("expense", "Comida", 14200, d(7), "Delivery"),
    row("income", "Otros", 40000, at(3, now.getMonth() - 1), "Reintegro"),
    row("expense", "Alquiler", 620000, at(2, now.getMonth() - 1), "Alquiler"),
    row("income", "Sueldo", 1450000, at(1, now.getMonth() - 1), "Sueldo mensual"),
];

const sorted = () => [...store].sort((a, b) => b.date - a.date);

export const demoApi = {
    list: async () => sorted(),
    add: async (_uid, data) => {
        const created = { id: `demo-${seq++}`, ...data };
        store = [created, ...store];
        return created.id;
    },
    remove: async (_uid, id) => {
        store = store.filter((m) => m.id !== id);
    },
};

let budgets = { Comida: 150000, Supermercado: 120000, Ocio: 40000, Suscripciones: 25000, Transporte: 30000 };
let goals = [
    { id: "goal-1", name: "Viaje a Bariloche", target: 900000, saved: 340000 },
    { id: "goal-2", name: "Fondo de emergencia", target: 3000000, saved: 1200000 },
];

export const demoPlanning = {
    getBudgets: async () => ({ ...budgets }),
    setBudget: async (_uid, category, limit) => {
        if (limit > 0) budgets = { ...budgets, [category]: limit };
        else delete budgets[category];
    },
    listGoals: async () => goals.map((g) => ({ ...g })),
    addGoal: async (_uid, data) => {
        const created = { id: `goal-${seq++}`, saved: 0, ...data };
        goals = [...goals, created];
        return created.id;
    },
    contribute: async (_uid, id, amount) => {
        goals = goals.map((g) => (g.id === id ? { ...g, saved: g.saved + amount } : g));
    },
    removeGoal: async (_uid, id) => {
        goals = goals.filter((g) => g.id !== id);
    },
};
