import { lazy, Suspense, useMemo, useState } from "react";
import useMovements from "../hooks/useMovements.js";
import Icon from "../components/Icon.jsx";
import MonthSwitch from "../components/MonthSwitch.jsx";
import { categoryIcon } from "../lib/categories.js";
import { formatARS } from "../lib/format.js";
import {
    addMonths,
    computeTotals,
    expenseMapByCategory,
    filterMovementsByMonth,
    formatMonth,
    monthlyTotalsForYear,
} from "../utils/stats.js";
import "./Analysis.css";

const YearChart = lazy(() => import("../components/Charts.jsx").then((m) => ({ default: m.YearChart })));

/** Variación porcentual; null si no hay base para comparar. */
const pctChange = (current, previous) => (previous > 0 ? Math.round(((current - previous) / previous) * 100) : null);

/**
 * goodWhen: qué dirección es "buena" (los gastos bajando, los ingresos subiendo).
 * Así el color comunica si la variación te conviene, no solo si subió o bajó.
 */
function Delta({ current, previous, goodWhen }) {
    const diff = current - previous;
    const pct = pctChange(current, previous);

    if (diff === 0) return <span className="delta flat">Igual que el mes anterior</span>;

    const up = diff > 0;
    const good = goodWhen === "up" ? up : !up;

    return (
        <span className={`delta ${good ? "good" : "bad"}`}>
            <Icon name={up ? "arrowUp" : "arrowDown"} size={14} />
            {formatARS(Math.abs(diff))}
            {pct !== null && <span className="delta-pct"> ({up ? "+" : "−"}{Math.abs(pct)}%)</span>}
        </span>
    );
}

function CompareCard({ label, current, previous, goodWhen, prevLabel }) {
    return (
        <div className="cmp">
            <span className="cmp-label">{label}</span>
            <span className="cmp-value num">{formatARS(current)}</span>
            <Delta current={current} previous={previous} goodWhen={goodWhen} />
            <span className="cmp-prev">{prevLabel}: {formatARS(previous)}</span>
        </div>
    );
}

