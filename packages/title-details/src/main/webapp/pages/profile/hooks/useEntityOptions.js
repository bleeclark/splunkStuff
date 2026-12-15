import { useEffect, useState } from 'react';

import { ENTITY_OPTIONS } from '../data/cybersecurityDemoFeeds';
import { isProfileDemoMode } from '../data/profileDemoFeeds';
import { runProfileSearch } from '../data/profileSearchClient';

const BLANK = { value: '', label: 'Pick An Entity' };

function rowsToOptions(rows) {
    const live = (Array.isArray(rows) ? rows : [])
        .map((row) => ({
            value: String(row.value ?? row.entity ?? '').trim(),
            label: String(row.label ?? row.entity ?? row.value ?? '').trim(),
        }))
        .filter((opt) => opt.label);
    if (!live.length) return null;
    return live.some((opt) => opt.value === '') ? live : [BLANK, ...live];
}

/** Entity dropdown options from td_entity_list, with the built-in list as fallback. */
export function useEntityOptions() {
    const [options, setOptions] = useState(ENTITY_OPTIONS);

    useEffect(() => {
        if (isProfileDemoMode()) return undefined;
        let cancel = false;
        runProfileSearch('entity_list', 'all')
            .then((rows) => {
                const live = rowsToOptions(rows);
                if (!cancel && live) setOptions(live);
            })
            .catch(() => {});
        return () => {
            cancel = true;
        };
    }, []);

    return options;
}
