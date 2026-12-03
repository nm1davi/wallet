import Icon from "./Icon.jsx";
import { addMonths, formatMonth, isSameMonth } from "../utils/stats.js";
import "./ui.css";

export default function MonthSwitch({ value, onChange }) {
    const isCurrent = isSameMonth(value, new Date());

    return (
        <div className="month-switch" role="group" aria-label="Seleccionar mes">
            <button type="button" className="month-arrow" onClick={() => onChange(addMonths(value, -1))} aria-label="Mes anterior">
                <Icon name="left" size={18} />
            </button>

            <div className="month-label" aria-live="polite">
                {formatMonth(value)} <span className="month-year">{value.getFullYear()}</span>
            </div>

            <button type="button" className="month-arrow" onClick={() => onChange(addMonths(value, 1))} aria-label="Mes siguiente">
                <Icon name="right" size={18} />
            </button>

            {!isCurrent && (
                <button type="button" className="month-today" onClick={() => onChange(new Date())}>
                    Hoy
                </button>
            )}
        </div>
    );
}
