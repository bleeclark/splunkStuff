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
import { PROFILE_DRILLDOWNS } from './data/cybersecurityDemoFeeds';
import { useEntityOptions } from './hooks/useEntityOptions';
import {
    Page,
    PageHeader,
    FilterRow,
    FilterLabel,
    ButtonRow,
    CardGrid,
    ColumnPanel,
    VizCard,
    VizPanel,
    TabPanel,
    PAGE_BLUE,
    PANEL_BLUE,
    profileModalStyle,
} from './ProfileStyles';
import { VIZ_PANEL_HEIGHT } from '../../components/visualizations/chartModel';

const VIZ_HEIGHT = VIZ_PANEL_HEIGHT;
const FEEDBACK_URL = '/app/so_title_details/feedback';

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
            <PageHeader title="Title Details" />
            <div className="ss-profile-entity-bar">
                <div style={{ minWidth: 0, flex: '1 1 240px', maxWidth: 'min(320px, 100%)' }}>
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
                        marginLeft: 'auto',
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
                        to="/app/so_title_details/nt_dashboard"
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
                        Title Details app (`so_title_details`): Profile viz grid, Assets navy clone
                        page, Documentation → Page Assets (light), Feedback form.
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

/** One visualization inside a column panel. Works with ColumnPanel on the profile tab. */
function EmbeddedViz({ title, tools, children }) {
    return (
        <VizCard embedded title={title} tools={tools}>
            <VizPanel height={VIZ_HEIGHT} background="transparent" overflow="hidden">
                {children}
            </VizPanel>
        </VizCard>
    );
}

/** Renders the profile chart grid: pies, area, column, and single values. Works with StandardSplunkViz, VizCard, and demo or live feeds. */
function ProfileTabContent({ entity }) {
    const vizHeight = VIZ_HEIGHT;
    const { data, loading, error, status } = useProfileData('profile', entity || 'all');
    const viz = Array.isArray(data?.viz) ? data.viz : [];
    const standard =
        (status === 'ok' && data?.standard) || getProfileStandardCharts(entity || 'all');
    const demoMode = isProfileDemoMode();

    const singleUnit = (title) =>
        title === 'SLA' || title === 'Errors' || title === 'Uptime' ? '%' : '';

    return (
        <TabPanel>
            {demoMode ? (
                <Message type="info" appearance="fill" style={{ marginBottom: 16 }}>
                    Demo data — remove <code>?data=demo</code> for live Splunk REST.
                </Message>
            ) : null}
            {status === 'demo-fallback' ? (
                <Message type="warning" appearance="fill" style={{ marginBottom: 16 }}>
                    Live loadjob unavailable — showing demo charts. Schedule td_profile_cards and td_profile_charts in so_title_details.
                </Message>
            ) : null}

            <PanelStatus
                loading={loading}
                error={error}
                empty={!loading && !error && viz.length === 0 && !standard.pie}
            />

            <div className="ss-profile-columns" key={entity || 'all'}>
                <ColumnPanel title="Assets" href={TOP_LINKS.assets}>
                    <EmbeddedViz title={standard.pie.title} tools={standard.pie.tools}>
                        <StandardPieChart slices={standard.pie.slices} panelHeight={vizHeight} fitWidth />
                    </EmbeddedViz>
                    <EmbeddedViz title={standard.singles[0].title} tools={standard.singles[0].tools}>
                        <StandardSingleValueChart
                            values={standard.singles[0].values}
                            times={standard.singles[0].times}
                            unit={singleUnit(standard.singles[0].title)}
                            panelHeight={vizHeight}
                            fitWidth
                        />
                    </EmbeddedViz>
                    <EmbeddedViz title={standard.moreSingles[0].title} tools={standard.moreSingles[0].tools}>
                        <StandardSingleValueChart
                            values={standard.moreSingles[0].values}
                            times={standard.moreSingles[0].times}
                            unit={singleUnit(standard.moreSingles[0].title)}
                            panelHeight={vizHeight}
                            fitWidth
                        />
                    </EmbeddedViz>
                </ColumnPanel>
                <ColumnPanel title="Higher Patches" href={TOP_LINKS.high_patches}>
                    <EmbeddedViz title={standard.line.title} tools={standard.line.tools}>
                        <StandardLineChart
                            values={standard.line.values}
                            times={standard.line.times}
                            panelHeight={vizHeight}
                            xAxisTitle="Time"
                            yAxisTitle={standard.line.unit || 'Count'}
                            fitWidth
                        />
                    </EmbeddedViz>
                    <EmbeddedViz title={standard.singles[1].title} tools={standard.singles[1].tools}>
                        <StandardSingleValueChart
                            values={standard.singles[1].values}
                            times={standard.singles[1].times}
                            unit={singleUnit(standard.singles[1].title)}
                            panelHeight={vizHeight}
                            fitWidth
                        />
                    </EmbeddedViz>
                    <EmbeddedViz title={standard.moreSingles[1].title} tools={standard.moreSingles[1].tools}>
                        <StandardSingleValueChart
                            values={standard.moreSingles[1].values}
                            times={standard.moreSingles[1].times}
                            unit={singleUnit(standard.moreSingles[1].title)}
                            panelHeight={vizHeight}
                            fitWidth
                        />
                    </EmbeddedViz>
                </ColumnPanel>
                <ColumnPanel title="Critical Patches" href={TOP_LINKS.critical_patches}>
                    <EmbeddedViz title={standard.column.title} tools={standard.column.tools}>
                        <StandardColumnChart
                            values={standard.column.values}
                            times={standard.column.times}
                            panelHeight={vizHeight}
                            xAxisTitle="Time"
                            yAxisTitle={standard.column.unit || 'Count'}
                            fitWidth
                        />
                    </EmbeddedViz>
                    <EmbeddedViz title={standard.singles[2].title} tools={standard.singles[2].tools}>
                        <StandardSingleValueChart
                            values={standard.singles[2].values}
                            times={standard.singles[2].times}
                            unit={singleUnit(standard.singles[2].title)}
                            panelHeight={vizHeight}
                            fitWidth
                        />
                    </EmbeddedViz>
                    <EmbeddedViz title={standard.moreSingles[2].title} tools={standard.moreSingles[2].tools}>
                        <StandardSingleValueChart
                            values={standard.moreSingles[2].values}
                            times={standard.moreSingles[2].times}
                            unit={singleUnit(standard.moreSingles[2].title)}
                            panelHeight={vizHeight}
                            fitWidth
                        />
                    </EmbeddedViz>
                </ColumnPanel>
                <ColumnPanel title="Severity">
                    <EmbeddedViz title={standard.severity.title} tools={standard.severity.tools}>
                        <StandardPieChart slices={standard.severity.slices} panelHeight={vizHeight} fitWidth />
                    </EmbeddedViz>
                    <EmbeddedViz title={standard.latency.title} tools={standard.latency.tools}>
                        <StandardLineChart
                            values={standard.latency.values}
                            times={standard.latency.times}
                            panelHeight={vizHeight}
                            xAxisTitle="Time"
                            yAxisTitle="ms"
                            fitWidth
                        />
                    </EmbeddedViz>
                </ColumnPanel>
                <ColumnPanel title="Changes">
                    <EmbeddedViz title={standard.changes.title} tools={standard.changes.tools}>
                        <StandardColumnChart
                            values={standard.changes.values}
                            times={standard.changes.times}
                            panelHeight={vizHeight}
                            xAxisTitle="Time"
                            yAxisTitle="Count"
                            fitWidth
                        />
                    </EmbeddedViz>
                </ColumnPanel>
            </div>
        </TabPanel>
    );
}

