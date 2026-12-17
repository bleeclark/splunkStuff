/** Builds an hourly time series that rises, falls, or waves. Works with demo chart and KPI feeds. */
function buildSeries(base, points, shape) {
    const times = [];
    const values = [];
    const now = Date.now();
    for (let i = 0; i < points; i += 1) {
        times.push(new Date(now - (points - 1 - i) * 3600000).toISOString());
        let v = base;
        if (shape === 'up') v = base + i * 1.8;
        else if (shape === 'down') v = base - i * 1.4;
        else if (shape === 'wave') v = base + Math.sin(i / 1.5) * 8;
        else v = base + (i % 3) - 1;
        values.push(Math.max(0, Math.round(v * 10) / 10));
    }
    return { times, values };
}

/** One demo KPI or sparkline feed. Works with drilldown layouts and ProfileKpiGrid. */
function vizFeed(title, base, shape, unit = '') {
    const { times, values } = buildSeries(base, 14, shape);
    const last = values[values.length - 1];
    const prev = values[values.length - 2] ?? last;
    return {
        title,
        subheader: title,
        unit,
        times,
        values,
        last,
        delta: Math.round((last - prev) * 10) / 10,
    };
}

export const PROFILE_DRILLDOWNS = [
    {
        id: 'assets',
        title: 'Assets',
        href: '/app/so_cyber_profile/profile_assets',
        feed: vizFeed('Assets', 72, 'down', '%'),
    },
    {
        id: 'high_patches',
        title: 'Higher Patches',
        href: '/app/so_cyber_profile/profile_higher_patches',
        feed: vizFeed('Higher Patches', 18, 'wave'),
    },
    {
        id: 'critical_patches',
        title: 'Critical Patches',
        href: '/app/so_cyber_profile/profile_critical_patches',
        feed: vizFeed('Critical Patches', 6, 'up'),
    },
    {
        id: 'endpoints',
        title: 'Endpoints',
        href: '/app/so_cyber_profile/profile_endpoints',
        feed: vizFeed('Endpoints', 940, 'wave'),
    },
];

/** Extra KPI tiles on the main row (titles not drillable). */
export const PROFILE_EXTRA_KPIS = [
    vizFeed('Coverage', 81, 'flat', '%'),
    vizFeed('Risk score', 42, 'down'),
];

export const ENTITY_OPTIONS = [
    { value: '', label: 'Pick An Entity' },
    { value: 'finance', label: 'Finance BU' },
    { value: 'retail', label: 'Retail BU' },
    { value: 'corp', label: 'Corporate' },
];

export const DEMO_ASSETS = [
    {
        id: 'a1',
        name: 'web-prod-01',
        category: 'Server',
        facing: 'public',
        hosts: 'all',
        devices: 'all',
        stale: false,
        entity: 'finance',
        mode: 'assets',
    },
    {
        id: 'a2',
        name: 'db-core-02',
        category: 'Database',
        facing: 'all',
        hosts: 'recent',
        devices: 'all',
        stale: false,
        entity: 'finance',
        mode: 'assets',
    },
    {
        id: 'a3',
        name: 'laptop-jdoe',
        category: 'Endpoint',
        facing: 'all',
        hosts: 'all',
        devices: 'all',
        stale: true,
        entity: 'retail',
        mode: 'endpoints',
    },
    {
        id: 'a4',
        name: 'vpn-gw-east',
        category: 'Network',
        facing: 'public',
        hosts: 'all',
        devices: 'exclude_stale',
        stale: false,
        entity: 'corp',
        mode: 'assets',
    },
    {
        id: 'a5',
        name: 'pos-store-14',
        category: 'Endpoint',
        facing: 'all',
        hosts: 'recent',
        devices: 'only_stale',
        stale: true,
        entity: 'retail',
        mode: 'endpoints',
    },
    {
        id: 'a6',
        name: 'api-edge-03',
        category: 'Server',
        facing: 'public',
        hosts: 'all',
        devices: 'exclude_stale',
        stale: false,
        entity: 'corp',
        mode: 'assets',
    },
];

/** Filters the demo asset rows by entity, facing, hosts, devices, category, and search. Works with AssetResultsTable. */
export function filterDemoAssets(filters = {}) {
    const {
        entity = '',
        mode = 'assets',
        facing = 'all',
        hosts = 'all',
        devices = 'all',
        category = 'all',
        search = '',
    } = filters;
    const q = String(search || '')
        .trim()
        .toLowerCase();

    return DEMO_ASSETS.filter((row) => {
        if (mode === 'endpoints' && row.mode !== 'endpoints' && row.category !== 'Endpoint') {
            return false;
        }
        // Hide a row from All Assets only when both signals say endpoint.
        // A mixed row (endpoint mode with another category, or an asset categorized
        // as Endpoint) stays here, and servers and network gear stay here too.
        if (mode === 'assets' && row.category === 'Endpoint' && row.mode === 'endpoints') {
            return false;
        }
        if (entity && row.entity !== entity) return false;
        if (facing === 'public' && row.facing !== 'public') return false;
        if (hosts === 'recent' && row.hosts !== 'recent') return false;
        if (devices === 'exclude_stale' && row.stale) return false;
        if (devices === 'only_stale' && !row.stale) return false;
        if (category && category !== 'all' && row.category !== category) return false;
        if (q && !String(row.name).toLowerCase().includes(q) && !String(row.id).toLowerCase().includes(q)) {
            return false;
        }
        return true;
    });
}

