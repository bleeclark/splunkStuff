import React, { useEffect, useRef, useState } from 'react';
import layout from '@splunk/react-page/18';
import { getUserTheme } from '@splunk/splunk-utils/themes';

import Paragraph from '@splunk/react-ui/Paragraph';
import TabBar from '@splunk/react-ui/TabBar';
import Button from '@splunk/react-ui/Button';
import Modal from '@splunk/react-ui/Modal';
import Message from '@splunk/react-ui/Message';
import WaitSpinner from '@splunk/react-ui/WaitSpinner';
import Select from '@splunk/react-ui/Select';

import {
    StandardPieChart,
    StandardLineChart,
    StandardColumnChart,
    StandardSingleValueChart,
} from '../../components/visualizations/StandardSplunkViz';
import { useProfileData } from './hooks/useProfileData';
import { getProfileStandardCharts, isProfileDemoMode } from './data/profileDemoFeeds';
import { trendBackground, trendDelta } from '../../lib/bgdhampTrendColors';
import { PROFILE_DRILLDOWNS } from './data/cybersecurityDemoFeeds';
import { useEntityOptions } from './hooks/useEntityOptions';
import {
    Page,
    PageHeader,
    FilterLabel,
    ColumnPanel,
    VizCard,
    VizPanel,
    TabPanel,
    PAGE_BLUE,
    PANEL_BLUE,
    profileModalStyle,
} from './ProfileStyles';
const FEEDBACK_URL = '/app/profileDemo6/feedback';

const TOP_LINKS = {
    assets: PROFILE_DRILLDOWNS.find((d) => d.id === 'assets')?.href,
    high_patches: PROFILE_DRILLDOWNS.find((d) => d.id === 'high_patches')?.href,
    critical_patches: PROFILE_DRILLDOWNS.find((d) => d.id === 'critical_patches')?.href,
};

/** Shows a spinner, search error, or empty message for a profile panel. Works with useProfileData on the Profile and Metric tabs. */
function PanelStatus({ loading, error, empty }) {
    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <WaitSpinner size="small" />
                <span style={{ color: 'rgba(255,255,255,0.72)' }}>Running Splunk search…</span>
            </div>
        );
    }
    if (error) {
        return (
            <Message type="error" appearance="fill" style={{ marginBottom: 16 }}>
                {String(error.message || error)}
            </Message>
        );
    }
    if (empty) {
        return (
            <Message type="info" appearance="fill" style={{ marginBottom: 16 }}>
                No results for this filter.
            </Message>
        );
    }
    return null;
}

/** Renders the entity picker plus Instructions, Feedback, and Release Notes. Works with ProfilePage and the profile modals. */
function ProfileChrome({ entity, onEntityChange }) {
    const [instructionsOpen, setInstructionsOpen] = useState(false);
    const [releaseNotesOpen, setReleaseNotesOpen] = useState(false);
    const instructionsRef = useRef(null);
    const releaseRef = useRef(null);
    const entityOptions = useEntityOptions();

    return (
        <>
            <PageHeader title="Profile Demo 6" />
            <div className="ss-profile-entity-bar">
                <div className="ss-profile-entity-select">
                    <FilterLabel>Select an Entity</FilterLabel>
                    <div style={{ marginTop: 6 }}>
                        <Select
                            value={entity}
                            onChange={(e, { value }) => onEntityChange(value)}
                            style={{ width: '100%', minWidth: 0, maxWidth: '100%' }}
                        >
                            {entityOptions.map((opt) => (
                                <Select.Option
                                    key={opt.value || 'empty'}
                                    label={opt.label}
                                    value={opt.value}
                                />
                            ))}
                        </Select>
                    </div>
                </div>
                <div
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 8,
                        alignItems: 'center',
                    }}
                >
                    <span className="ss-profile-instruction-btn">
                        <Button
                            elementRef={instructionsRef}
                            label="Instructions"
                            appearance="secondary"
                            onClick={() => setInstructionsOpen(true)}
                        />
                    </span>
                    <Button label="Provide Feedback" appearance="secondary" to={FEEDBACK_URL} />
                    <span className="ss-profile-instruction-btn">
                        <Button
                            elementRef={releaseRef}
                            label="Release Notes"
                            appearance="secondary"
                            onClick={() => setReleaseNotesOpen(true)}
                        />
                    </span>
                    <Button
                        label="NT Dashboard"
                        appearance="secondary"
                        to="/app/profileDemo6/nt_dashboard"
                    />
                </div>
            </div>

            <Modal
                open={instructionsOpen}
                returnFocus={instructionsRef}
                onRequestClose={() => setInstructionsOpen(false)}
                style={profileModalStyle}
            >
                <Modal.Header title="Instructions" />
                <Modal.Body>
                    <Paragraph>
                        Use Profile for pie, line, and single-value charts. Click Assets, High
                        Patches, or Critical Patches titles to open the navy Asset Details pages.
                        Provide Feedback opens the ticket form; Release Notes lists app changes.
                    </Paragraph>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        appearance="primary"
                        label="Close"
                        onClick={() => setInstructionsOpen(false)}
                    />
                </Modal.Footer>
            </Modal>

            <Modal
                open={releaseNotesOpen}
                returnFocus={releaseRef}
                onRequestClose={() => setReleaseNotesOpen(false)}
                style={profileModalStyle}
            >
                <Modal.Header title="Release Notes" />
                <Modal.Body>
                    <Paragraph>
                        Profile Demo 6 (`profileDemo6`). Edit src/pages, then run npm run build in this app folder.
                    </Paragraph>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        appearance="primary"
                        label="Close"
                        onClick={() => setReleaseNotesOpen(false)}
                    />
                </Modal.Footer>
            </Modal>
        </>
    );
}

