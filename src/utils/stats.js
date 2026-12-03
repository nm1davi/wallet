import { toDate } from "../lib/format.js";

export function addMonths(date, delta) {
    // Fijamos el día 1 para evitar saltos al pasar entre meses de distinto largo.
    return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

export function formatMonth(date = new Date()) {
    const month = date.toLocaleString("es-AR", { month: "long" });
    return month.charAt(0).toLocaleUpperCase("es-AR") + month.slice(1);
}

export function isSameMonth(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function getMonthRange(date = new Date()) {
    return {
        start: new Date(date.getFullYear(), date.getMonth(), 1),
        end: new Date(date.getFullYear(), date.getMonth() + 1, 1), // exclusivo
    };
}

export function filterMovementsByMonth(movements, date = new Date()) {
    const { start, end } = getMonthRange(date);
    return movements.filter((m) => {
        const d = toDate(m.date);
        return d && d >= start && d < end;
    });
}

export function computeTotals(movements) {
    let income = 0;
    let expense = 0;

    for (const m of movements) {
        const amt = Number(m.amount) || 0;
        if (m.type === "income") income += amt;
        else if (m.type === "expense") expense += amt;
    }

    return { income, expense, balance: income - expense };
}

export function groupExpensesByCategory(movements) {
    const map = new Map();

    for (const m of movements) {
        if (m.type !== "expense") continue;
        const key = (m.category || "Sin categoría").trim();
        map.set(key, (map.get(key) || 0) + (Number(m.amount) || 0));
    }

    return Array.from(map, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export function buildDailyBalanceSeries(movements, monthDate = new Date()) {
    const { start } = getMonthRange(monthDate);
    const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    const dailyNet = new Array(daysInMonth).fill(0);

    for (const m of filterMovementsByMonth(movements, monthDate)) {
        const amt = Number(m.amount) || 0;
        const sign = m.type === "income" ? 1 : m.type === "expense" ? -1 : 0;
        dailyNet[toDate(m.date).getDate() - 1] += sign * amt;
    }

    let running = 0;
    return {
        labels: dailyNet.map((_, i) => `${i + 1}`),
        balanceSeries: dailyNet.map((net) => (running += net)),
    };
}

/** Ingresos y gastos de cada mes (0–11) de un año. */
export function monthlyTotalsForYear(movements, year) {
    const income = new Array(12).fill(0);
    const expense = new Array(12).fill(0);

    for (const m of movements) {
        const d = toDate(m.date);
        if (!d || d.getFullYear() !== year) continue;
        const amt = Number(m.amount) || 0;
        if (m.type === "income") income[d.getMonth()] += amt;
        else if (m.type === "expense") expense[d.getMonth()] += amt;
    }

    return { income, expense };
}

/** Gasto del mes por categoría como { [categoría]: total }. */
export function expenseMapByCategory(movements) {
    return Object.fromEntries(groupExpensesByCategory(movements).map((c) => [c.name, c.value]));
}
