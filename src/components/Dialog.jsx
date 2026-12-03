import { useEffect, useRef } from "react";
import "./ui.css";

/** Diálogo genérico basado en <dialog>: foco atrapado, Esc y clic afuera para cerrar. */
export default function Dialog({ open, title, onClose, children }) {
    const ref = useRef(null);

    useEffect(() => {
        const dlg = ref.current;
        if (!dlg) return;
        if (open && !dlg.open) dlg.showModal();
        if (!open && dlg.open) dlg.close();
    }, [open]);

    return (
        <dialog ref={ref} className="confirm" onCancel={onClose} onClick={(e) => e.target === ref.current && onClose()}>
            <h3 className="confirm-title">{title}</h3>
            {open && children}
        </dialog>
    );
}
