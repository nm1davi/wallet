import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useMovements from "../hooks/useMovements.js";
import Icon from "../components/Icon.jsx";
import MonthSwitch from "../components/MonthSwitch.jsx";
import MovementRow from "../components/MovementRow.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Dialog from "../components/Dialog.jsx";
import { movementsToCsv, downloadFile, openPrintReport } from "../lib/export.js";
import { useToast } from "../components/Toast.jsx";
import { dayKey, formatARS, formatDayHeading } from "../lib/format.js";
import { filterMovementsByMonth, computeTotals, formatMonth } from "../utils/stats.js";
import "./Movements.css";

const FILTERS = [
    { id: "all", label: "Todos" },
    { id: "income", label: "Ingresos" },
    { id: "expense", label: "Gastos" },
];

export default function Movements() {
    const { items, loading, error, reload, remove } = useMovements();
    const toast = useToast();

    const [month, setMonth] = useState(() => new Date());
    const [filter, setFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [pending, setPending] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [exporting, setExporting] = useState(false);

    const monthItems = useMemo(() => filterMovementsByMonth(items, month), [items, month]);
    const totals = useMemo(() => computeTotals(monthItems), [monthItems]);

    const visible = useMemo(() => {
        const q = search.trim().toLowerCase();
        return monthItems.filter((m) => {
            if (filter !== "all" && m.type !== filter) return false;
            if (!q) return true;
            return `${m.category ?? ""} ${m.note ?? ""}`.toLowerCase().includes(q);
        });
    }, [monthItems, filter, search]);

    // Agrupado por día, con el neto de cada jornada.
    const groups = useMemo(() => {
        const map = new Map();
        for (const m of visible) {
            const key = dayKey(m.date);
            if (!map.has(key)) map.set(key, { key, date: m.date, rows: [] });
            map.get(key).rows.push(m);
        }
        return [...map.values()].map((g) => ({ ...g, net: computeTotals(g.rows).balance }));
    }, [visible]);

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            await remove(pending.id);
            toast.success("Movimiento eliminado");
        } catch (e) {
            console.error(e);
            toast.error("No se pudo eliminar. Probá de nuevo.");
        } finally {
            setDeleting(false);
            setPending(null);
        }
    };

    const exportLabel = `${formatMonth(month)} ${month.getFullYear()}`;
    const fileStem = `fm-wallet-${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;

    const exportCsv = () => {
        downloadFile(`${fileStem}.csv`, movementsToCsv(monthItems), "text/csv;charset=utf-8");
        toast.success("CSV descargado");
        setExporting(false);
    };

    const exportPdf = () => {
        const ok = openPrintReport({ title: `Movimientos de ${exportLabel}`, movements: monthItems });
        if (!ok) toast.error("El navegador bloqueó la ventana. Permití las ventanas emergentes.");
        setExporting(false);
    };

    return (
        <div className="mov">
            <header className="page-head">
                <div>
                    <p className="page-kicker">{monthItems.length} registros este mes</p>
                    <h1 className="page-title">Movimientos</h1>
                </div>
                <div className="head-actions">
                    <MonthSwitch value={month} onChange={setMonth} />
                    <button type="button" className="btn" onClick={() => setExporting(true)} disabled={monthItems.length === 0}>
                        <Icon name="download" size={18} />
                        Exportar
                    </button>
                </div>
            </header>

            <section className="mov-summary" aria-label="Resumen del mes">
                <div className="sum">
                    <span className="sum-label">Ingresos</span>
                    <span className="sum-value num pos">+{formatARS(totals.income)}</span>
                </div>
                <div className="sum">
                    <span className="sum-label">Gastos</span>
                    <span className="sum-value num neg">−{formatARS(totals.expense)}</span>
                </div>
                <div className="sum">
                    <span className="sum-label">Balance</span>
                    <span className="sum-value num">{formatARS(totals.balance)}</span>
                </div>
            </section>

            <div className="toolbar">
                <label className="search">
                    <Icon name="search" size={18} />
                    <span className="sr-only">Buscar movimientos</span>
                    <input
                        type="search"
                        placeholder="Buscar por categoría o nota"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </label>

                <div className="segment" role="group" aria-label="Filtrar por tipo">
                    {FILTERS.map((f) => (
                        <button
                            key={f.id}
                            type="button"
                            className={filter === f.id ? "on" : ""}
                            aria-pressed={filter === f.id}
                            onClick={() => setFilter(f.id)}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {error && (
                <div className="page-error">
                    {error}{" "}
                    <button type="button" className="link-btn" onClick={reload}>
                        Reintentar
                    </button>
                </div>
            )}

            <section className="card mov-list">
                {loading ? (
                    <div className="mov-skeletons">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="skeleton" style={{ height: 58 }} />
                        ))}
                    </div>
                ) : groups.length === 0 ? (
                    <div className="empty">
                        <strong>{monthItems.length === 0 ? "Todavía no hay movimientos" : "Nada coincide con tu búsqueda"}</strong>
                        <span>
                            {monthItems.length === 0
                                ? "Cuando cargues uno, lo vas a ver acá."
                                : "Probá con otra palabra o cambiá el filtro."}
                        </span>
                        {monthItems.length === 0 && (
                            <Link to="/nuevo" className="btn btn-primary" style={{ marginTop: 10 }}>
                                Cargar movimiento
                            </Link>
                        )}
                    </div>
                ) : (
                    groups.map((g) => (
                        <div key={g.key} className="day">
                            <div className="day-head">
                                <h2 className="day-title">{formatDayHeading(g.date)}</h2>
                                <span className={`day-net num ${g.net >= 0 ? "pos" : "neg"}`}>
                                    {g.net >= 0 ? "+" : "−"}
                                    {formatARS(Math.abs(g.net))}
                                </span>
                            </div>
                            {g.rows.map((m) => (
                                <MovementRow key={m.id} movement={m} showDate={false} onDelete={setPending} />
                            ))}
                        </div>
                    ))
                )}
            </section>

            <Dialog open={exporting} title={`Exportar ${exportLabel}`} onClose={() => setExporting(false)}>
                <p className="confirm-text">
                    {monthItems.length} movimientos del mes. El PDF se abre como informe: elegí "Guardar como PDF" al imprimir.
                </p>
                <div className="export-options">
                    <button type="button" className="btn" onClick={exportCsv}>
                        <Icon name="download" size={18} /> Descargar CSV
                    </button>
                    <button type="button" className="btn btn-primary" onClick={exportPdf}>
                        <Icon name="receipt" size={18} /> Crear PDF
                    </button>
                </div>
            </Dialog>

            <ConfirmDialog
                open={!!pending}
                title="¿Eliminar este movimiento?"
                message={
                    pending
                        ? `${pending.category || "Sin categoría"} por ${formatARS(pending.amount)}. Esta acción no se puede deshacer.`
                        : ""
                }
                confirmLabel="Eliminar"
                busy={deleting}
                onConfirm={confirmDelete}
                onCancel={() => !deleting && setPending(null)}
            />
        </div>
    );
}
