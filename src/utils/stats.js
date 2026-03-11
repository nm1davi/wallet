export function addMonths(date, delta) {
    const d = new Date(date);
    d.setDate(1); // evita bugs al pasar de meses con distinto largo
    d.setMonth(d.getMonth() + delta);
    return d;
}

export function formatMonth(date = new Date()) {
    const month = date.toLocaleString("es-AR",{
        month: "long"
    })
    return month.charAt(0).toLocaleUpperCase() + month.slice(1);
}

function toDate(value) {
    // Firestore Timestamp -> Date
    if (value?.toDate) return value.toDate();
    if (value instanceof Date) return value;
    return null;
}

export function getMonthRange(date = new Date()) {
    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 1); // exclusivo
    return { start, end };
}

export function isInRange(d, start, end) {
    return d >= start && d < end;
}

export function filterMovementsByMonth(movements, date = new Date()) {
    const { start, end } = getMonthRange(date);
    return movements.filter((m) => {
        const d = toDate(m.date);
        if (!d) return false;
        return isInRange(d, start, end);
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

    return {
        income,
        expense,
        balance: income - expense,
    };
}

export function groupExpensesByCategory(movements) {
    const map = new Map();

    for (const m of movements) {
        if (m.type !== "expense") continue;
        const key = (m.category || "Sin categoría").trim();
        const amt = Number(m.amount) || 0;
        map.set(key, (map.get(key) || 0) + amt);
    }

    // para ECharts: [{name, value}]
    return Array.from(map.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
}

export function buildDailyBalanceSeries(movements, monthDate = new Date()) {
    const { start, end } = getMonthRange(monthDate);

    // días del mes
    const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    const labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`);

    // neto por día: ingresos - gastos
    const dailyNet = new Array(daysInMonth).fill(0);

    for (const m of movements) {
        const d = toDate(m.date);
        if (!d || !isInRange(d, start, end)) continue;

        const dayIndex = d.getDate() - 1;
        const amt = Number(m.amount) || 0;
        if (m.type === "income") dailyNet[dayIndex] += amt;
        if (m.type === "expense") dailyNet[dayIndex] -= amt;
    }

    // saldo acumulado
    const balanceSeries = [];
    let running = 0;
    for (let i = 0; i < dailyNet.length; i++) {
        running += dailyNet[i];
        balanceSeries.push(running);
    }

    return { labels, balanceSeries };
}