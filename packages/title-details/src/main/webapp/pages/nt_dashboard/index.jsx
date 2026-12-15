import React, { useEffect, useState } from 'react';
import layout from '@splunk/react-page/18';
import { getUserTheme } from '@splunk/splunk-utils/themes';

import Button from '@splunk/react-ui/Button';
import Message from '@splunk/react-ui/Message';
import Select from '@splunk/react-ui/Select';
import WaitSpinner from '@splunk/react-ui/WaitSpinner';

import {
    StandardPieChart,
    StandardLineChart,
    StandardColumnChart,
    StandardSingleValueChart,
} from '../../components/visualizations/StandardSplunkViz';
import { VIZ_PANEL_HEIGHT } from '../../components/visualizations/chartModel';
import { useProfileData } from '../profile/hooks/useProfileData';
import { getProfileStandardCharts, isProfileDemoMode } from '../profile/data/profileDemoFeeds';
import { PROFILE_DRILLDOWNS } from '../profile/data/cybersecurityDemoFeeds';
import { useEntityOptions } from '../profile/hooks/useEntityOptions';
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
} from '../profile/ProfileStyles';

const VIZ_HEIGHT = VIZ_PANEL_HEIGHT;
const FEEDBACK_URL = '/app/so_title_details/feedback';

const TOP_LINKS = {
    assets: PROFILE_DRILLDOWNS.find((d) => d.id === 'assets')?.href,
    high_patches: PROFILE_DRILLDOWNS.find((d) => d.id === 'high_patches')?.href,
    critical_patches: PROFILE_DRILLDOWNS.find((d) => d.id === 'critical_patches')?.href,
};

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

function EmbeddedViz({ title, tools, children }) {
    return (
        <VizCard embedded title={title} tools={tools}>
            <VizPanel height={VIZ_HEIGHT} background="transparent" overflow="hidden">
                {children}
            </VizPanel>
        </VizCard>
    );
}

function NtColumns({ entity }) {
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
            <div className="ss-profile-columns ss-profile-columns--four" key={entity || 'all'}>
                <ColumnPanel plain title="Assets" href={TOP_LINKS.assets}>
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
                <ColumnPanel plain title="High Patches" href={TOP_LINKS.high_patches}>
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
                <ColumnPanel plain title="Critical Patches" href={TOP_LINKS.critical_patches}>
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
                <ColumnPanel plain title="Severity">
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
            </div>
        </TabPanel>
    );
}

/** Four-column profile without the light-blue column bars. Works with the NT Dashboard view. */
function NtDashboardPage() {
    const [entity, setEntity] = useState('');
    const entityOptions = useEntityOptions();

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
            <PageHeader title="NT Dashboard" />
            <div className="ss-profile-entity-bar">
                <div style={{ minWidth: 0, flex: '1 1 240px', maxWidth: 'min(320px, 100%)' }}>
                    <FilterLabel>Select an Entity</FilterLabel>
                    <div style={{ marginTop: 6 }}>
                        <Select
                            value={entity}
                            onChange={(e, { value }) => setEntity(value)}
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
                <div style={{ marginLeft: 'auto' }}>
                    <Button label="Provide Feedback" appearance="secondary" to={FEEDBACK_URL} />
                </div>
            </div>
            <NtColumns entity={entity} />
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
        layout(<NtDashboardPage />, { theme: themed });
    })
    .catch((e) => {
        const errorEl = document.createElement('span');
        errorEl.textContent = String(e);
        document.body.appendChild(errorEl);
    });
