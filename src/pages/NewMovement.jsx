import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addMovement } from "../firebase/movements.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./NewMovement.css";

export default function NewMovement() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [type, setType] = useState("expense"); // expense | income
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("Otros");
    const [note, setNote] = useState("");
    const [date, setDate] = useState(() => {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd}`;
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const parsedAmount = Number(amount);

        if (!user?.uid) return setError("No hay usuario autenticado.");
        if (!amount || Number.isNaN(parsedAmount) || parsedAmount <= 0)
            return setError("Ingresá un monto válido mayor a 0.");

        try {
            setSaving(true);
            const [yyyy, mm, dd] = date.split("-").map(Number);
            const dateObj = new Date(yyyy, mm - 1, dd);

            await addMovement(user.uid, {
                type,
                amount: parsedAmount,
                category,
                note: note.trim(),
                date: dateObj,
            });

            navigate("/movimientos", { replace: true });
        } catch (err) {
            console.error(err);
            setError("No se pudo guardar el movimiento.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="newMovement-page">
            <div className="newMovement-card">
                <header className="newMovement-header">
                    <h2 className="title-newMovement">NUEVO MOVIMIENTO</h2>
                    <p className="subtitle-newMovement">Registrá un ingreso o gasto en segundos.</p>
                </header>

                <form className="movement-form" onSubmit={handleSubmit}>
                    {/* Toggle tipo */}
                    <div className="type-toggle" role="group" aria-label="Tipo de movimiento">
                        <button
                            type="button"
                            className={`toggle-btn ${type === "expense" ? "active expense" : ""}`}
                            onClick={() => setType("expense")}
                        >
                            Gasto
                        </button>
                        <button
                            type="button"
                            className={`toggle-btn ${type === "income" ? "active income" : ""}`}
                            onClick={() => setType("income")}
                        >
                            Ingreso
                        </button>
                    </div>

                    {/* Monto destacado */}
                    <div className="field">
                        <label className="label">Monto (ARS)</label>
                        <div className="amount-wrap">
                            <span className="amount-prefix">$</span>
                            <input
                                className="input amount-input"
                                type="number"
                                inputMode="numeric"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="30000"
                                min="1"
                            />
                        </div>
                    </div>

                    {/* Grilla 2 columnas */}
                    <div className="grid-2">
                        <div className="field">
                            <label className="label">Categoría</label>
                            <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                                <option>Comida</option>
                                <option>Transporte</option>
                                <option>Supermercado</option>
                                <option>Servicios</option>
                                <option>Suscripciones</option>
                                <option>Salud</option>
                                <option>Ocio</option>
                                <option>Hogar</option>
                                <option>Alquiler</option>
                                <option>Impuestos</option>
                                <option>Sueldo</option>
                                <option>Otros</option>
                            </select>
                        </div>

                        <div className="field">
                            <label className="label">Fecha</label>
                            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                        </div>
                    </div>

                    <div className="field">
                        <label className="label">Nota (opcional)</label>
                        <input
                            className="input"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Ej: almuerzo"
                        />
                    </div>

                    {error && <div className="form-error">{error}</div>}

                    <div className="actions">
                        <button type="button" className="btn-secondary" onClick={() => navigate(-1)} disabled={saving}>
                            Cancelar
                        </button>
                        <button type="submit" className="btn-primary" disabled={saving}>
                            {saving ? "Guardando..." : "Guardar movimiento"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}