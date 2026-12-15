import React, { useEffect, useMemo, useRef, useState } from 'react';
import layout from '@splunk/react-page/18';
import { getUserTheme } from '@splunk/splunk-utils/themes';

import Button from '@splunk/react-ui/Button';
import Modal from '@splunk/react-ui/Modal';
import Paragraph from '@splunk/react-ui/Paragraph';
import Select from '@splunk/react-ui/Select';

import { filterDemoAssets } from './data/cybersecurityDemoFeeds';
import { useEntityOptions } from './hooks/useEntityOptions';
import CriticalPatchesVizLayout from './components/CriticalPatchesVizLayout';
import AssetDetailsFilters from './components/AssetDetailsFilters';
import AssetResultsTable from './components/AssetResultsTable';
import {
    Page,
    PageHeader,
    FilterLabel,
    PAGE_BLUE,
    PANEL_BLUE,
    profileModalStyle,
} from './ProfileStyles';

const PROFILE_URL = '/app/so_title_details/profile';

const DEFAULT_ASSET_FILTERS = {
    facing: 'all',
    hosts: 'all',
    devices: 'all',
    category: 'all',
    search: '',
};

/** Critical Patches drilldown: entity filter, charts, asset filters, and the results table. Works with CriticalPatchesVizLayout and AssetResultsTable. */
function CriticalPatchesApp() {
    const [entity, setEntity] = useState('');
    const [mode, setMode] = useState('assets');
    const [filters, setFilters] = useState(DEFAULT_ASSET_FILTERS);
    const [selectedIds, setSelectedIds] = useState([]);
    const [instructionsOpen, setInstructionsOpen] = useState(false);
    const instructionsRef = useRef(null);
    const entityOptions = useEntityOptions();

    const filterState = useMemo(
        () => ({
            ...filters,
            entity,
            mode,
        }),
        [filters, entity, mode]
    );

    const tableActive = Boolean(entity);
    const rows = useMemo(
        () => (tableActive ? filterDemoAssets(filterState) : []),
        [tableActive, filterState]
    );

    useEffect(() => {
        setSelectedIds((prev) => prev.filter((id) => rows.some((r) => r.id === id)));
    }, [rows]);

    return (
        <Page>
            <PageHeader title="Title Details" />

            <div className="ss-profile-entity-bar">
                <div style={{ minWidth: 0, flex: '1 1 220px', maxWidth: 'min(320px, 100%)' }}>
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
                <div className="ss-profile-mode-tabs">
                    <Button
                        label="All Assets"
                        appearance={mode === 'assets' ? 'primary' : 'secondary'}
                        onClick={() => setMode('assets')}
                    />
                    <Button
                        label="All Endpoints"
                        appearance={mode === 'endpoints' ? 'primary' : 'secondary'}
                        onClick={() => setMode('endpoints')}
                    />
                </div>
                <div style={{ marginLeft: 'auto' }}>
                    <Button label="Back to Profile" appearance="secondary" to={PROFILE_URL} />
                </div>
            </div>

            <div className="ss-profile-instruction-btn" style={{ marginBottom: 14 }}>
                <Button
                    elementRef={instructionsRef}
                    label="IT Security Services Instructions"
                    appearance="secondary"
                    onClick={() => setInstructionsOpen(true)}
                />
            </div>

            <CriticalPatchesVizLayout
                zeroed={!entity}
                entity={entity}
                mode={mode}
                filters={filters}
            />

            <AssetDetailsFilters
                filters={filters}
                onChange={setFilters}
                showDevices={false}
                recentHostsLabel="Recently Added (-14d)"
            />

            <AssetResultsTable
                active={tableActive}
                rows={rows}
                selectedIds={selectedIds}
                onToggleRow={(id) =>
                    setSelectedIds((prev) =>
                        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                    )
                }
                onToggleAll={(on) => setSelectedIds(on ? rows.map((r) => r.id) : [])}
            />

            <Modal
                open={instructionsOpen}
                returnFocus={instructionsRef}
                onRequestClose={() => setInstructionsOpen(false)}
                style={profileModalStyle}
            >
                <Modal.Header title="IT Security Services Instructions" />
                <Modal.Body>
                    <Paragraph>
                        Select an entity, toggle All Assets / All Endpoints, then use Asset Details
                        filters to populate the results table. Check rows and use Provide Feedback
                        on Checked Items to open a ticket draft.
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
        </Page>
    );
}

/** Mounts the Critical Patches page with the Splunk theme. Works with the profile_critical_patches view. */
export function mountCriticalPatchesPage() {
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
            layout(<CriticalPatchesApp />, { theme: themed });
        })
        .catch((e) => {
            const errorEl = document.createElement('span');
            errorEl.textContent = String(e);
            document.body.appendChild(errorEl);
        });
}
