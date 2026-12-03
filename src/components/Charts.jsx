// Importación modular de ECharts: solo cargamos lo que se usa (menos peso que el bundle completo).
import ReactEChartsCore from "echarts-for-react/lib/core";
import * as echarts from "echarts/core";
import { LineChart, PieChart, BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent, MarkLineComponent, LegendComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { useMemo } from "react";
import { formatARS, formatCompact } from "../lib/format.js";
import { CHART_COLORS } from "../lib/categories.js";

echarts.use([LineChart, PieChart, BarChart, GridComponent, TooltipComponent, MarkLineComponent, LegendComponent, CanvasRenderer]);

const TOOLTIP = {
    backgroundColor: "#251a1f",
    borderColor: "rgba(255,255,255,0.12)",
    textStyle: { color: "#f6f2f3", fontFamily: "Figtree, sans-serif" },
};

export function BalanceChart({ labels, series, height = 280 }) {
    const option = useMemo(
        () => ({
            animationDuration: 700,
            tooltip: {
                ...TOOLTIP,
                trigger: "axis",
                formatter: ([p]) => (p ? `Día ${p.axisValue}<br/><b>${formatARS(p.data)}</b>` : ""),
            },
            grid: { left: 8, right: 8, top: 16, bottom: 4, containLabel: true },
            xAxis: {
                type: "category",
                data: labels,
                boundaryGap: false,
                axisLine: { lineStyle: { color: "rgba(255,255,255,0.1)" } },
                axisTick: { show: false },
                axisLabel: { color: "#92888d", interval: 4 },
            },
            yAxis: {
                type: "value",
                splitNumber: 4,
                axisLine: { show: false },
                splitLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } },
                axisLabel: { color: "#92888d", formatter: formatCompact },
            },
            series: [
                {
                    type: "line",
                    smooth: 0.25,
                    showSymbol: false,
                    data: series,
                    lineStyle: { width: 3, color: "#a78bfa" },
                    itemStyle: { color: "#a78bfa" },
                    areaStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: "rgba(139,92,246,0.38)" },
                            { offset: 1, color: "rgba(139,92,246,0)" },
                        ]),
                    },
                    markLine: {
                        silent: true,
                        symbol: "none",
                        label: { show: false },
                        lineStyle: { color: "rgba(255,255,255,0.18)", type: "dashed" },
                        data: [{ yAxis: 0 }],
                    },
                },
            ],
        }),
        [labels, series]
    );

    return <ReactEChartsCore echarts={echarts} option={option} style={{ height }} notMerge lazyUpdate />;
}

const MONTHS_SHORT = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export function YearChart({ income, expense, height = 300 }) {
    const option = useMemo(
        () => ({
            animationDuration: 700,
            tooltip: {
                ...TOOLTIP,
                trigger: "axis",
                axisPointer: { type: "shadow", shadowStyle: { color: "rgba(255,255,255,0.04)" } },
                formatter: (params) =>
                    `<b>${params[0].axisValue}</b><br/>` +
                    params.map((p) => `${p.marker} ${p.seriesName}: <b>${formatARS(p.value)}</b>`).join("<br/>"),
            },
            legend: {
                top: 0,
                right: 0,
                icon: "circle",
                itemWidth: 8,
                textStyle: { color: "#b3a9ad", fontFamily: "Figtree, sans-serif" },
            },
            grid: { left: 8, right: 8, top: 36, bottom: 4, containLabel: true },
            xAxis: {
                type: "category",
                data: MONTHS_SHORT,
                axisLine: { lineStyle: { color: "rgba(255,255,255,0.1)" } },
                axisTick: { show: false },
                axisLabel: { color: "#92888d" },
            },
            yAxis: {
                type: "value",
                splitNumber: 4,
                axisLine: { show: false },
                splitLine: { lineStyle: { color: "rgba(255,255,255,0.06)" } },
                axisLabel: { color: "#92888d", formatter: formatCompact },
            },
            series: [
                {
                    name: "Ingresos",
                    type: "bar",
                    data: income,
                    barMaxWidth: 16,
                    itemStyle: { color: "#34d399", borderRadius: [6, 6, 0, 0] },
                },
                {
                    name: "Gastos",
                    type: "bar",
                    data: expense,
                    barMaxWidth: 16,
                    itemStyle: { color: "#e5254a", borderRadius: [6, 6, 0, 0] },
                },
            ],
        }),
        [income, expense]
    );

    return <ReactEChartsCore echarts={echarts} option={option} style={{ height }} notMerge lazyUpdate />;
}

export function DonutChart({ data, height = 220 }) {
    const option = useMemo(
        () => ({
            color: CHART_COLORS,
            tooltip: {
                ...TOOLTIP,
                trigger: "item",
                formatter: ({ name, value, percent }) => `${name}<br/><b>${formatARS(value)}</b> · ${percent}%`,
            },
            series: [
                {
                    type: "pie",
                    radius: ["62%", "86%"],
                    center: ["50%", "50%"],
                    padAngle: 2,
                    itemStyle: { borderRadius: 8, borderColor: "#130d10", borderWidth: 2 },
                    label: { show: false },
                    labelLine: { show: false },
                    emphasis: { scaleSize: 6 },
                    data,
                },
            ],
        }),
        [data]
    );

    return <ReactEChartsCore echarts={echarts} option={option} style={{ height }} notMerge lazyUpdate />;
}
