import { formatARS, toDate } from "./format.js";
import { computeTotals } from "../utils/stats.js";

const TYPE_LABEL = { income: "Ingreso", expense: "Gasto" };

const isoDate = (value) => {
    const d = toDate(value);
    if (!d) return "";
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mm}-${dd}`;
};

// Evita que una nota que empiece con = + - @ se interprete como fórmula al abrir el CSV en Excel.
const csvCell = (value) => {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
};

export function movementsToCsv(movements) {
    const header = ["Fecha", "Tipo", "Categoría", "Nota", "Monto"];
    const rows = movements.map((m) => [
        isoDate(m.date),
        TYPE_LABEL[m.type] ?? m.type,
        m.category || "Sin categoría",
        m.note || "",
        Number(m.amount) || 0,
    ]);
    // Separador ";" y BOM: Excel en español lo abre bien y respeta los acentos.
    return "﻿" + [header, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n");
}

export function downloadFile(filename, content, mime) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Abre un informe imprimible; desde el diálogo de impresión se elige "Guardar como PDF". */
export function openPrintReport({ title, movements }) {
    const totals = computeTotals(movements);
    const rows = movements
        .map((m) => {
            const out = m.type === "expense";
            return `<tr>
                <td>${esc(isoDate(m.date))}</td>
                <td>${esc(m.category || "Sin categoría")}</td>
                <td>${esc(m.note)}</td>
                <td class="amt ${out ? "out" : "in"}">${out ? "−" : "+"}${esc(formatARS(m.amount))}</td>
            </tr>`;
        })
        .join("");

    const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
  body{font-family:system-ui,sans-serif;color:#1a1215;margin:32px}
  h1{margin:0 0 4px;font-size:22px} .sub{color:#7d7378;margin-bottom:20px}
  .sum{display:flex;gap:28px;margin-bottom:20px} .sum div span{display:block;font-size:12px;color:#7d7378}
  .sum b{font-size:18px} table{width:100%;border-collapse:collapse;font-size:13px}
  th{text-align:left;border-bottom:2px solid #1a1215;padding:8px 6px} td{border-bottom:1px solid #e6dde0;padding:8px 6px}
  .amt{text-align:right;white-space:nowrap} .in{color:#0a8a5f} .out{color:#c01b3d}
</style></head><body>
<h1>FM Wallet</h1><div class="sub">${esc(title)}</div>
<div class="sum">
  <div><span>Ingresos</span><b>${esc(formatARS(totals.income))}</b></div>
  <div><span>Gastos</span><b>${esc(formatARS(totals.expense))}</b></div>
  <div><span>Balance</span><b>${esc(formatARS(totals.balance))}</b></div>
</div>
<table><thead><tr><th>Fecha</th><th>Categoría</th><th>Nota</th><th class="amt">Monto</th></tr></thead><tbody>${rows}</tbody></table>
<script>window.onload=function(){window.print()}</script>
</body></html>`;

    const win = window.open("", "_blank");
    if (!win) return false;
    win.document.write(html);
    win.document.close();
    return true;
}
