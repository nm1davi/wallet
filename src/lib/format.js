const ars = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
});

const arsParts = new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

const compact = new Intl.NumberFormat("es-AR", { notation: "compact", maximumFractionDigits: 1 });

export const formatARS = (value) => ars.format(Number(value) || 0);

export const formatCompact = (value) => compact.format(Number(value) || 0);

/** Separa enteros y decimales para poder atenuar los centavos en el saldo principal. */
export function splitAmount(value) {
    const formatted = arsParts.format(Math.abs(Number(value) || 0));
    const idx = formatted.lastIndexOf(",");
    return {
        sign: Number(value) < 0 ? "-" : "",
        integer: formatted.slice(0, idx),
        decimals: formatted.slice(idx),
    };
}

export function toDate(value) {
    if (value?.toDate) return value.toDate();
    return value instanceof Date ? value : null;
}

const shortDate = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short" });
const longDay = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long" });

export function formatShortDate(value) {
    const d = toDate(value);
    return d ? shortDate.format(d).replace(".", "") : "";
}

export function formatDayHeading(value) {
    const d = toDate(value);
    if (!d) return "";
    const today = new Date();
    const key = (x) => `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    if (key(d) === key(today)) return "Hoy";
    if (key(d) === key(yesterday)) return "Ayer";
    const text = longDay.format(d);
    return text.charAt(0).toUpperCase() + text.slice(1);
}

export function dayKey(value) {
    const d = toDate(value);
    return d ? `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` : "";
}

export function toInputDate(d = new Date()) {
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mm}-${dd}`;
}
