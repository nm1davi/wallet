import { useEffect, useMemo, useState, useRef } from "react";
import { listMovements, deleteMovement } from "../firebase/movements.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Movements.css";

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

function formatMonthLabel(monthValue) {
    if (!monthValue) return "";

    const [year, month] = monthValue.split("-");
    const monthIndex = Number(month) - 1;

    const months = [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre",
    ];

    return `${months[monthIndex].toUpperCase().slice(0, 3)} ${year}`;
}

function getCurrentMonthValue() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${yyyy}-${mm}`;
}

function isMovementInMonth(dateValue, monthValue) {
    const d = dateValue?.toDate ? dateValue.toDate() : dateValue;
    if (!(d instanceof Date) || !monthValue) return false;

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${yyyy}-${mm}` === monthValue;
}

export default function Movements() {
    const { user } = useAuth();

    const monthInputRef = useRef(null);
    const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthValue());
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = async () => {
        if (!user?.uid) return;
        setError("");
        setLoading(true);
        try {
            const data = await listMovements(user.uid);
            setItems(data);
        } catch (e) {
            console.error(e);
            setError("No se pudieron cargar los movimientos.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, [user?.uid]);

    const filteredItems = useMemo(() => {
        return items.filter((m) => isMovementInMonth(m.date, selectedMonth));
    }, [items, selectedMonth]);

    const totals = useMemo(() => {
        let income = 0;
        let expense = 0;

        for (const m of filteredItems) {
            const amt = Number(m.amount || 0);
            if (m.type === "income") income += amt;
            else expense += amt;
        }

        return { income, expense, balance: income - expense };
    }, [filteredItems]);

    const handleDelete = async (id) => {
        if (!user?.uid) return;
        const ok = confirm("¿Eliminar este movimiento?");
        if (!ok) return;

        try {
            await deleteMovement(user.uid, id);
            setItems((prev) => prev.filter((x) => x.id !== id));
        } catch (e) {
            console.error(e);
            alert("No se pudo eliminar.");
        }
    };

    return (
        <div className="mov-page">
            <header className="mov-header">
                <div className="mov-title">
                    <h2 className="mov-h2">Movimientos</h2>
                    <span className="mov-chip">{filteredItems.length} registros</span>
                </div>

                <div className="mov-actions">
                    <>
                        <button
                            className="btn-month"
                            onClick={() => monthInputRef.current?.showPicker()}
                        >
                            📅 {formatMonthLabel(selectedMonth)}
                        </button>

                        <input
                            ref={monthInputRef}
                            type="month"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            style={{ display: "none" }}
                        />
                    </>

                    <button className="btn-ghost" onClick={load} disabled={loading}>
                        {loading ? "Cargando..." : "Recargar"}
                    </button>
                </div>
            </header>

            <section className="mov-summary">
                <div className="sum-card">
                    <span className="sum-label">Ingresos</span>
                    <span className="sum-value income">+{formatARS(totals.income)}</span>
                </div>
                <div className="sum-card">
                    <span className="sum-label">Gastos</span>
                    <span className="sum-value expense">-{formatARS(totals.expense)}</span>
                </div>
                <div className="sum-card">
                    <span className="sum-label">Balance</span>
                    <span className="sum-value">{formatARS(totals.balance)}</span>
                </div>
            </section>

            {error && <div className="mov-error">{error}</div>}

            <div className="mov-card">
                {loading ? (
                    <div className="mov-empty">
                        <div className="empty-title">Cargando movimientos…</div>
                        <div className="empty-sub">Un segundo y te los traigo.</div>
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="mov-empty">
                        <div className="empty-title">Todavía no tenés movimientos</div>
                        <div className="empty-sub">Cuando cargues uno, lo vas a ver acá.</div>
                    </div>
                ) : (
                    <div className="mov-list">
                        {filteredItems.map((m) => {
                            const isExpense = m.type === "expense";
                            return (
                                <article key={m.id} className="mov-item">
                                    <div className={`mov-dot ${isExpense ? "dot-expense" : "dot-income"}`} />

                                    <div className="mov-main">
                                        <div className="mov-line1">
                                            <span className="mov-cat">{m.category || "Sin categoría"}</span>
                                            <span className="mov-date">{formatDate(m.date)}</span>
                                        </div>
                                        {m.note ? <div className="mov-note">{m.note}</div> : null}
                                    </div>

                                    <div className={`mov-amount ${isExpense ? "amount-expense" : "amount-income"}`}>
                                        {isExpense ? "-" : "+"}
                                        {formatARS(m.amount || 0)}
                                    </div>

                                    <button
                                        className="btn-delete"
                                        onClick={() => handleDelete(m.id)}
                                        title="Eliminar movimiento"
                                    >
                                        ✕
                                    </button>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}