export default function Analysis() {
    const { items, loading, error, reload } = useMovements();
    const [month, setMonth] = useState(() => new Date());
    const [year, setYear] = useState(() => new Date().getFullYear());

    const prevMonth = useMemo(() => addMonths(month, -1), [month]);
    const current = useMemo(() => filterMovementsByMonth(items, month), [items, month]);
    const previous = useMemo(() => filterMovementsByMonth(items, prevMonth), [items, prevMonth]);

    const curTotals = useMemo(() => computeTotals(current), [current]);
    const prevTotals = useMemo(() => computeTotals(previous), [previous]);

    // Categorías con su variación, ordenadas por el cambio absoluto más grande.
    const categoryDiffs = useMemo(() => {
        const cur = expenseMapByCategory(current);
        const prev = expenseMapByCategory(previous);
        return [...new Set([...Object.keys(cur), ...Object.keys(prev)])]
            .map((name) => ({ name, cur: cur[name] || 0, prev: prev[name] || 0, diff: (cur[name] || 0) - (prev[name] || 0) }))
            .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
    }, [current, previous]);

    const yearly = useMemo(() => monthlyTotalsForYear(items, year), [items, year]);
    const yearIncome = yearly.income.reduce((a, b) => a + b, 0);
    const yearExpense = yearly.expense.reduce((a, b) => a + b, 0);
    const activeMonths = yearly.expense.filter((v, i) => v > 0 || yearly.income[i] > 0).length;

    const hasPrev = previous.length > 0;
    const prevLabel = formatMonth(prevMonth);

    return (
        <div className="ana">
            <header className="page-head">
                <div>
                    <p className="page-kicker">Cómo venís respecto del mes pasado y del año</p>
                    <h1 className="page-title">Análisis</h1>
                </div>
            </header>

            {error && (
                <div className="page-error">
                    {error}{" "}
                    <button type="button" className="link-btn" onClick={reload}>
                        Reintentar
                    </button>
                </div>
            )}

            {/* ---------- Mes contra mes ---------- */}
            <section className="card" aria-label="Comparación mensual">
                <div className="card-head wrap">
                    <h2 className="card-title">
                        {formatMonth(month)} vs {prevLabel.toLowerCase()}
                    </h2>
                    <MonthSwitch value={month} onChange={setMonth} />
                </div>

                {loading ? (
                    <div className="skeleton" style={{ height: 150 }} />
                ) : (
                    <>
                        <div className="cmp-grid">
                            <CompareCard label="Ingresos" current={curTotals.income} previous={prevTotals.income} goodWhen="up" prevLabel={prevLabel} />
                            <CompareCard label="Gastos" current={curTotals.expense} previous={prevTotals.expense} goodWhen="down" prevLabel={prevLabel} />
                            <CompareCard label="Balance" current={curTotals.balance} previous={prevTotals.balance} goodWhen="up" prevLabel={prevLabel} />
                        </div>

                        <h3 className="sub-title">Gastos por categoría</h3>
                        {categoryDiffs.length === 0 ? (
                            <div className="empty">
                                <strong>Sin gastos para comparar</strong>
                                <span>No hay gastos en {formatMonth(month).toLowerCase()} ni en {prevLabel.toLowerCase()}.</span>
                            </div>
                        ) : (
                            <ul className="diff-list">
                                {categoryDiffs.map((c) => {
                                    const max = Math.max(c.cur, c.prev) || 1;
                                    return (
                                        <li key={c.name} className="diff">
                                            <span className="diff-icon">
                                                <Icon name={categoryIcon(c.name)} size={18} />
                                            </span>
                                            <div className="diff-main">
                                                <div className="diff-row">
                                                    <span className="diff-name">{c.name}</span>
                                                    <span className="num diff-cur">{formatARS(c.cur)}</span>
                                                </div>
                                                <div className="diff-bars" aria-hidden="true">
                                                    <span className="diff-bar now" style={{ width: `${(c.cur / max) * 100}%` }} />
                                                    <span className="diff-bar before" style={{ width: `${(c.prev / max) * 100}%` }} />
                                                </div>
                                            </div>
                                            <span className={`diff-delta num ${c.diff > 0 ? "neg" : c.diff < 0 ? "pos" : ""}`}>
                                                {c.diff === 0 ? "—" : `${c.diff > 0 ? "+" : "−"}${formatARS(Math.abs(c.diff))}`}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                        {!hasPrev && categoryDiffs.length > 0 && (
                            <p className="note">No hay movimientos en {prevLabel.toLowerCase()}, así que todo figura como nuevo.</p>
                        )}
                        <div className="legend-inline" aria-hidden="true">
                            <span><i className="dot now" /> {formatMonth(month)}</span>
                            <span><i className="dot before" /> {prevLabel}</span>
                        </div>
                    </>
                )}
            </section>

            {/* ---------- Año ---------- */}
            <section className="card" aria-label="Resumen anual">
                <div className="card-head wrap">
                    <h2 className="card-title">Resumen de {year}</h2>
                    <div className="month-switch" role="group" aria-label="Seleccionar año">
                        <button type="button" className="month-arrow" onClick={() => setYear((y) => y - 1)} aria-label="Año anterior">
                            <Icon name="left" size={18} />
                        </button>
                        <div className="month-label" style={{ minWidth: 72 }}>{year}</div>
                        <button type="button" className="month-arrow" onClick={() => setYear((y) => y + 1)} aria-label="Año siguiente">
                            <Icon name="right" size={18} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="skeleton" style={{ height: 300 }} />
                ) : (
                    <>
                        <div className="year-stats">
                            <div>
                                <span className="cmp-label">Ingresos del año</span>
                                <span className="year-val num pos">{formatARS(yearIncome)}</span>
                            </div>
                            <div>
                                <span className="cmp-label">Gastos del año</span>
                                <span className="year-val num neg">{formatARS(yearExpense)}</span>
                            </div>
                            <div>
                                <span className="cmp-label">Gasto promedio por mes</span>
                                <span className="year-val num">{formatARS(activeMonths ? yearExpense / activeMonths : 0)}</span>
                            </div>
                        </div>

                        {activeMonths === 0 ? (
                            <div className="empty">
                                <strong>Sin movimientos en {year}</strong>
                                <span>Probá con otro año con las flechas.</span>
                            </div>
                        ) : (
                            <Suspense fallback={<div className="skeleton" style={{ height: 300 }} />}>
                                <YearChart income={yearly.income} expense={yearly.expense} />
                            </Suspense>
                        )}
                    </>
                )}
            </section>
        </div>
    );
}
