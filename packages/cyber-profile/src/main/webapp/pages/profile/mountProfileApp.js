import layout from '@splunk/react-page/18';

import { PAGE_BLUE, PANEL_BLUE } from './ProfileStyles';

const SANS =
    "'Splunk Platform Sans', 'Proxima Nova', Roboto, Droid, 'Helvetica Neue', Helvetica, Arial, sans-serif";

/**
 * Draws a profile page immediately.
 * Splunk's getUserTheme() loads get_theme.js and never settles when Web does not
 * respond, which left the view blank. The page theme is local, so it does not wait.
 */
export function mountProfileApp(element, overrides = {}) {
    layout(element, {
        theme: {
            family: 'enterprise',
            colorScheme: 'dark',
            density: 'compact',
            fontFamily: SANS,
            fontFamilyTitle: SANS,
            sansFontFamily: SANS,
            serifFontFamily: SANS,
            monoFontFamily: SANS,
            backgroundColorPage: PAGE_BLUE,
            backgroundColorSection: PAGE_BLUE,
            backgroundColorPopup: PANEL_BLUE,
            contentColorDefault: '#FFFFFF',
            contentColorActive: '#FFFFFF',
            colorText: '#FFFFFF',
            colorTextDefault: '#FFFFFF',
            interactiveColorText: '#FFFFFF',
            ...overrides,
        },
    });
}