const SINGLE_H = 156;
const LINE_H = 240;
const PIE_H = 210;
const PAIR_H = 140;

/** One visualization inside a column panel. The front page passes no tools, so the info button and caption row stay off. */
function EmbeddedViz({ title, height, children }) {
    return (
        <VizCard embedded title={title}>
            <VizPanel height={height} background="transparent" overflow="hidden">
                {children}
            </VizPanel>
        </VizCard>
    );
}

function asSingle(source, title) {
    return {
        title,
        values: source?.values || [],
        times: source?.times || [],
    };
}

function SingleViz({ chart, height = SINGLE_H, shaded = false, unit = '' }) {
    const shade = trendBackground(trendDelta(chart.values), '#01417F', '#DFA611');
    return (
        <EmbeddedViz title={chart.title} height={height}>
            <StandardSingleValueChart
                values={chart.values}
                times={chart.times}
                unit={unit}
                panelHeight={height}
                fitWidth
                sparklineAreaColor={shaded ? shade : 'transparent'}
                showSparklineAreaGraph={shaded}
                sparklineStrokeColor="#FFFFFF"
            />
        </EmbeddedViz>
    );
}

/** Renders the profile chart grid: pies, area, column, and single values. Works with StandardSplunkViz, VizCard, and demo or live feeds. */
function ProfileTabContent({ entity }) {
    const { data, loading, error, status } = useProfileData('profile', entity || 'all');
    const viz = Array.isArray(data?.viz) ? data.viz : [];
    const standard =
        (status === 'ok' && data?.standard) || getProfileStandardCharts(entity || 'all');
    const demoMode = isProfileDemoMode();

    const nps = standard.singles[0];
    const sla = standard.singles[1];
    const coverage = standard.singles[2];
    const errors = standard.moreSingles[0];
    const uptime = standard.moreSingles[1];
    const backlog = standard.moreSingles[2];

    return (
        <TabPanel>
            {demoMode ? (
                <Message type="info" appearance="fill" style={{ marginBottom: 16 }}>
                    Demo data — remove <code>?data=demo</code> for live Splunk REST.
                </Message>
            ) : null}
            {status === 'demo-fallback' ? (
                <Message type="warning" appearance="fill" style={{ marginBottom: 16 }}>
                    Live loadjob unavailable — showing demo charts. Schedule td_profile_cards and td_profile_charts in profileDemo6.
                </Message>
            ) : null}

            <PanelStatus
                loading={loading}
                error={error}
                empty={!loading && !error && viz.length === 0 && !standard.pie}
            />

            <div className="ss-profile-columns" key={entity || 'all'}>
                <ColumnPanel title="Assets" href={TOP_LINKS.assets}>
                    <SingleViz chart={nps} />
                    <SingleViz chart={errors} unit="%" />
                    <EmbeddedViz title={standard.pie.title} height={PIE_H}>
                        <StandardPieChart slices={standard.pie.slices} panelHeight={PIE_H} fitWidth />
                    </EmbeddedViz>
                </ColumnPanel>
                <ColumnPanel title="Higher Patches" href={TOP_LINKS.high_patches}>
                    <SingleViz chart={sla} unit="%" shaded />
                    <EmbeddedViz title={standard.line.title} height={LINE_H}>
                        <StandardLineChart
                            values={standard.line.values}
                            times={standard.line.times}
                            panelHeight={LINE_H}
                            xAxisTitle="Time"
                            yAxisTitle={standard.line.unit || 'Count'}
                            seriesColor="#4FC3F7"
                            fitWidth
                        />
                    </EmbeddedViz>
                    <SingleViz chart={uptime} unit="%" shaded />
                    <SingleViz chart={coverage} unit="%" shaded />
                    <EmbeddedViz title={standard.severity.title} height={PIE_H}>
                        <StandardPieChart slices={standard.severity.slices} panelHeight={PIE_H} fitWidth />
                    </EmbeddedViz>
                </ColumnPanel>
                <ColumnPanel title="Critical Patches" href={TOP_LINKS.critical_patches}>
                    <SingleViz chart={asSingle(standard.latency, 'Latency')} shaded />
                    <SingleViz chart={asSingle(standard.changes, 'Changes')} shaded />
                    <SingleViz chart={asSingle(standard.column, 'Tickets')} shaded />
                    <SingleViz chart={backlog} shaded />
                    <SingleViz chart={nps} shaded />
                    <SingleViz chart={sla} unit="%" />
                    <div style={{ display: 'flex', gap: 8, minWidth: 0 }}>
                        <div style={{ flex: '1 1 0', minWidth: 0 }}>
                            <SingleViz chart={asSingle(errors, 'Queue')} height={PAIR_H} unit="%" />
                        </div>
                        <div style={{ flex: '1 1 0', minWidth: 0 }}>
                            <SingleViz chart={asSingle(coverage, 'Window')} height={PAIR_H} unit="%" />
                        </div>
                    </div>
                </ColumnPanel>
                <ColumnPanel title="Severity">
                    <SingleViz chart={asSingle(standard.latency, 'p95')} shaded />
                    <SingleViz chart={backlog} shaded />
                    <EmbeddedViz title={standard.severity.title} height={PIE_H}>
                        <StandardPieChart slices={standard.severity.slices} panelHeight={PIE_H} fitWidth />
                    </EmbeddedViz>
                </ColumnPanel>
                <ColumnPanel title="Changes">
                    <SingleViz chart={asSingle(standard.changes, standard.changes.title)} shaded />
                </ColumnPanel>
            </div>
        </TabPanel>
    );
}

