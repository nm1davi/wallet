import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import useMovements from "../hooks/useMovements.js";
import { useBudgets, useGoals } from "../hooks/usePlanning.js";
import Icon from "../components/Icon.jsx";
import Dialog from "../components/Dialog.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import MonthSwitch from "../components/MonthSwitch.jsx";
import Progress from "../components/Progress.jsx";
import { toneFor } from "../lib/budget.js";
import { useToast } from "../components/Toast.jsx";
import { CATEGORIES } from "../lib/categories.js";
import { formatARS } from "../lib/format.js";
import { expenseMapByCategory, filterMovementsByMonth } from "../utils/stats.js";
import "./Plan.css";

const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.name !== "Sueldo");

/* ------------------------------ Presupuestos ------------------------------ */
function BudgetRow({ category, icon, limit, spent, onSave }) {
    const [editing, setEditing] = useState(false);
    const [value, setValue] = useState("");
    const [busy, setBusy] = useState(false);

    const ratio = limit ? spent / limit : 0;
    const tone = toneFor(ratio);

    const startEdit = () => {
        setValue(limit ? String(limit) : "");
        setEditing(true);
    };

    const submit = async (e) => {
        e.preventDefault();
        const n = value === "" ? 0 : Number(value);
        if (Number.isNaN(n) || n < 0) return;
        setBusy(true);
        try {
            await onSave(category, n);
            setEditing(false);
        } finally {
            setBusy(false);
        }
    };

    return (
        <li className="budget">
            <div className="budget-top">
                <span className="budget-icon">
                    <Icon name={icon} size={19} />
                </span>
                <div className="budget-main">
                    <div className="budget-name">{category}</div>
                    <div className="budget-meta">
                        {limit ? (
                            <>
                                <span className="num">{formatARS(spent)}</span> de <span className="num">{formatARS(limit)}</span>
                            </>
                        ) : spent > 0 ? (
                            <>
                                Gastaste <span className="num">{formatARS(spent)}</span> · sin límite
                            </>
                        ) : (
                            "Sin límite"
                        )}
                    </div>
                </div>
                {!editing && (
                    <button type="button" className="btn btn-sm" onClick={startEdit}>
                        <Icon name={limit ? "pencil" : "plus"} size={15} />
                        {limit ? "Editar" : "Fijar límite"}
                    </button>
                )}
            </div>

            {limit > 0 && !editing && (
                <>
                    <Progress ratio={ratio} tone={tone} />
                    <div className={`budget-status ${tone}`}>
                        {ratio >= 1
                            ? `Te pasaste por ${formatARS(spent - limit)}`
                            : `Te quedan ${formatARS(limit - spent)} (${Math.round(ratio * 100)}% usado)`}
                    </div>
                </>
            )}

            {editing && (
                <form className="inline-form" onSubmit={submit}>
                    <label className="sr-only" htmlFor={`b-${category}`}>
                        Límite mensual de {category}
                    </label>
                    <input
                        id={`b-${category}`}
                        className="input"
                        type="number"
                        inputMode="numeric"
                        min="0"
                        placeholder="Límite mensual (vacío para quitarlo)"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        autoFocus
                    />
                    <button type="submit" className="btn btn-primary" disabled={busy}>
                        Guardar
                    </button>
                    <button type="button" className="btn" onClick={() => setEditing(false)} disabled={busy}>
                        Cancelar
                    </button>
                </form>
            )}
        </li>
    );
}

