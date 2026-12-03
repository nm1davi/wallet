import { useEffect, useRef } from "react";
import "./ui.css";

/** Diálogo de confirmación accesible basado en <dialog> (reemplaza confirm()). */
export default function ConfirmDialog({ open, title, message, confirmLabel, busy, onConfirm, onCancel }) {
    const ref = useRef(null);

    useEffect(() => {
        const dlg = ref.current;
        if (!dlg) return;
        if (open && !dlg.open) dlg.showModal();
        if (!open && dlg.open) dlg.close();
    }, [open]);

    return (
        <dialog ref={ref} className="confirm" onCancel={onCancel} onClick={(e) => e.target === ref.current && onCancel()}>
            <h3 className="confirm-title">{title}</h3>
            <p className="confirm-text">{message}</p>
            <div className="confirm-actions">
                <button type="button" className="btn" onClick={onCancel} disabled={busy}>
                    Cancelar
                </button>
                <button type="button" className="btn btn-primary" onClick={onConfirm} disabled={busy}>
                    {busy ? "Eliminando…" : confirmLabel}
                </button>
            </div>
        </dialog>
    );
}
