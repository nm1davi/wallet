import { useEffect, useMemo, useState } from "react";
import ReactECharts from "echarts-for-react";
import { useAuth } from "../context/AuthContext.jsx";
import { listMovements } from "../firebase/movements.js";
import {
    filterMovementsByMonth,
    computeTotals,
    groupExpensesByCategory,
    buildDailyBalanceSeries,
    addMonths,
    formatMonth
} from "../utils/stats.js";
import { Link } from "react-router-dom";
import "./Dashboard.css";


function formatARS(value) {
    try {
        return new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "ARS",
            maximumFractionDigits: 0,
        }).format(value);
    } catch {
        return `$ ${value}`;
    }
}

function formatDate(dateValue) {
    const d = dateValue?.toDate ? dateValue.toDate() : dateValue;
    if (!(d instanceof Date)) return "";
    return d.toLocaleDateString("es-AR");
}

function KpiCard({ title, value, sub, variant = "balance" }) {
    return (
        <div className="kpi-card">
            <div className="kpi-top">
                <div className="kpi-title">{title}</div>
                <div className={`kpi-dot ${variant}`} />
            </div>
            <div className={`kpi-value ${variant}`}>{value}</div>
            {sub ? <div className="kpi-sub">{sub}</div> : null}
        </div>
    );
}

