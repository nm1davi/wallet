import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { addMovement } from "../firebase/movements.js";
import { useAuth } from "../context/AuthContext.jsx";
import Icon from "../components/Icon.jsx";
import { useToast } from "../components/Toast.jsx";
import { CATEGORIES } from "../lib/categories.js";
import { toInputDate } from "../lib/format.js";
import "./NewMovement.css";

export default function NewMovement() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const { user } = useAuth();
    const toast = useToast();

    const [type, setType] = useState(params.get("type") === "income" ? "income" : "expense");
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState(params.get("type") === "income" ? "Sueldo" : "Comida");
    const [note, setNote] = useState("");
    const [date, setDate] = useState(() => toInputDate());
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const parsed = Number(amount);
        if (!user?.uid) return setError("No hay un usuario con sesión iniciada.");
        if (!amount || Number.isNaN(parsed) || parsed <= 0) return setError("Ingresá un monto mayor a 0.");

        try {
            setSaving(true);
            const [yyyy, mm, dd] = date.split("-").map(Number);
            await addMovement(user.uid, {
                type,
                amount: parsed,
                category,
                note: note.trim(),
                date: new Date(yyyy, mm - 1, dd),
            });
            toast.success(type === "income" ? "Ingreso guardado" : "Gasto guardado");
            navigate("/movimientos", { replace: true });
        } catch (err) {
            console.error(err);
            setError("No se pudo guardar el movimiento. Probá de nuevo.");
            setSaving(false);
        }
    };

    return (
        <div className="new">
            <header className="page-head">
                <div>
                    <p className="page-kicker">Registrá un ingreso o gasto en segundos</p>
                    <h1 className="page-title">Nuevo movimiento</h1>
                </div>
            </header>

            <form className="card new-form" onSubmit={handleSubmit} noValidate>
                <div className="type-toggle" role="group" aria-label="Tipo de movimiento">
                    <button type="button" className={type === "expense" ? "on expense" : ""} aria-pressed={type === "expense"} onClick={() => setType("expense")}>
                        <Icon name="arrowUp" size={16} /> Gasto
                    </button>
                    <button type="button" className={type === "income" ? "on income" : ""} aria-pressed={type === "income"} onClick={() => setType("income")}>
                        <Icon name="arrowDown" size={16} /> Ingreso
                    </button>
                </div>

                <div className="amount-field">
                    <label htmlFor="amount" className="label">
                        Monto en pesos
                    </label>
                    <div className="amount-wrap">
                        <span className="amount-prefix num">$</span>
                        <input
                            id="amount"
                            className="amount-input num"
                            type="number"
                            inputMode="decimal"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0"
                            min="1"
                            autoFocus
                        />
                    </div>
                </div>

                <fieldset className="field cats">
                    <legend className="label">Categoría</legend>
                    <div className="cat-grid">
                        {CATEGORIES.map((c) => (
                            <button
                                key={c.name}
                                type="button"
                                className={`cat ${category === c.name ? "on" : ""}`}
                                aria-pressed={category === c.name}
                                onClick={() => setCategory(c.name)}
                            >
                                <Icon name={c.icon} size={20} />
                                {c.name}
                            </button>
                        ))}
                    </div>
                </fieldset>

                <div className="grid-2">
                    <div className="field">
                        <label htmlFor="date" className="label">
                            Fecha
                        </label>
                        <input id="date" className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                    </div>

                    <div className="field">
                        <label htmlFor="note" className="label">
                            Nota (opcional)
                        </label>
                        <input id="note" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ej: almuerzo" maxLength={80} />
                    </div>
                </div>

                {error && (
                    <div className="form-error" role="alert">
                        {error}
                    </div>
                )}

                <div className="actions">
                    <button type="button" className="btn" onClick={() => navigate(-1)} disabled={saving}>
                        Cancelar
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        {saving ? "Guardando…" : "Guardar movimiento"}
                    </button>
                </div>
            </form>
        </div>
    );
}
