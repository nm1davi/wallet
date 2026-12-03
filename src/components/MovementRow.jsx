import Icon from "./Icon.jsx";
import { categoryIcon } from "../lib/categories.js";
import { formatARS, formatShortDate } from "../lib/format.js";
import "./ui.css";

/** Fila de movimiento reutilizada en Inicio y Movimientos. */
export default function MovementRow({ movement, onDelete, showDate = true, mask = false }) {
    const isExpense = movement.type === "expense";
    const category = movement.category || "Sin categoría";
    const amount = mask ? "••••" : formatARS(movement.amount);
    const meta = [showDate ? formatShortDate(movement.date) : null, movement.note].filter(Boolean).join(" · ");

    return (
        <article className="tx">
            <div className={`tx-icon ${isExpense ? "out" : "in"}`}>
                <Icon name={categoryIcon(movement.category)} size={20} />
            </div>

            <div className="tx-main">
                <div className="tx-title">{category}</div>
                {meta && <div className="tx-meta">{meta}</div>}
            </div>

            <div className={`tx-amount num ${isExpense ? "" : "pos"}`}>
                {isExpense ? "−" : "+"}
                {amount}
            </div>

            {onDelete && (
                <button type="button" className="tx-delete" onClick={() => onDelete(movement)} aria-label={`Eliminar ${category}`}>
                    <Icon name="trash" size={17} />
                </button>
            )}
        </article>
    );
}
