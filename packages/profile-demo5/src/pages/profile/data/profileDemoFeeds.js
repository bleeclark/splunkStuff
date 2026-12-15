/**
 * Demo-only fixtures for Profile. Enable with ?data=demo on the page URL.
 * Cards and viz use different content so KPI tiles vs chart panels are easy to compare.
 */

import { isValidProfileFeedShape } from '../profileContract.js';

/** True when the page URL has `?data=demo`. Works with useProfileData and the profile demo banner. */
export function isProfileDemoMode() {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('data') === 'demo';
}

/** Builds an hourly time series that rises, falls, or waves. Works with demo chart and KPI feeds. */
function buildSeries(base, points, shape) {
    const times = [];
    const values = [];
    const now = Date.now();
    for (let i = 0; i < points; i += 1) {
        times.push(new Date(now - (points - 1 - i) * 3600000).toISOString());
        let v = base;
        if (shape === 'up') v = base + i * 2.4;
        else if (shape === 'down') v = base - i * 1.8;
        else if (shape === 'wave') v = base + Math.sin(i / 1.6) * 9;
        else v = base + (i % 3) - 1;
        values.push(Math.max(0, Math.round(v * 10) / 10));
    }
    return { times, values };
}

/** One demo viz series with times, values, and a title. Works with getDemoProfileFeed. */
function vizEntry(subheader, base, shape, title) {
    const { times, values } = buildSeries(base, 14, shape);
    return { title, subheader, tooltipText: subheader, times, values };
}

/** @type {Record<string, { cards: Array, viz: Array }>} */
const PROFILE_DEMO_BY_FILTER = {
    all: {
        cards: [
            { title: 'Total revenue', value: '$284K', delta: '+12.4% vs last week' },
            { title: 'Active users', value: '18,420', delta: '+3.1% daily average' },
            { title: 'Conversion rate', value: '4.8%', delta: '-0.2 pts vs target' },
        ],
        viz: [
            vizEntry(
                'Trailing 24-hour revenue trend in USD, including refunds, tax, and channel mix',
                220,
                'up',
                'Revenue'
            ),
            vizEntry('Hourly sessions', 920, 'wave', 'Sessions'),
            vizEntry('Churn risk index', 38, 'down', 'Churn risk'),
        ],
    },
    region_a: {
        cards: [
            { title: 'Region A revenue', value: '$112K', delta: '+18.2% QoQ' },
            { title: 'Region A accounts', value: '6,240', delta: '+410 new' },
            { title: 'Region A SLA', value: '99.2%', delta: 'Within target' },
        ],
        viz: [
            vizEntry('Region A — ticket volume', 140, 'up', 'Tickets'),
            vizEntry('Region A — latency (p95)', 62, 'down', 'Latency'),
            vizEntry('Region A — adoption curve', 48, 'wave', 'Adoption'),
        ],
    },
    region_b: {
        cards: [
            { title: 'Region B revenue', value: '$172K', delta: '+6.7% QoQ' },
            { title: 'Region B accounts', value: '12,180', delta: '+880 new' },
            { title: 'Region B SLA', value: '97.8%', delta: 'Below target' },
        ],
        viz: [
            vizEntry('Region B — ticket volume', 210, 'wave', 'Tickets'),
            vizEntry('Region B — latency (p95)', 88, 'up', 'Latency'),
            vizEntry('Region B — adoption curve', 72, 'flat', 'Adoption'),
        ],
    },
};

/** Builds the text-row and info tools object for a demo chart. Works with VizTools and getProfileStandardCharts. */
function chartTools(infoText, cells) {
    return {
        showTextRow: true,
        showInfo: Boolean(infoText),
        infoText: infoText || '',
        linkTarget: 'newTab',
        linkEarliest: '-24h',
        linkLatest: 'now',
        cells,
    };
}

const METRIC_DEMO = {
    cards: [
        {
            title: 'API throughput',
            chart: false,
            feed: {
                ...vizEntry('Requests / min', 1240, 'wave'),
                tools: chartTools('Requests per minute across the selected entity.', [
                    { label: 'Service', value: 'gateway', search: 'search index=_internal service="$value$" | stats count' },
                    { label: 'Window', value: '24h' },
                ]),
            },
        },
        {
            title: 'Search duration (p95)',
            chart: true,
            feed: {
                ...vizEntry('Milliseconds', 420, 'down'),
                tools: chartTools('95th percentile search duration.', [
                    { label: 'Unit', value: 'ms' },
                    { label: 'Tier', value: 'p95' },
                ]),
            },
        },
    ],
};

