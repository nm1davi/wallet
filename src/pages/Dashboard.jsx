import { lazy, Suspense, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import useMovements from "../hooks/useMovements.js";
import Icon from "../components/Icon.jsx";
import MonthSwitch from "../components/MonthSwitch.jsx";
import MovementRow from "../components/MovementRow.jsx";
import PlanSummary from "../components/PlanSummary.jsx";
import { CHART_COLORS } from "../lib/categories.js";
import { formatARS, splitAmount } from "../lib/format.js";
import {
    filterMovementsByMonth,
    computeTotals,
    groupExpensesByCategory,
    buildDailyBalanceSeries,
    formatMonth,
} from "../utils/stats.js";
import "./Dashboard.css";

// ECharts es lo más pesado de la app: se descarga recién cuando el Inicio lo necesita.
const BalanceChart = lazy(() => import("../components/Charts.jsx").then((m) => ({ default: m.BalanceChart })));
const DonutChart = lazy(() => import("../components/Charts.jsx").then((m) => ({ default: m.DonutChart })));

const HIDE_KEY = "fm-hide-amounts";

function greetingName(user) {
    const raw = user?.displayName || user?.email?.split("@")[0] || "";
    return raw.split(/[\s._-]/)[0].replace(/^./, (c) => c.toUpperCase());
}

function ChartFallback({ height }) {
    return <div className="skeleton" style={{ height }} />;
}

export default function Dashboard() {
    const { user } = useAuth();
    const { items, loading, error, reload } = useMovements();
    const [month, setMonth] = useState(() => new Date());
    const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE_KEY) === "1");

    const toggleHidden = () =>
        setHidden((h) => {
            localStorage.setItem(HIDE_KEY, h ? "0" : "1");
            return !h;
        });

    const monthItems = useMemo(() => filterMovementsByMonth(items, month), [items, month]);
    const totals = useMemo(() => computeTotals(monthItems), [monthItems]);
    const categories = useMemo(() => groupExpensesByCategory(monthItems), [monthItems]);
    const { labels, balanceSeries } = useMemo(() => buildDailyBalanceSeries(monthItems, month), [monthItems, month]);

    const expenseTotal = totals.expense;
    const savingsRate = totals.income > 0 ? Math.round((totals.balance / totals.income) * 100) : null;
    const lastFive = monthItems.slice(0, 5);

    const money = (v) => (hidden ? "••••••" : formatARS(v));
    const hero = splitAmount(totals.balance);

    return (
        <div className="dash">
            <header className="page-head">
                <div>
                    <p className="page-kicker">Hola, {greetingName(user)}</p>
                    <h1 className="page-title">Tu resumen</h1>
                </div>
                <MonthSwitch value={month} onChange={setMonth} />
            </header>

            {error && (
                <div className="page-error">
                    {error}{" "}
                    <button type="button" className="link-btn" onClick={reload}>
                        Reintentar
                    </button>
                </div>
            )}

            {/* ---------- Saldo ---------- */}
            <section className="hero" aria-label="Saldo del mes">
                <div className="hero-top">
                    <span className="hero-label">Saldo de {formatMonth(month).toLowerCase()}</span>
                    <button
                        type="button"
                        className="hero-eye"
                        onClick={toggleHidden}
                        aria-pressed={hidden}
                        aria-label={hidden ? "Mostrar montos" : "Ocultar montos"}
                    >
                        <Icon name={hidden ? "eyeOff" : "eye"} size={18} />
                    </button>
                </div>

                {loading ? (
                    <div className="skeleton hero-skeleton" />
                ) : (
                    <div className="hero-amount num" aria-label={formatARS(totals.balance)}>
                        {hidden ? (
                            "$ ••••••"
                        ) : (
                            <>
                                <span className="hero-cur">$</span>
                                {hero.sign}
                                {hero.integer}
                                <span className="hero-cents">{hero.decimals}</span>
                            </>
                        )}
                    </div>
                )}

                <div className="hero-split">
                    <div className="flow in">
                        <span className="flow-icon">
                            <Icon name="arrowDown" size={16} />
                        </span>
                        <div>
                            <div className="flow-label">Ingresos</div>
                            <div className="flow-value num">{loading ? "—" : money(totals.income)}</div>
                        </div>
                    </div>
                    <div className="flow out">
                        <span className="flow-icon">
                            <Icon name="arrowUp" size={16} />
                        </span>
                        <div>
                            <div className="flow-label">Gastos</div>
                            <div className="flow-value num">{loading ? "—" : money(totals.expense)}</div>
                        </div>
                    </div>
                    {savingsRate !== null && !loading && (
                        <div className={`hero-saving ${savingsRate >= 0 ? "pos" : "neg"}`}>
                            {savingsRate >= 0 ? `Ahorraste el ${savingsRate}% de tus ingresos` : "Gastaste más de lo que ingresó"}
                        </div>
                    )}
                </div>
            </section>

            {/* ---------- Acciones rápidas ---------- */}
            <nav className="quick" aria-label="Acciones rápidas">
                <Link to="/nuevo?type=income" className="quick-item">
                    <span className="quick-dot accent">
                        <Icon name="arrowDown" />
                    </span>
                    Ingreso
                </Link>
                <Link to="/nuevo?type=expense" className="quick-item">
                    <span className="quick-dot">
                        <Icon name="arrowUp" />
                    </span>
                    Gasto
                </Link>
                <Link to="/movimientos" className="quick-item">
                    <span className="quick-dot">
                        <Icon name="list" />
                    </span>
                    Historial
                </Link>
                <button type="button" className="quick-item" onClick={reload} disabled={loading}>
                    <span className="quick-dot">
                        <Icon name="refresh" />
                    </span>
                    {loading ? "Cargando" : "Actualizar"}
                </button>
            </nav>

            {/* ---------- Gráficos ---------- */}
            <section className="dash-grid">
                <div className="card">
                    <div className="card-head">
                        <h2 className="card-title">Saldo acumulado</h2>
                        <span className="card-sub">{formatMonth(month)}</span>
                    </div>
                    {loading ? (
                        <ChartFallback height={280} />
                    ) : (
                        <Suspense fallback={<ChartFallback height={280} />}>
                            <BalanceChart labels={labels} series={balanceSeries} />
                        </Suspense>
                    )}
                </div>

                <div className="card">
                    <div className="card-head">
                        <h2 className="card-title">Gastos por categoría</h2>
                        <span className="card-sub">{formatMonth(month)}</span>
                    </div>

                    {loading ? (
                        <ChartFallback height={280} />
                    ) : categories.length === 0 ? (
                        <div className="empty">
                            <strong>Sin gastos este mes</strong>
                            <span>Cuando cargues uno, vas a ver cómo se reparte.</span>
                        </div>
                    ) : (
                        <>
                            <div className="donut">
                                <Suspense fallback={<ChartFallback height={200} />}>
                                    <DonutChart data={categories} height={200} />
                                </Suspense>
                                <div className="donut-center">
                                    <span className="donut-label">Total</span>
                                    <span className="donut-total num">{money(expenseTotal)}</span>
                                </div>
                            </div>

                            <ul className="legend">
                                {categories.slice(0, 6).map((c, i) => (
                                    <li key={c.name} className="legend-row">
                                        <span className="legend-dot" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                                        <span className="legend-name">{c.name}</span>
                                        <span className="legend-val num">{money(c.value)}</span>
                                        <span className="legend-pct">{Math.round((c.value / expenseTotal) * 100)}%</span>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            </section>

            <PlanSummary monthItems={monthItems} mask={hidden} />

            {/* ---------- Últimos movimientos ---------- */}
            <section className="card">
                <div className="card-head">
                    <h2 className="card-title">Últimos movimientos</h2>
                    <Link to="/movimientos" className="link-btn">
                        Ver todos
                    </Link>
                </div>

                {loading ? (
                    <div className="tx-skeletons">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="skeleton" style={{ height: 56 }} />
                        ))}
                    </div>
                ) : lastFive.length === 0 ? (
                    <div className="empty">
                        <strong>No hay movimientos en {formatMonth(month).toLowerCase()}</strong>
                        <Link to="/nuevo" className="btn btn-primary" style={{ marginTop: 10 }}>
                            Cargar el primero
                        </Link>
                    </div>
                ) : (
                    <div>
                        {lastFive.map((m) => (
                            <MovementRow key={m.id} movement={m} mask={hidden} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