/** Metric tab in the same column cards as Profile, with Metric A and Metric B removed. */
function MetricTabContent({ entity }) {
    const { data, loading, error, status } = useProfileData('profile', entity || 'all');
    const viz = Array.isArray(data?.viz) ? data.viz : [];
    const standard =
        (status === 'ok' && data?.standard) || getProfileStandardCharts(entity || 'all');
    const demoMode = isProfileDemoMode();

    return (
        <TabPanel>
            {demoMode ? (
                <Message type="info" appearance="fill" style={{ marginBottom: 16 }}>
                    Demo data — remove <code>?data=demo</code> for live Splunk REST.
                </Message>
            ) : null}
            {status === 'demo-fallback' ? (
                <Message type="warning" appearance="fill" style={{ marginBottom: 16 }}>
                    Live loadjob unavailable — showing demo charts. Schedule td_profile_cards and td_profile_charts in profileDemo6.
                </Message>
            ) : null}
            <PanelStatus
                loading={loading}
                error={error}
                empty={!loading && !error && viz.length === 0 && !standard.pie}
            />
            <div className="ss-profile-columns ss-profile-columns--four" key={entity || 'all'}>
                <ColumnPanel title="Health">
                    <SingleViz chart={standard.singles[1]} unit="%" shaded />
                    <EmbeddedViz title={standard.pie.title} height={PIE_H}>
                        <StandardPieChart slices={standard.pie.slices} panelHeight={PIE_H} fitWidth />
                    </EmbeddedViz>
                    <EmbeddedViz title={standard.severity.title} height={PIE_H}>
                        <StandardPieChart slices={standard.severity.slices} panelHeight={PIE_H} fitWidth />
                    </EmbeddedViz>
                </ColumnPanel>
                <ColumnPanel title="Inventory">
                    <SingleViz chart={standard.moreSingles[0]} unit="%" />
                </ColumnPanel>
                <ColumnPanel title="Activity">
                    <SingleViz chart={asSingle(standard.latency, 'Latency')} />
                    <EmbeddedViz title="Volume" height={LINE_H}>
                        <StandardColumnChart
                            values={standard.column.values}
                            times={standard.column.times}
                            panelHeight={LINE_H}
                            xAxisTitle="Time"
                            yAxisTitle="Count"
                            fitWidth
                        />
                    </EmbeddedViz>
                </ColumnPanel>
                <ColumnPanel title="Share">
                    <EmbeddedViz title={standard.pie.title} height={PIE_H}>
                        <StandardPieChart slices={standard.pie.slices} panelHeight={PIE_H} fitWidth />
                    </EmbeddedViz>
                </ColumnPanel>
            </div>
        </TabPanel>
    );
}