/** Demo cards and viz series for the profile tab. Works with useProfileData when `?data=demo` is set. */
export function getDemoProfileFeed(filterKey = 'all') {
    const feed = PROFILE_DEMO_BY_FILTER[filterKey] || PROFILE_DEMO_BY_FILTER.all;
    if (!isValidProfileFeedShape(feed)) {
        throw new Error('Invalid demo profile feed shape');
    }
    return feed;
}

/** Demo metric cards for the Metric tab. Works with useProfileData and StandardLineChart. */
export function getDemoMetricFeed() {
    return METRIC_DEMO;
}

const STANDARD_PIE = {
    all: [
        { label: 'Product', value: 42 },
        { label: 'Services', value: 28 },
        { label: 'Add-ons', value: 18 },
        { label: 'Other', value: 12 },
    ],
    region_a: [
        { label: 'Product', value: 55 },
        { label: 'Services', value: 22 },
        { label: 'Add-ons', value: 15 },
        { label: 'Other', value: 8 },
    ],
    region_b: [
        { label: 'Product', value: 31 },
        { label: 'Services', value: 36 },
        { label: 'Add-ons', value: 21 },
        { label: 'Other', value: 12 },
    ],
};

/** Text-row and info tools for the Assets, High Patches, and Critical Patches cards. Works with VizCard on the profile tab. */
export function getTopChartTools() {
    return {
        assets: chartTools('Asset inventory for the selected entity.', [
            { label: 'Owner', value: 'SOC', search: 'search index=_internal owner="$value$" | stats count' },
            { label: 'Class', value: 'Mixed' },
        ]),
        high: chartTools('High-severity patches still open.', [
            { label: 'Severity', value: 'High' },
            { label: 'Queue', value: 'Patch' },
        ]),
        critical: chartTools('Critical patch coverage and the latest delta.', [
            { label: 'SLA', value: '93%' },
            { label: 'Window', value: '24h' },
        ]),
    };
}

/** Per-entity demo series. Keys match the Select an Entity options. */
const ENTITY_CHARTS = {
    all: {
        region: 'Global',
        pie: STANDARD_PIE.all,
        line: [48, 'up'],
        column: [36, 'wave'],
        nps: [62, 'up'],
        sla: [97.2, 'flat'],
        coverage: [81, 'wave'],
        severity: [
            { label: 'Critical', value: 12 },
            { label: 'High', value: 28 },
            { label: 'Medium', value: 35 },
            { label: 'Low', value: 25 },
        ],
        latency: [40, 'down'],
        changes: [18, 'wave'],
        errors: [2.4, 'down'],
        uptime: [99.9, 'flat'],
        backlog: [14, 'up'],
    },
    finance: {
        region: 'Finance',
        pie: [
            { label: 'Product', value: 18 },
            { label: 'Services', value: 46 },
            { label: 'Add-ons', value: 24 },
            { label: 'Other', value: 12 },
        ],
        line: [22, 'down'],
        column: [14, 'up'],
        nps: [41, 'down'],
        sla: [91.4, 'flat'],
        coverage: [58, 'up'],
        severity: [
            { label: 'Critical', value: 31 },
            { label: 'High', value: 36 },
            { label: 'Medium', value: 21 },
            { label: 'Low', value: 12 },
        ],
        latency: [78, 'up'],
        changes: [8, 'down'],
        errors: [6.8, 'up'],
        uptime: [96.1, 'flat'],
        backlog: [44, 'wave'],
    },
    retail: {
        region: 'Retail',
        pie: [
            { label: 'Product', value: 61 },
            { label: 'Services', value: 14 },
            { label: 'Add-ons', value: 17 },
            { label: 'Other', value: 8 },
        ],
        line: [70, 'wave'],
        column: [52, 'wave'],
        nps: [74, 'up'],
        sla: [99.1, 'flat'],
        coverage: [88, 'up'],
        severity: [
            { label: 'Critical', value: 6 },
            { label: 'High', value: 14 },
            { label: 'Medium', value: 40 },
            { label: 'Low', value: 40 },
        ],
        latency: [24, 'down'],
        changes: [33, 'up'],
        errors: [1.1, 'down'],
        uptime: [99.6, 'flat'],
        backlog: [9, 'down'],
    },
    corp: {
        region: 'Corporate',
        pie: [
            { label: 'Product', value: 27 },
            { label: 'Services', value: 33 },
            { label: 'Add-ons', value: 29 },
            { label: 'Other', value: 11 },
        ],
        line: [55, 'flat'],
        column: [27, 'down'],
        nps: [51, 'wave'],
        sla: [94.6, 'down'],
        coverage: [73, 'flat'],
        severity: [
            { label: 'Critical', value: 18 },
            { label: 'High', value: 22 },
            { label: 'Medium', value: 30 },
            { label: 'Low', value: 30 },
        ],
        latency: [51, 'wave'],
        changes: [21, 'flat'],
        errors: [3.6, 'wave'],
        uptime: [98.4, 'down'],
        backlog: [26, 'up'],
    },
};

