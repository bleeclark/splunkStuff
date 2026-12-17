/**
 * Live Splunk REST search client for Profile (no mock / fixture mode).
 */

import { filtersToSplunkParams, substituteSplTokens } from '../filters/filtersToSplunkParams.js';

/**
 * Saved searches the live site loads with | loadjob.
 * They live in default/savedsearches.conf. Schedule each one so an artifact exists.
 * $filter_region$ is the entity selected in the dropdown ("*" when none is picked).
 * Chart rows use chart, label, _time, value, and optional entity.
 */
export const LOADJOB_SAVED_SEARCHES = {
    entity_list: 'nobody:so_cyber_profile:td_entity_list',
    profile_cards: 'nobody:so_cyber_profile:td_profile_cards',
    profile_viz: 'nobody:so_cyber_profile:td_profile_charts',
    profile_metrics: 'nobody:so_cyber_profile:td_profile_metrics',
};

const ENTITY_FILTER = `
| where "$filter_region$"="*" OR entity="$filter_region$" OR entity="" OR isnull(entity)`;

function loadjob(savedSearch, filterEntity) {
    const base = `| loadjob savedsearch="${savedSearch}"`;
    return filterEntity ? `${base}${ENTITY_FILTER}` : base;
}

const SEARCH_TEMPLATES = {
    /** Dropdown rows: value, label */
    entity_list: loadjob(LOADJOB_SAVED_SEARCHES.entity_list, false),
    /** KPI rows: title, value, delta, optional entity */
    profile_cards: loadjob(LOADJOB_SAVED_SEARCHES.profile_cards, true),
    /**
     * Chart rows: chart, label, _time, value, optional entity.
     * chart is channels, adoption, tickets, nps, sla, coverage, severity,
     * latency, changes, errors, uptime, or backlog.
     */
    profile_viz: loadjob(LOADJOB_SAVED_SEARCHES.profile_viz, true),
    /** Metric rows: title, series, _time, value, optional entity */
    profile_metrics: loadjob(LOADJOB_SAVED_SEARCHES.profile_metrics, true),
};

const DEFAULT_MAX_WAIT_MS = 300000;
const POLL_INTERVAL_MS = 250;
/** One REST call gives up when Splunk Web accepts the connection and never answers. */
const REQUEST_TIMEOUT_MS = 6000;

function linkAbort(parent, child) {
    if (!parent) return () => {};
    if (parent.aborted) {
        child.abort();
        return () => {};
    }
    const onAbort = () => child.abort();
    parent.addEventListener('abort', onAbort, { once: true });
    return () => parent.removeEventListener('abort', onAbort);
}

/** Fetch that fails instead of waiting forever when Splunk Web stops responding. */
async function splunkFetch(url, options, parentSignal) {
    const controller = new AbortController();
    const unlink = linkAbort(parentSignal, controller);
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
        throwIfAborted(parentSignal);
        return await fetch(url, { ...options, signal: controller.signal });
    } catch (err) {
        if (parentSignal?.aborted) {
            throw new DOMException('Search aborted', 'AbortError');
        }
        if (err?.name === 'AbortError') {
            throw new Error('Splunk Web did not respond');
        }
        throw err;
    } finally {
        clearTimeout(timer);
        unlink();
    }
}

/** Finds the Splunkd REST proxy base URL from the page. Works with runProfileSearch. */
export function getSplunkRestBase() {
    if (typeof window === 'undefined') {
        return '';
    }

    const cfg = window.__splunkd_partials__ || {};
    if (cfg.splunkd?.rootUrl) {
        return cfg.splunkd.rootUrl;
    }

    if (typeof window.$C !== 'undefined' && window.$C.SPLUNKD_PATH) {
        return `${window.location.origin}${window.$C.SPLUNKD_PATH}`;
    }

    const lang = cfg['/services/session']?.entry?.[0]?.content?.lang;
    if (lang) {
        return `${window.location.origin}/${encodeURIComponent(lang)}/splunkd/__raw`;
    }

    const localeMatch = window.location.pathname.match(/^\/([^/]+)/);
    if (localeMatch) {
        return `${window.location.origin}/${localeMatch[1]}/splunkd/__raw`;
    }

    return '';
}

/** Returns the Splunk Web root used to build search URLs. Works with getSplunkRestBase. */
function getSplunkBase() {
    return getSplunkRestBase();
}

