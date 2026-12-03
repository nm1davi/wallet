import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useBudgets, useGoals } from "../hooks/usePlanning.js";
import Icon from "./Icon.jsx";
import Progress from "./Progress.jsx";
import { toneFor } from "../lib/budget.js";
import { categoryIcon } from "../lib/categories.js";
import { formatARS } from "../lib/format.js";
import { expenseMapByCategory } from "../utils/stats.js";
import "./PlanSummary.css";

/** Resumen para el Inicio: los presupuestos más exigidos del mes y el avance de las metas. */
export default function PlanSummary({ monthItems, mask }) {
    const { budgets, loading: loadingBudgets } = useBudgets();
    const { goals, loading: loadingGoals } = useGoals();

    const budgetRows = useMemo(() => {
        const spent = expenseMapByCategory(monthItems);
        return Object.entries(budgets)
            .map(([name, limit]) => ({ name, limit, spent: spent[name] || 0, ratio: (spent[name] || 0) / limit }))
            .sort((a, b) => b.ratio - a.ratio)
            .slice(0, 3);
    }, [budgets, monthItems]);

    const money = (v) => (mask ? "••••" : formatARS(v));
    const visibleGoals = goals.filter((g) => (g.saved || 0) < g.target).slice(0, 2);

    return (
        <section className="dash-grid plan-sum" aria-label="Presupuestos y metas">
            <div className="card">
                <div className="card-head">
                    <h2 className="card-title">Presupuestos</h2>
                    <Link to="/planificar" className="link-btn">
                        Ver todos
                    </Link>
                </div>

                {loadingBudgets ? (
                    <div className="skeleton" style={{ height: 150 }} />
                ) : budgetRows.length === 0 ? (
                    <div className="empty">
                        <strong>Todavía no fijaste límites</strong>
                        <span>Poné un tope por categoría y seguí cuánto llevás gastado.</span>
                        <Link to="/planificar" className="btn" style={{ marginTop: 10 }}>
                            Fijar un límite
                        </Link>
                    </div>
                ) : (
                    <ul className="ps-list">
                        {budgetRows.map((b) => (
                            <li key={b.name} className="ps-item">
                                <div className="ps-row">
                                    <span className="ps-name">
                                        <Icon name={categoryIcon(b.name)} size={17} />
                                        {b.name}
                                    </span>
                                    <span className={`ps-state ${toneFor(b.ratio)}`}>
                                        {b.ratio >= 1 ? "Superado" : `${Math.round(b.ratio * 100)}%`}
                                    </span>
                                </div>
                                <Progress ratio={b.ratio} tone={toneFor(b.ratio)} />
                                <span className="ps-meta num">
                                    {money(b.spent)} de {money(b.limit)}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="card">
                <div className="card-head">
                    <h2 className="card-title">Metas de ahorro</h2>
                    <Link to="/planificar?tab=metas" className="link-btn">
                        Ver todas
                    </Link>
                </div>

                {loadingGoals ? (
                    <div className="skeleton" style={{ height: 150 }} />
                ) : visibleGoals.length === 0 ? (
                    <div className="empty">
                        <strong>{goals.length ? "¡Cumpliste todas tus metas!" : "Todavía no tenés metas"}</strong>
                        <span>{goals.length ? "Creá una nueva para seguir ahorrando." : "Un viaje, un fondo de emergencia, lo que quieras lograr."}</span>
                        <Link to="/planificar?tab=metas" className="btn" style={{ marginTop: 10 }}>
                            Crear una meta
                        </Link>
                    </div>
                ) : (
                    <ul className="ps-list">
                        {visibleGoals.map((g) => {
                            const ratio = (g.saved || 0) / g.target;
                            return (
                                <li key={g.id} className="ps-item">
                                    <div className="ps-row">
                                        <span className="ps-name">
                                            <Icon name="target" size={17} />
                                            {g.name}
                                        </span>
                                        <span className="ps-state violet">{Math.round(ratio * 100)}%</span>
                                    </div>
                                    <Progress ratio={ratio} tone="violet" />
                                    <span className="ps-meta num">
                                        {money(g.saved || 0)} de {money(g.target)}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </section>
    );
}