/** Demo pie, area, column, and single-value charts. Works with ProfileTabContent and StandardSplunkViz. */
export function getProfileStandardCharts(filterKey = 'all') {
    const preset =
        ENTITY_CHARTS[filterKey] ||
        (STANDARD_PIE[filterKey]
            ? { ...ENTITY_CHARTS.all, pie: STANDARD_PIE[filterKey], region: filterKey }
            : ENTITY_CHARTS.all);
    return {
        pie: {
            title: 'Channels',
            slices: preset.pie,
            tools: chartTools('Share of assets by channel. Text cells link when a URL or search is set.', [
                { label: 'Owner', value: 'SOC', search: 'search index=_internal owner="$value$" | stats count' },
                { label: 'Region', value: preset.region },
                { label: 'Window', value: '24h' },
            ]),
        },
        line: {
            ...vizEntry('Weekly feature adoption', preset.line[0], preset.line[1], 'Adoption'),
            tools: chartTools('Adoption trend for the selected entity.', [
                { label: 'Product', value: 'Platform' },
                { label: 'Cohort', value: 'Weekly' },
            ]),
        },
        column: {
            ...vizEntry('Open ticket volume', preset.column[0], preset.column[1], 'Tickets'),
            tools: chartTools('Open ticket volume over the last day.', [
                { label: 'Queue', value: 'Patch' },
                { label: 'Priority', value: 'High' },
            ]),
        },
        singles: [
            {
                ...vizEntry('Net promoter score', preset.nps[0], preset.nps[1], 'NPS'),
                tools: chartTools('Latest single value with sparkline.', [
                    { label: 'Segment', value: preset.region },
                ]),
            },
            {
                ...vizEntry('Service level', preset.sla[0], preset.sla[1], 'SLA'),
                tools: chartTools('Service level for the selected entity.', [
                    { label: 'Target', value: '99%' },
                ]),
            },
            {
                ...vizEntry('Feature coverage', preset.coverage[0], preset.coverage[1], 'Coverage'),
                tools: chartTools('Feature coverage across the catalog.', [
                    { label: 'Catalog', value: 'Core' },
                ]),
            },
        ],
        severity: {
            title: 'Severity',
            slices: preset.severity,
            tools: chartTools('Open findings by severity.', [
                { label: 'Owner', value: 'SOC' },
                { label: 'Window', value: '24h' },
            ]),
        },
        latency: {
            ...vizEntry('Search latency', preset.latency[0], preset.latency[1], 'Latency'),
            tools: chartTools('Search latency for the selected entity.', [
                { label: 'Unit', value: 'ms' },
                { label: 'Tier', value: 'p95' },
            ]),
        },
        changes: {
            ...vizEntry('Change volume', preset.changes[0], preset.changes[1], 'Changes'),
            tools: chartTools('Changes opened in the last day.', [
                { label: 'Type', value: 'Standard' },
                { label: 'Window', value: '24h' },
            ]),
        },
        moreSingles: [
            {
                ...vizEntry('Error rate', preset.errors[0], preset.errors[1], 'Errors'),
                tools: chartTools('Error rate across the selected entity.', [
                    { label: 'Unit', value: '%' },
                ]),
            },
            {
                ...vizEntry('Uptime', preset.uptime[0], preset.uptime[1], 'Uptime'),
                tools: chartTools('Uptime for the selected entity.', [
                    { label: 'Target', value: '99.9%' },
                ]),
            },
            {
                ...vizEntry('Backlog', preset.backlog[0], preset.backlog[1], 'Backlog'),
                tools: chartTools('Open backlog for the selected entity.', [
                    { label: 'Queue', value: 'Patch' },
                ]),
            },
        ],
    };
}