export default function Dashboard() {
    const { user } = useAuth();
    const [all, setAll] = useState([]);
    const [loading, setLoading] = useState(true);

    // ✅ Mes seleccionado
    const [selectedMonth, setSelectedMonth] = useState(() => new Date());

    const load = async () => {
        if (!user?.uid) return;
        setLoading(true);
        try {
            const data = await listMovements(user.uid);
            setAll(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.uid]);

    // ✅ Movimientos del mes seleccionado
    const monthMovements = useMemo(
        () => filterMovementsByMonth(all, selectedMonth),
        [all, selectedMonth]
    );

    const totals = useMemo(() => computeTotals(monthMovements), [monthMovements]);

    const categoryData = useMemo(
        () => groupExpensesByCategory(monthMovements),
        [monthMovements]
    );

    const { labels, balanceSeries } = useMemo(
        () => buildDailyBalanceSeries(monthMovements, selectedMonth),
        [monthMovements, selectedMonth]
    );

    const balanceStats = useMemo(() => {
        if (!balanceSeries.length) {
            return {
                current: 0,
                min: 0,
                max: 0,
            };
        }

        return {
            current: balanceSeries[balanceSeries.length - 1],
            min: Math.min(...balanceSeries),
            max: Math.max(...balanceSeries),
        };
    }, [balanceSeries]);

    // ✅ Últimos 5 pero del mes seleccionado
    const last5 = useMemo(() => monthMovements.slice(0, 5), [monthMovements]);

    const balanceOption = useMemo(
        () => ({
            tooltip: {
                trigger: "axis",
                formatter: (params) => {
                    const point = params?.[0];
                    if (!point) return "";
                    return `Día ${point.axisValue}<br/>Saldo: ${formatARS(point.data)}`;
                },
                backgroundColor: "rgba(17,17,17,0.95)",
                borderColor: "rgba(255,255,255,0.08)",
                textStyle: {
                    color: "#fff",
                },
            },
            grid: {
                left: 55,
                right: 20,
                top: 20,
                bottom: 35,
            },
            xAxis: {
                type: "category",
                data: labels,
                boundaryGap: false,
                axisLine: {
                    lineStyle: { color: "rgba(255,255,255,0.12)" },
                },
                axisLabel: {
                    color: "rgba(255,255,255,0.55)",
                },
                axisTick: {
                    show: false,
                },
            },
            yAxis: {
                type: "value",
                axisLine: {
                    show: false,
                },
                splitLine: {
                    lineStyle: {
                        color: "rgba(255,255,255,0.12)",
                    },
                },
                axisLabel: {
                    color: "rgba(255,255,255,0.55)",
                    formatter: (value) =>
                        new Intl.NumberFormat("es-AR", {
                            maximumFractionDigits: 0,
                        }).format(value),
                },
            },
            series: [
                {
                    name: "Saldo",
                    type: "line",
                    smooth: true,
                    data: balanceSeries,
                    symbol: "circle",
                    symbolSize: 7,
                    lineStyle: {
                        width: 3,
                        color: "#5B7CFA",
                    },
                    itemStyle: {
                        color: "#5B7CFA",
                        borderColor: "#DCE5FF",
                        borderWidth: 2,
                    },
                    areaStyle: {
                        opacity: 0.18,
                        color: "#5B7CFA",
                    },
                    markLine: {
                        silent: true,
                        symbol: "none",
                        lineStyle: {
                            color: "rgba(255,255,255,0.18)",
                            type: "dashed",
                        },
                        data: [{ yAxis: 0 }],
                    },
                    emphasis: {
                        focus: "series",
                    },
                },
            ],
        }),
        [labels, balanceSeries]
    );

    const totalCategoryExpense = categoryData.reduce((acc, item) => acc + item.value, 0);

    const donutColors = [
        "#5B7CFA", // azul
        "#B6D932", // verde lima
        "#F5A147", // naranja
        "#59608A", // gris azulado
        "#9B7BFF", // violeta
        "#30C7B5", // turquesa
        "#FF6B6B", // rojo coral
        "#FFD166", // amarillo
        "#7ED957", // verde
        "#FF9F1C", // naranja fuerte
        "#A78BFA", // violeta claro
        "#22C55E", // verde fuerte
    ];

    const donutOption = useMemo(
        () => ({
            color: donutColors,
            tooltip: {
                trigger: "item",
                formatter: ({ name, value, percent }) =>
                    `${name}<br/>${formatARS(value)} · ${percent}%`,
            },
            legend: {
                show: false,
            },
            series: [
                {
                    name: "Gastos por categoría",
                    type: "pie",
                    radius: ["50%", "72%"],
                    center: ["50%", "45%"],
                    avoidLabelOverlap: true,
                    itemStyle: {
                        borderRadius: 10,
                        borderColor: "#111",
                        borderWidth: 2,
                    },
                    label: {
                        show: false,
                    },
                    emphasis: {
                        scale: true,
                        label: {
                            show: false,
                        },
                    },
                    labelLine: {
                        show: false,
                    },
                    data: categoryData,
                },
            ],
        }),
        [categoryData]
    );

    const savingValue = totals.income - totals.expense;

    return (
        <div className="dash-page">
            <header className="dash-header">
                <div className="dash-title">
                    <h2 className="dash-h2">DASHBOARD</h2>

                    {/* ✅ Selector mes */}
                    <div className="month-switch">
                        <button
                            className="month-arrow"
                            onClick={() => setSelectedMonth((m) => addMonths(m, -1))}
                            aria-label="Mes anterior"
                            type="button"
                        >
                            ←
                        </button>

                        <div className="month-label">
                            {formatMonth(selectedMonth)}
                        </div>

                        <button
                            className="month-arrow"
                            onClick={() => setSelectedMonth((m) => addMonths(m, 1))}
                            aria-label="Mes siguiente"
                            type="button"
                        >
                            →
                        </button>

                        <button
                            className="month-today"
                            type="button"
                            onClick={() => setSelectedMonth(new Date())}
                        >
                            Hoy
                        </button>
                    </div>
                </div>

                <button className="btn-ghost" onClick={load} disabled={loading}>
                    {loading ? "Cargando..." : "Recargar"}
                </button>
            </header>

            {loading ? (
                <div className="dash-loading">
                    <div className="loading-title">Cargando tu resumen…</div>
                    <div className="loading-sub">Un segundo y lo tenés listo.</div>
                </div>
            ) : (
                <>
                    <section className="kpis">
                        <KpiCard title="Saldo (mes)" value={formatARS(totals.balance)} variant="balance" />
                        <KpiCard title="Ingresos (mes)" value={`+${formatARS(totals.income)}`} variant="income" />
                        <KpiCard title="Gastos (mes)" value={`-${formatARS(totals.expense)}`} variant="expense" />
                        <KpiCard
                            title="Ahorro (mes)"
                            value={formatARS(savingValue)}
                            sub="Ingresos - Gastos"
                            variant={savingValue >= 0 ? "income" : "expense"}
                        />
                    </section>

                    <section className="dash-grid">
                        <div className="glass-card">
                            <div className="card-head">
                                <div className="card-title">Saldo acumulado</div>
                                <div className="card-sub">{formatMonth(selectedMonth)}</div>
                            </div>

                            <div className="balance-stats">
                                <div className="balance-stat">
                                    <span className="balance-stat-label">Saldo actual</span>
                                    <span className="balance-stat-value">{formatARS(balanceStats.current)}</span>
                                </div>

                                <div className="balance-stat">
                                    <span className="balance-stat-label">Pico más bajo</span>
                                    <span className="balance-stat-value negative">{formatARS(balanceStats.min)}</span>
                                </div>

                                <div className="balance-stat">
                                    <span className="balance-stat-label">Pico más alto</span>
                                    <span className="balance-stat-value positive">{formatARS(balanceStats.max)}</span>
                                </div>
                            </div>

                            <ReactECharts option={balanceOption} style={{ height: 320 }} />
                        </div>

                        <div className="glass-card">
                            <div className="card-head">
                                <div className="card-title">Gastos por categoría</div>
                                <div className="card-sub">{formatMonth(selectedMonth)}</div>
                            </div>

                            {categoryData.length === 0 ? (
                                <div className="empty-mini">Todavía no hay gastos este mes.</div>
                            ) : (
                                <>
                                    <ReactECharts option={donutOption} style={{ height: 320 }} />

                                    <div className="category-summary">
                                        {categoryData.map((item, index) => {
                                            const percent = totalCategoryExpense
                                                ? ((item.value / totalCategoryExpense) * 100).toFixed(0)
                                                : 0;

                                            const color = donutColors[index % donutColors.length];

                                            return (
                                                <div key={item.name} className="category-row">
                                                    <div className="category-left">
                                                        <span
                                                            className="category-dot"
                                                            style={{ backgroundColor: color }}
                                                        />
                                                        <span className="category-name">{item.name}</span>
                                                    </div>

                                                    <div className="category-right">
                                                        <span className="category-value">{formatARS(item.value)}</span>
                                                        <span
                                                            className="category-percent"
                                                            style={{ color }}
                                                        >
                                                            {percent}%
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </>
                            )}
                        </div>
                    </section>

                    <section className="glass-card">
                        <div className="last-head">
                            <div>
                                <div className="card-title">Últimos movimientos</div>
                                <div className="card-sub">{formatMonth(selectedMonth)}</div>
                            </div>

                            <Link to="/movimientos" className="link-more">
                                Ver todos →
                            </Link>
                        </div>

                        {last5.length === 0 ? (
                            <div className="empty-mini">No hay movimientos en este mes.</div>
                        ) : (
                            <div className="last-list">
                                {last5.map((m) => {
                                    const isExpense = m.type === "expense";
                                    return (
                                        <article key={m.id} className="last-item">
                                            <div className={`mov-dot ${isExpense ? "expense" : "income"}`} />

                                            <div className="last-main">
                                                <div className="last-line1">
                                                    <span className="last-cat">{m.category || "Sin categoría"}</span>
                                                    <span className="last-date">· {formatDate(m.date)}</span>
                                                </div>
                                                {m.note ? <div className="last-note">{m.note}</div> : null}
                                            </div>

                                            <div className={`last-amount ${isExpense ? "expense" : "income"}`}>
                                                {isExpense ? "-" : "+"}
                                                {formatARS(m.amount || 0)}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}