/** Reads field rows out of a Splunk results payload. Works with runProfileSearch. */
function parseResultsJson(json) {
    const fields = (json.fields || []).map((f) => (typeof f === 'string' ? f : f.name));
    const rows = json.results || json.rows || [];
    if (!rows.length) return [];
    if (Array.isArray(rows[0])) {
        return rows.map((row) => {
            const obj = {};
            fields.forEach((field, i) => {
                obj[field] = row[i];
            });
            return obj;
        });
    }
    return rows;
}

/** Reads progress from a Splunk search job. Works with waitForJob. */
export function parseJobProgress(content = {}) {
    const rawProgress = Number(content.doneProgress);
    const progress = Number.isFinite(rawProgress)
        ? Math.min(100, Math.max(0, Math.round(rawProgress * 100)))
        : 0;
    return {
        progress,
        dispatchState: content.dispatchState || 'QUEUED',
        eventCount: content.eventCount,
        isDone: Boolean(content.isDone),
        isFailed: Boolean(content.isFailed),
    };
}

/** Stops the search poll when the caller aborts. Works with useProfileData. */
function throwIfAborted(signal) {
    if (signal?.aborted) {
        throw new DOMException('Search aborted', 'AbortError');
    }
}

/** Waits between Splunk job polls and wakes early if aborted. Works with waitForJob. */
function sleep(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(new DOMException('Search aborted', 'AbortError'));
            return;
        }
        const timer = setTimeout(resolve, ms);
        if (signal) {
            signal.addEventListener(
                'abort',
                () => {
                    clearTimeout(timer);
                    reject(new DOMException('Search aborted', 'AbortError'));
                },
                { once: true }
            );
        }
    });
}

/** Polls a Splunk search job until it finishes. Works with runProfileSearch. */
async function waitForJob(base, sid, { onProgress, signal, maxWaitMs = DEFAULT_MAX_WAIT_MS } = {}) {
    const deadline = Date.now() + maxWaitMs;
    while (Date.now() < deadline) {
        throwIfAborted(signal);
        const res = await splunkFetch(
            `${base}/services/search/jobs/${encodeURIComponent(sid)}?output_mode=json`,
            { credentials: 'include' },
            signal
        );
        const json = await res.json();
        const content = json.entry?.[0]?.content || {};
        const progress = parseJobProgress(content);
        onProgress?.(progress);
        if (progress.isFailed) {
            throw new Error(`Search job failed (${progress.dispatchState})`);
        }
        if (progress.isDone) return sid;
        await sleep(POLL_INTERVAL_MS, signal);
    }
    throw new Error('Search job timed out');
}

/** Runs a named profile SPL search and returns result rows. Works with useProfileData and the search templates. */
export async function runProfileSearch(searchName, filterKey, options = {}) {
    const { onProgress, signal, maxWaitMs } = options;
    const template = SEARCH_TEMPLATES[searchName];
    if (!template) {
        throw new Error(`No search template for ${searchName}`);
    }

    throwIfAborted(signal);
    const params = filtersToSplunkParams(filterKey);
    const search = substituteSplTokens(template.trim(), params);
    const base = getSplunkBase();
    if (!base) {
        throw new Error('Splunk REST base URL unavailable');
    }

    const body = new URLSearchParams();
    body.set('search', search);
    body.set('earliest_time', params.earliest);
    body.set('latest_time', params.latest);
    body.set('output_mode', 'json');

    onProgress?.({
        progress: 0,
        dispatchState: 'QUEUED',
        eventCount: undefined,
        isDone: false,
        isFailed: false,
    });

    const createRes = await splunkFetch(
        `${base}/services/search/jobs?output_mode=json`,
        {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString(),
        },
        signal
    );
    const createJson = await createRes.json();
    const sid = createJson.sid || createJson.entry?.[0]?.content?.sid;
    if (!sid) {
        const detail =
            createJson.messages?.[0]?.text ||
            createJson.messages?.[0]?.message ||
            createJson.error ||
            createRes.statusText;
        throw new Error(`Failed to create search job${detail ? `: ${detail}` : ''}`);
    }

    await waitForJob(base, sid, { onProgress, signal, maxWaitMs });
    throwIfAborted(signal);

    const resultsRes = await splunkFetch(
        `${base}/services/search/jobs/${encodeURIComponent(sid)}/results?output_mode=json&count=500`,
        { credentials: 'include' },
        signal
    );
    return parseResultsJson(await resultsRes.json());
}

export { SEARCH_TEMPLATES };