function BudgetsPanel() {
    const toast = useToast();
    const { items } = useMovements();
    const { budgets, loading, error, reload, save } = useBudgets();
    const [month, setMonth] = useState(() => new Date());

    const spentMap = useMemo(() => expenseMapByCategory(filterMovementsByMonth(items, month)), [items, month]);

    const totalLimit = Object.values(budgets).reduce((a, b) => a + b, 0);
    const totalSpent = Object.keys(budgets).reduce((a, c) => a + (spentMap[c] || 0), 0);
    const ratio = totalLimit ? totalSpent / totalLimit : 0;

    const handleSave = async (category, limit) => {
        try {
            await save(category, limit);
            toast.success(limit > 0 ? `Límite de ${category} guardado` : `Límite de ${category} quitado`);
        } catch (e) {
            console.error(e);
            toast.error("No se pudo guardar el límite.");
            throw e;
        }
    };

    // Primero las categorías con límite, ordenadas por uso.
    const rows = [...EXPENSE_CATEGORIES].sort((a, b) => {
        const ra = budgets[a.name] ? (spentMap[a.name] || 0) / budgets[a.name] : -1;
        const rb = budgets[b.name] ? (spentMap[b.name] || 0) / budgets[b.name] : -1;
        return rb - ra;
    });

    return (
        <section aria-label="Presupuestos" className="panel">
            <div className="panel-bar">
                <p className="panel-text">Poné un tope mensual por categoría y mirá cuánto llevás gastado.</p>
                <MonthSwitch value={month} onChange={setMonth} />
            </div>

            {error && (
                <div className="page-error">
                    {error}{" "}
                    <button type="button" className="link-btn" onClick={reload}>
                        Reintentar
                    </button>
                </div>
            )}

            {totalLimit > 0 && (
                <div className="card budget-total">
                    <div className="card-head">
                        <h2 className="card-title">Total presupuestado</h2>
                        <span className="card-sub num">
                            {formatARS(totalSpent)} de {formatARS(totalLimit)}
                        </span>
                    </div>
                    <Progress ratio={ratio} tone={toneFor(ratio)} />
                </div>
            )}

            <div className="card">
                {loading ? (
                    <div className="stack">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="skeleton" style={{ height: 64 }} />
                        ))}
                    </div>
                ) : (
                    <ul className="budget-list">
                        {rows.map((c) => (
                            <BudgetRow
                                key={c.name}
                                category={c.name}
                                icon={c.icon}
                                limit={budgets[c.name] || 0}
                                spent={spentMap[c.name] || 0}
                                onSave={handleSave}
                            />
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}

/* --------------------------------- Metas ---------------------------------- */
function GoalCard({ goal, onContribute, onDelete }) {
    const ratio = goal.target ? (goal.saved || 0) / goal.target : 0;
    const done = ratio >= 1;
    const remaining = Math.max(0, goal.target - (goal.saved || 0));

    return (
        <article className={`goal ${done ? "done" : ""}`}>
            <div className="goal-top">
                <span className="goal-icon">
                    <Icon name={done ? "check" : "target"} size={20} />
                </span>
                <div className="goal-main">
                    <h3 className="goal-name">{goal.name}</h3>
                    <div className="goal-meta">{done ? "¡Meta cumplida!" : `Faltan ${formatARS(remaining)}`}</div>
                </div>
                <button type="button" className="tx-delete goal-del" onClick={() => onDelete(goal)} aria-label={`Eliminar meta ${goal.name}`}>
                    <Icon name="trash" size={17} />
                </button>
            </div>

            <div className="goal-amount num">
                {formatARS(goal.saved || 0)}
                <span> de {formatARS(goal.target)}</span>
            </div>
            <Progress ratio={ratio} tone={done ? "ok" : "violet"} />

            <div className="goal-foot">
                <span className="goal-pct num">{Math.min(100, Math.round(ratio * 100))}%</span>
                {!done && (
                    <button type="button" className="btn btn-sm" onClick={() => onContribute(goal)}>
                        <Icon name="plus" size={15} /> Aportar
                    </button>
                )}
            </div>
        </article>
    );
}

function GoalsPanel() {
    const toast = useToast();
    const { goals, loading, error, reload, create, contribute, remove } = useGoals();

    const [creating, setCreating] = useState(false);
    const [contributing, setContributing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [busy, setBusy] = useState(false);
    const [name, setName] = useState("");
    const [target, setTarget] = useState("");
    const [amount, setAmount] = useState("");
    const [formError, setFormError] = useState("");

    const closeForms = () => {
        setCreating(false);
        setContributing(null);
        setName("");
        setTarget("");
        setAmount("");
        setFormError("");
    };

    const submitCreate = async (e) => {
        e.preventDefault();
        const t = Number(target);
        if (!name.trim()) return setFormError("Poné un nombre para la meta.");
        if (!t || t <= 0) return setFormError("Ingresá un monto objetivo mayor a 0.");
        setBusy(true);
        try {
            await create({ name: name.trim(), target: t });
            toast.success("Meta creada");
            closeForms();
        } catch (err) {
            console.error(err);
            setFormError("No se pudo crear la meta. Probá de nuevo.");
        } finally {
            setBusy(false);
        }
    };

    const submitContribution = async (e) => {
        e.preventDefault();
        const n = Number(amount);
        if (!n || n <= 0) return setFormError("Ingresá un monto mayor a 0.");
        setBusy(true);
        try {
            await contribute(contributing.id, n);
            toast.success("Aporte guardado");
            closeForms();
        } catch (err) {
            console.error(err);
            setFormError("No se pudo guardar el aporte. Probá de nuevo.");
        } finally {
            setBusy(false);
        }
    };

    const confirmDelete = async () => {
        setBusy(true);
        try {
            await remove(deleting.id);
            toast.success("Meta eliminada");
        } catch (err) {
            console.error(err);
            toast.error("No se pudo eliminar la meta.");
        } finally {
            setBusy(false);
            setDeleting(null);
        }
    };

    return (
        <section aria-label="Metas de ahorro" className="panel">
            <div className="panel-bar">
                <p className="panel-text">Apartá plata para lo que querés lograr y seguí tu avance.</p>
                <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
                    <Icon name="plus" size={18} /> Nueva meta
                </button>
            </div>

            {error && (
                <div className="page-error">
                    {error}{" "}
                    <button type="button" className="link-btn" onClick={reload}>
                        Reintentar
                    </button>
                </div>
            )}

            {loading ? (
                <div className="goal-grid">
                    {[0, 1].map((i) => (
                        <div key={i} className="skeleton" style={{ height: 190 }} />
                    ))}
                </div>
            ) : goals.length === 0 ? (
                <div className="card empty">
                    <strong>Todavía no tenés metas</strong>
                    <span>Creá la primera: un viaje, un fondo de emergencia, lo que sea.</span>
                </div>
            ) : (
                <div className="goal-grid">
                    {goals.map((g) => (
                        <GoalCard key={g.id} goal={g} onContribute={setContributing} onDelete={setDeleting} />
                    ))}
                </div>
            )}

            <Dialog open={creating} title="Nueva meta" onClose={closeForms}>
                <form className="dialog-form" onSubmit={submitCreate} noValidate>
                    <div className="field">
                        <label className="label" htmlFor="goal-name">
                            ¿Qué querés lograr?
                        </label>
                        <input id="goal-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Viaje a Bariloche" maxLength={60} autoFocus />
                    </div>
                    <div className="field">
                        <label className="label" htmlFor="goal-target">
                            Monto objetivo (ARS)
                        </label>
                        <input id="goal-target" className="input" type="number" inputMode="numeric" min="1" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="900000" />
                    </div>
                    {formError && <div className="form-error" role="alert">{formError}</div>}
                    <div className="confirm-actions">
                        <button type="button" className="btn" onClick={closeForms} disabled={busy}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={busy}>
                            {busy ? "Creando…" : "Crear meta"}
                        </button>
                    </div>
                </form>
            </Dialog>

            <Dialog open={!!contributing} title={contributing ? `Aportar a ${contributing.name}` : ""} onClose={closeForms}>
                <form className="dialog-form" onSubmit={submitContribution} noValidate>
                    <div className="field">
                        <label className="label" htmlFor="goal-amount">
                            Monto del aporte (ARS)
                        </label>
                        <input id="goal-amount" className="input" type="number" inputMode="numeric" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="50000" autoFocus />
                    </div>
                    <p className="confirm-text">El aporte suma a la meta; no crea un gasto en tus movimientos.</p>
                    {formError && <div className="form-error" role="alert">{formError}</div>}
                    <div className="confirm-actions">
                        <button type="button" className="btn" onClick={closeForms} disabled={busy}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={busy}>
                            {busy ? "Guardando…" : "Guardar aporte"}
                        </button>
                    </div>
                </form>
            </Dialog>

            <ConfirmDialog
                open={!!deleting}
                title="¿Eliminar esta meta?"
                message={deleting ? `Vas a perder el progreso de “${deleting.name}”. Esta acción no se puede deshacer.` : ""}
                confirmLabel="Eliminar"
                busy={busy}
                onConfirm={confirmDelete}
                onCancel={() => !busy && setDeleting(null)}
            />
        </section>
    );
}

/* --------------------------------- Página --------------------------------- */
const TABS = [
    { id: "presupuestos", label: "Presupuestos" },
    { id: "metas", label: "Metas de ahorro" },
];

export default function Plan() {
    const [params, setParams] = useSearchParams();
    const tab = params.get("tab") === "metas" ? "metas" : "presupuestos";

    return (
        <div className="plan">
            <header className="page-head">
                <div>
                    <p className="page-kicker">Controlá lo que gastás y ahorrá con objetivo</p>
                    <h1 className="page-title">Planificar</h1>
                </div>
                <div className="segment" role="group" aria-label="Sección">
                    {TABS.map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            className={tab === t.id ? "on" : ""}
                            aria-pressed={tab === t.id}
                            onClick={() => setParams(t.id === "metas" ? { tab: "metas" } : {}, { replace: true })}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </header>

            {tab === "metas" ? <GoalsPanel /> : <BudgetsPanel />}
        </div>
    );
}
