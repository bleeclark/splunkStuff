import { getProfileStandardCharts } from './profileDemoFeeds';

const PIE_CHARTS = {
    channels: 'pie',
    severity: 'severity',
};

const SERIES_CHARTS = {
    adoption: ['line'],
    tickets: ['column'],
    latency: ['latency'],
    changes: ['changes'],
    nps: ['singles', 0],
    sla: ['singles', 1],
    coverage: ['singles', 2],
    errors: ['moreSingles', 0],
    uptime: ['moreSingles', 1],
    backlog: ['moreSingles', 2],
};

function num(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
}

function timeOf(row) {
    const raw = row._time ?? row.time;
    if (raw == null || raw === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : raw;
}

function cloneChart(chart) {
    return {
        ...chart,
        slices: chart.slices ? chart.slices.map((slice) => ({ ...slice })) : undefined,
        values: chart.values ? [...chart.values] : undefined,
        times: chart.times ? [...chart.times] : undefined,
        tools: chart.tools,
    };
}

function cloneStandard(standard) {
    return {
        ...standard,
        pie: cloneChart(standard.pie),
        line: cloneChart(standard.line),
        column: cloneChart(standard.column),
        severity: cloneChart(standard.severity),
        latency: cloneChart(standard.latency),
        changes: cloneChart(standard.changes),
        singles: standard.singles.map(cloneChart),
        moreSingles: standard.moreSingles.map(cloneChart),
    };
}

function chartAt(standard, path) {
    if (path.length === 1) return standard[path[0]];
    return standard[path[0]][path[1]];
}

/**
 * Overlays loadjob rows onto the standard chart layout.
 * Returns null when the rows do not use the chart field, so the page keeps
 * the demo charts. Titles stay as they are in the layout; numbers come from
 * the search. Works with td_profile_charts.
 */
export function applyLiveChartRows(filterKey, rows) {
    const list = Array.isArray(rows) ? rows : [];
    const usable = list.filter((row) => PIE_CHARTS[row.chart] || SERIES_CHARTS[row.chart]);
    if (!usable.length) return null;

    const standard = cloneStandard(getProfileStandardCharts(filterKey || 'all'));

    Object.entries(PIE_CHARTS).forEach(([chart, key]) => {
        const slices = usable
            .filter((row) => row.chart === chart)
            .map((row) => ({
                label: String(row.label || row.series || 'Slice'),
                value: num(row.value ?? row.count) ?? 0,
            }));
        if (slices.length) standard[key].slices = slices;
    });

    Object.entries(SERIES_CHARTS).forEach(([chart, path]) => {
        const points = usable
            .filter((row) => row.chart === chart)
            .map((row) => ({
                time: timeOf(row),
                value: num(row.value ?? row.count),
            }))
            .filter((point) => point.value != null)
            .sort((a, b) => {
                const at = Number(a.time);
                const bt = Number(b.time);
                if (Number.isFinite(at) && Number.isFinite(bt)) return at - bt;
                return 0;
            });
        if (!points.length) return;
        const target = chartAt(standard, path);
        target.values = points.map((point) => point.value);
        target.times = points.map((point, index) =>
            point.time == null ? `P${index + 1}` : String(point.time)
        );
    });

    return standard;
}
