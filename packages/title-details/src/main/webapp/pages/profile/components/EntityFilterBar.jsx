import React from 'react';
import Select from '@splunk/react-ui/Select';

import { FilterLabel } from '../ProfileStyles';
import { useEntityOptions } from '../hooks/useEntityOptions';

/** Entity dropdown for profile drilldowns. Options come from the td_entity_list loadjob. */
export default function EntityFilterBar({ entity, onEntityChange }) {
    const entityOptions = useEntityOptions();
    return (
        <div className="ss-profile-entity-bar">
            <div style={{ minWidth: 0, flex: '1 1 280px', maxWidth: 'min(360px, 100%)' }}>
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
        </div>
    );
}