/** Top-level profile page with Profile and Metric tabs. Works with Splunk react-page layout and the profile theme. */
function ProfilePage() {
    const [activeTabId, setActiveTabId] = useState('profile');
    const [entity, setEntity] = useState('');

    useEffect(() => {
        const style = document.createElement('style');
        style.setAttribute('data-profile-page-bg', '1');
        style.textContent = `
            html, body {
                background-color: ${PAGE_BLUE} !important;
            }
            body > div,
            body > div > div {
                background-color: ${PAGE_BLUE} !important;
            }
        `;
        document.head.appendChild(style);
        return () => {
            style.remove();
        };
    }, []);

    return (
        <Page>
            <TabBar
                activeTabId={activeTabId}
                onChange={(e, { selectedTabId }) => setActiveTabId(selectedTabId)}
            >
                <TabBar.Tab label="Profile" tabId="profile" />
                <TabBar.Tab label="Metric" tabId="metric" />
            </TabBar>
            <ProfileChrome entity={entity} onEntityChange={setEntity} />
            {activeTabId === 'profile' ? <ProfileTabContent entity={entity} /> : null}
            {activeTabId === 'metric' ? <MetricTabContent entity={entity} /> : null}
        </Page>
    );
}

getUserTheme()
    .then((theme) => {
        const themed = {
            ...theme,
            fontFamily: "'Splunk Platform Sans', 'Proxima Nova', Roboto, Droid, 'Helvetica Neue', Helvetica, Arial, sans-serif",
            fontFamilyTitle: "'Splunk Platform Sans', 'Proxima Nova', Roboto, Droid, 'Helvetica Neue', Helvetica, Arial, sans-serif",
            sansFontFamily: "'Splunk Platform Sans', 'Proxima Nova', Roboto, Droid, 'Helvetica Neue', Helvetica, Arial, sans-serif",
            serifFontFamily: "'Splunk Platform Sans', 'Proxima Nova', Roboto, Droid, 'Helvetica Neue', Helvetica, Arial, sans-serif",
            monoFontFamily: "'Splunk Platform Sans', 'Proxima Nova', Roboto, Droid, 'Helvetica Neue', Helvetica, Arial, sans-serif",
            backgroundColorPage: PAGE_BLUE,
            backgroundColorSection: PAGE_BLUE,
            backgroundColorPopup: PANEL_BLUE,
            contentColorDefault: '#FFFFFF',
            contentColorActive: '#FFFFFF',
            colorText: '#FFFFFF',
            colorTextDefault: '#FFFFFF',
            interactiveColorText: '#FFFFFF',
        };
        layout(<ProfilePage />, { theme: themed });
    })
    .catch((e) => {
        const errorEl = document.createElement('span');
        errorEl.textContent = String(e);
        document.body.appendChild(errorEl);
    });