/** True when the user has narrowed Asset Details filters enough to show the table. Works with the drilldown pages. */
export function assetFiltersActive(filters = {}) {
    const {
        facing = 'all',
        hosts = 'all',
        devices = 'all',
        category = 'all',
        search = '',
    } = filters;
    if (String(search || '').trim()) return true;
    if (category && category !== 'all') return true;
    if (facing !== 'all') return true;
    if (hosts !== 'all') return true;
    if (devices !== 'all') return true;
    return false;
}

const ENTITY_SCALE = {
    finance: 0.72,
    retail: 1.38,
    corp: 0.9,
};

/** Scales a demo sparkline for the selected entity, mode, and asset filters. */
export function feedForSelection(feed, entity = '', mode = 'assets', filters = {}) {
    if (!feed || !entity) return feed;
    let scale = ENTITY_SCALE[entity] || 1;
    if (mode === 'endpoints') scale *= 0.55;
    if (filters.facing === 'public') scale *= 0.8;
    if (filters.hosts === 'recent') scale *= 0.68;
    if (filters.devices === 'exclude_stale') scale *= 0.86;
    if (filters.devices === 'only_stale') scale *= 0.42;
    if (filters.category === 'Server') scale *= 1.12;
    if (filters.category === 'Database') scale *= 0.64;
    if (filters.category === 'Endpoint') scale *= 0.5;
    if (filters.category === 'Network') scale *= 0.74;
    if (String(filters.search || '').trim()) scale *= 0.36;
    const values = (feed.values || []).map((value) => Math.max(0, Math.round(value * scale * 10) / 10));
    const last = values[values.length - 1];
    const prev = values[values.length - 2] ?? last;
    return {
        ...feed,
        values,
        last,
        delta: Math.round((last - prev) * 10) / 10,
    };
}

function drilldownFactor(applied = {}) {
    let factor = 1;
    if (applied.label1 === 'region_a') factor *= 0.68;
    if (applied.label1 === 'region_b') factor *= 1.28;
    if (applied.label2 === 'tier1') factor *= 1.16;
    if (applied.label2 === 'tier2') factor *= 0.78;
    if (applied.label3 === 'prod') factor *= 1.22;
    if (applied.label3 === 'nonprod') factor *= 0.58;
    const host = String(applied.host || '').trim();
    if (host && host !== '*') factor *= 0.46;
    return factor;
}

/** Demo metric cards for a drilldown page. Works with DrilldownApp and MetricCard. */
export function getDrilldownMetrics(pageId, applied = {}) {
    const factor = drilldownFactor(applied);
    const map = {
        assets: [
            vizFeed('Asset coverage', 78, 'up', '%'),
            vizFeed('New assets (7d)', 24, 'wave'),
            vizFeed('Unscanned', 11, 'down'),
        ],
        high_patches: [
            vizFeed('High open', 18, 'wave'),
            vizFeed('High aging (d)', 9, 'up'),
            vizFeed('High closed (7d)', 14, 'up'),
        ],
        critical_patches: [
            vizFeed('Critical open', 6, 'down'),
            vizFeed('SLA breach risk', 2, 'flat'),
            vizFeed('Critical closed (7d)', 5, 'up'),
        ],
        endpoints: [
            vizFeed('Endpoints online', 940, 'wave'),
            vizFeed('Stale agents', 38, 'down'),
            vizFeed('Compliance', 91, 'flat', '%'),
        ],
        page_assets: [
            vizFeed('Matched hosts', 128, 'wave'),
            vizFeed('Open findings', 17, 'down'),
            vizFeed('Coverage', 88, 'up', '%'),
        ],
    };
    const feeds = map[pageId] || map.assets;
    if (factor === 1) return feeds;
    return feeds.map((feed) => {
        const values = feed.values.map((value) => Math.max(0, Math.round(value * factor * 10) / 10));
        const last = values[values.length - 1];
        const prev = values[values.length - 2] ?? last;
        return {
            ...feed,
            values,
            last,
            delta: Math.round((last - prev) * 10) / 10,
        };
    });
}

export const DRILLDOWN_PAGE_META = {
    assets: { title: 'Assets', pageId: 'assets' },
    high_patches: { title: 'Higher Patches', pageId: 'high_patches' },
    critical_patches: { title: 'Critical Patches', pageId: 'critical_patches' },
    endpoints: { title: 'Endpoints', pageId: 'endpoints' },
};