/** Renders the Metric tab as area charts plus Metric A and Metric B actions. Works with useProfileData('metric') and StandardLineChart. */
function MetricTabContent() {
    const [metricModalOpen, setMetricModalOpen] = useState(false);
    const vizHeight = VIZ_HEIGHT;
    const { data, loading, error } = useProfileData('metric', 'all');
    const metrics = Array.isArray(data?.cards) ? data.cards : [];

    return (
        <TabPanel>
            <FilterRow>
                <FilterLabel>Metrics</FilterLabel>
                <ButtonRow>
                    <Button label="Metric A" appearance="secondary" to={FEEDBACK_URL} />
                    <Button
                        label="Metric B"
                        appearance="secondary"
                        onClick={() => setMetricModalOpen(true)}
                    />
                </ButtonRow>
            </FilterRow>

            <Modal
                open={metricModalOpen}
                onRequestClose={() => setMetricModalOpen(false)}
                style={profileModalStyle}
            >
                <Modal.Header title="Metric B" />
                <Modal.Body>
                    <Paragraph>
                        Placeholder modal for Metric B. Replace this content when you title the
                        button.
                    </Paragraph>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        appearance="primary"
                        label="Close"
                        onClick={() => setMetricModalOpen(false)}
                    />
                </Modal.Footer>
            </Modal>

            <PanelStatus
                loading={loading}
                error={error}
                empty={!loading && !error && metrics.length === 0}
            />

            <CardGrid columns={2}>
                {metrics.map((item) => (
                    <VizCard
                        key={item.title}
                        title={item.title}
                        subheader={item.feed?.subheader}
                        tools={item.feed?.tools}
                    >
                        <VizPanel height={vizHeight} background="transparent">
                            <StandardLineChart
                                values={item.feed?.values}
                                times={item.feed?.times}
                                panelHeight={vizHeight}
                                xAxisTitle="Time"
                                yAxisTitle={item.chart ? 'ms' : 'Count'}
                            />
                        </VizPanel>
                    </VizCard>
                ))}
            </CardGrid>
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
            {activeTabId === 'metric' ? <MetricTabContent /> : null}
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
