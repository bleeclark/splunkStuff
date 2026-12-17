import React, { useEffect } from 'react';
import VizTools from './components/VizTools';
import { SPLUNK_SANS } from '../../components/visualizations/chartModel';

export { SPLUNK_SANS };

/** Same blue and gold palette as Profile Demo 6. Chart cards sit on VIZ_CARD_BG. */
export const PAGE_BLUE = '#002D5A';
export const PANEL_BLUE = '#6FA0C8';
export const CARD_NAVY = '#0E3A6B';
export const ACCENT_GOLD = '#DFA611';
export const ACCENT_TEAL = '#5B9BD5';
export const MUTED = 'rgba(255,255,255,0.78)';
export const BORDER = 'rgba(255,255,255,0.16)';
export const VIZ_HEADER = '#7AA8CC';
export const VIZ_BODY = '#0C2E57';
/** Card fill behind a chart. The visualization stays transparent on top of this. */
export const VIZ_CARD_BG = '#01417F';
export const VIZ_BORDER = 'rgba(122, 168, 204, 0.45)';
export const INSTRUCTION_BTN = {
    background: '#FFFFFF',
    color: '#1D2733',
    borderColor: '#FFFFFF',
};

const RESPONSIVE_STYLE_ID = 'ss-cyber-profile-responsive';

const RESPONSIVE_CSS = `
.ss-profile-page {
  min-height: 100vh;
  width: 100%;
  box-sizing: border-box;
  color: #FFFFFF;
  padding: 16px 20px 36px;
  background: ${PAGE_BLUE};
  font-family: ${SPLUNK_SANS};
}
.ss-profile-page button,
.ss-profile-page input,
.ss-profile-page select,
.ss-profile-page textarea,
.ss-profile-page code {
  font-family: inherit;
}
.ss-profile-standard-viz,
.ss-profile-standard-viz * {
  font-family: ${SPLUNK_SANS} !important;
}
.ss-profile-page__inner {
  max-width: none;
  margin: 0 auto;
}
.ss-column-body {
  gap: 10px;
}
.ss-viz-card--embedded {
  background: rgba(4, 28, 58, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 10px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 8px 16px rgba(0, 10, 28, 0.22);
}
.ss-profile-columns {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  align-items: stretch;
}
.ss-profile-columns--four {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.ss-profile-columns a {
  color: #FFFFFF !important;
}
@media (max-width: 1100px) {
  .ss-profile-columns,
  .ss-profile-columns--four {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 720px) {
  .ss-profile-columns,
  .ss-profile-columns--four {
    grid-template-columns: 1fr;
  }
}
.ss-profile-kpi-card {
  background: ${VIZ_BODY};
  border: 1px solid ${VIZ_BORDER};
  border-radius: 6px;
  overflow: hidden;
  box-sizing: border-box;
  min-height: 148px;
  display: flex;
  flex-direction: column;
}
.ss-profile-kpi-card__title {
  display: block;
  width: 100%;
  text-align: left;
  background: ${VIZ_HEADER};
  border: 0;
  padding: 7px 12px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: #FFFFFF;
  cursor: pointer;
  font-family: ${SPLUNK_SANS};
}
.ss-profile-kpi-card__title:hover,
.ss-profile-kpi-card__title:focus {
  background: #8BB4D4;
  color: #FFFFFF;
  outline: none;
}
.ss-profile-kpi-card__title[disabled] {
  cursor: default;
  opacity: 0.95;
}
.ss-profile-kpi-card__body {
  flex: 1 1 auto;
  padding: 12px 14px 14px;
  background: ${VIZ_BODY};
}
.ss-profile-entity-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 10px 14px;
  margin-bottom: 16px;
  padding: 12px 14px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 12px;
  background: #01417F;
  box-shadow: 0 10px 24px rgba(0, 12, 32, 0.22);
  overflow: visible;
}
.ss-profile-entity-bar > div {
  min-width: 0;
  max-width: 100%;
}
.ss-profile-entity-select {
  width: 152px;
  max-width: 152px;
  flex: 0 0 152px;
}
.ss-profile-entity-select [role="combobox"],
.ss-profile-entity-select button {
  width: 152px !important;
  max-width: 152px !important;
  min-width: 0 !important;
  box-sizing: border-box;
  background: #3C444D !important;
  background-color: #3C444D !important;
  border-color: #3C444D !important;
  color: #FFFFFF !important;
}
.ss-profile-asset-details {
  margin-top: 10px;
  padding: 12px 14px 16px;
  border: 1px solid ${BORDER};
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.16);
}
.ss-profile-asset-details h3 {
  margin: 0 0 14px;
  font-size: 15px;
  font-weight: 700;
  color: #FFFFFF;
  font-family: ${SPLUNK_SANS};
}
.ss-profile-radio-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ss-profile-radio {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  line-height: 1.35;
  color: #FFFFFF;
  cursor: pointer;
  user-select: none;
  max-width: 100%;
}
.ss-profile-radio span {
  min-width: 0;
  white-space: normal;
}
.ss-profile-radio input {
  accent-color: ${ACCENT_TEAL};
  width: 14px;
  height: 14px;
  margin: 0;
}
.ss-profile-mode-tabs {
  display: inline-flex;
  border: 1px solid rgba(255,255,255,0.35);
  border-radius: 4px;
  overflow: hidden;
}
.ss-profile-mode-tabs button {
  border-radius: 0 !important;
  margin: 0 !important;
}
.ss-profile-results-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.ss-profile-results-table th,
.ss-profile-results-table td {
  padding: 9px 10px;
  border-bottom: 1px solid ${BORDER};
  text-align: left;
}
.ss-profile-results-table th {
  color: ${MUTED};
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-family: ${SPLUNK_SANS};
}
.ss-profile-results-empty {
  padding: 28px 12px;
  text-align: center;
  color: ${MUTED};
  font-size: 13px;
}
.ss-profile-results-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.ss-profile-results-actions button,
.ss-profile-results-actions a {
  flex: 0 0 auto !important;
  width: auto !important;
  max-width: 100%;
  align-self: center;
}
.ss-profile-results-count {
  color: ${MUTED};
  font-size: 13px;
}
.ss-profile-page button,
.ss-profile-page [role="tab"],
.ss-profile-page a {
  color: #FFFFFF !important;
}
.ss-profile-entity-bar button,
.ss-profile-entity-bar a,
.ss-profile-page .ss-profile-instruction-btn button,
.ss-profile-page .ss-profile-instruction-btn [role="button"],
.ss-profile-page .ss-profile-instruction-btn a {
  background: #0C59A6 !important;
  color: #FFFFFF !important;
  border: 1px solid #002D5A !important;
  border-color: #002D5A !important;
}
.ss-profile-entity-bar .ss-profile-entity-select button,
.ss-profile-entity-bar .ss-profile-entity-select [role="combobox"] {
  background: #3C444D !important;
  background-color: #3C444D !important;
  border-color: #3C444D !important;
  color: #FFFFFF !important;
  font-weight: 400 !important;
}
.ss-profile-standard-viz {
  width: 100%;
  height: 100%;
}
.ss-profile-standard-viz text {
  fill: #FFFFFF !important;
  font-family: ${SPLUNK_SANS} !important;
}
.ss-profile-standard-viz .highcharts-axis-line,
.ss-profile-standard-viz .highcharts-tick {
  stroke: rgba(255, 255, 255, 0.55) !important;
}
.ss-profile-standard-viz .highcharts-grid-line {
  stroke: rgba(255, 255, 255, 0.18) !important;
}
.ss-profile-standard-viz .highcharts-background {
  fill: transparent !important;
}
.ss-profile-standard-viz [data-test="majorValue"] {
  line-height: 1 !important;
  height: auto !important;
}
.ss-profile-standard-viz [data-test="majorValue"]::before,
.ss-profile-standard-viz [data-test="majorValue"]::after {
  line-height: 1 !important;
  height: auto !important;
  vertical-align: baseline !important;
}
.ss-profile-standard-viz [data-test="trendValue"],
.ss-profile-standard-viz [data-test="trendValueIndicator"] {
  line-height: 1 !important;
  height: auto !important;
  overflow: visible !important;
}
.ss-profile-standard-viz [data-test="overflowWrapper"] {
  padding: 2px 8px 0 !important;
  box-sizing: border-box;
  justify-content: center !important;
}
.ss-profile-standard-viz [data-test="single-value-row-align-center"] {
  max-width: 100%;
  width: auto !important;
  margin-left: auto;
  margin-right: auto;
  justify-content: center !important;
  box-sizing: border-box;
}
.ss-profile-filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 24px;
  padding: 8px 0 16px;
  background: transparent;
  border: none;
}
.ss-profile-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.ss-profile-feedback-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
}
.ss-feedback-card {
  color: #FFFFFF;
}
.ss-feedback-card label,
.ss-feedback-card [class*="ControlGroup"] {
  color: #FFFFFF !important;
}
.ss-feedback-submit {
  background: ${ACCENT_GOLD} !important;
  border-color: ${ACCENT_GOLD} !important;
  color: ${PAGE_BLUE} !important;
}
.ss-profile-modal {
  max-width: min(480px, calc(100vw - 24px)) !important;
  width: 100%;
  box-sizing: border-box;
}
@media (max-width: 768px) {
  .ss-profile-page {
    padding: 16px 14px 32px;
  }
  .ss-profile-filter-row {
    flex-direction: column;
    align-items: stretch;
  }
  .ss-profile-actions {
    width: 100%;
  }
  .ss-profile-actions > * {
    flex: 1 1 auto;
    min-width: 0;
  }
  .ss-profile-feedback-actions {
    flex-direction: column;
    align-items: stretch;
  }
  .ss-profile-page h1 {
    font-size: 22px !important;
  }
}
@media (max-width: 400px) {
  .ss-profile-page {
    padding: 12px 10px 28px;
  }
}
`;

/** Injects the shared profile CSS once into the document. Works with Page, VizCard, charts, and the feedback page. */
export function ensureProfileResponsiveStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById(RESPONSIVE_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = RESPONSIVE_STYLE_ID;
    style.textContent = RESPONSIVE_CSS;
    document.head.appendChild(style);
}

/** Page shell that applies the profile background and responsive CSS. Works with every profile, drilldown, and feedback view. */
export function Page({ children, ...rest }) {
    useEffect(() => {
        ensureProfileResponsiveStyles();
    }, []);

    return (
        <div className="ss-profile-page" {...rest}>
            <div className="ss-profile-page__inner">{children}</div>
        </div>
    );
}

/** Renders the page title in the Splunk sans stack. Works with profile, asset, patch, and feedback pages. */
export function PageHeader({ title, ...rest }) {
    return (
        <div style={{ marginBottom: 22 }} {...rest}>
            <div
                style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: ACCENT_GOLD,
                    marginBottom: 8,
                    fontFamily: SPLUNK_SANS,
                }}
            >
                Cyber Profile · Security Operations
            </div>
            <h1
                style={{
                    margin: 0,
                    fontSize: 32,
                    fontWeight: 700,
                    lineHeight: 1.12,
                    color: '#FFFFFF',
                    letterSpacing: '-0.03em',
                    fontFamily: SPLUNK_SANS,
                }}
            >
                {title}
            </h1>
            <div
                style={{
                    marginTop: 12,
                    height: 2,
                    width: 72,
                    borderRadius: 2,
                    background: ACCENT_GOLD,
                }}
            />
        </div>
    );
}

/** Horizontal row for filters and action buttons. Works with the entity picker and the Metric tab. */
export function FilterRow({ children, ...rest }) {
    return (
        <div className="ss-profile-filter-row" {...rest}>
            {children}
        </div>
    );
}

/** Groups filter controls on the left side of a filter row. Works with FilterRow. */
export function FilterCluster({ children, ...rest }) {
    return (
        <div
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 10,
            }}
            {...rest}
        >
            {children}
        </div>
    );
}

/** Small label above a filter control. Works with the entity select and Asset Details filters. */
export function FilterLabel({ children, ...rest }) {
    return (
        <span
            style={{
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: MUTED,
            }}
            {...rest}
        >
            {children}
        </span>
    );
}

/** Wraps a row of Splunk buttons. Works with Metric A/B and other page actions. */
export function ButtonRow({ children, className = '', ...rest }) {
    const classes = ['ss-profile-actions', className].filter(Boolean).join(' ');
    return (
        <div className={classes} {...rest}>
            {children}
        </div>
    );
}

/** Responsive grid for visualization cards. Works with VizCard on the profile and metric tabs. */
export function CardGrid({ children, columns = 3, ...rest }) {
    return (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${
                    columns === 2 ? 280 : 260
                }px), 1fr))`,
                gap: 20,
                marginBottom: 24,
            }}
            {...rest}
        >
            {children}
        </div>
    );
}

/** Section title with an accent bar. Works with KPI and visualization sections. */
export function SectionHeading({ children, subtitle, tone = 'kpi', ...rest }) {
    const accent = tone === 'viz' ? ACCENT_TEAL : ACCENT_GOLD;
    return (
        <div style={{ marginBottom: 12, marginTop: tone === 'viz' ? 8 : 0 }} {...rest}>
            <div
                style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: accent,
                    fontFamily: SPLUNK_SANS,
                }}
            >
                {children}
            </div>
            {subtitle ? (
                <div style={{ fontSize: 13, color: MUTED, marginTop: 4 }}>{subtitle}</div>
            ) : null}
        </div>
    );
}

/** Simple titled card for summary text. Works with profile summary sections. */
export function SummaryCard({ title, children, ...rest }) {
    return (
        <div
            style={{
                background: PANEL_BLUE,
                border: `1px solid ${BORDER}`,
                borderLeft: `3px solid ${ACCENT_GOLD}`,
                borderRadius: 6,
                padding: '16px 18px',
                boxSizing: 'border-box',
                minHeight: 104,
            }}
            {...rest}
        >
            <div
                style={{
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: ACCENT_GOLD,
                    marginBottom: 8,
                    fontFamily: SPLUNK_SANS,
                }}
            >
                {title}
            </div>
            {children}
        </div>
    );
}

/** Column title plus one dark panel that holds every visualization under that title. Works with the profile tab. */
export function ColumnPanel({ title, href, plain = false, children }) {
    const titleStyle = {
        display: 'block',
        boxSizing: 'border-box',
        minHeight: 40,
        height: 'auto',
        background: plain ? 'transparent' : VIZ_HEADER,
        borderBottom: plain ? 'none' : `2px solid ${ACCENT_GOLD}`,
        padding: '8px 14px',
        fontSize: 14,
        fontWeight: 600,
        letterSpacing: '0.01em',
        textTransform: 'none',
        color: '#FFFFFF',
        fontFamily: SPLUNK_SANS,
        textDecoration: 'none',
        lineHeight: 1.3,
        whiteSpace: 'normal',
        overflow: 'visible',
        overflowWrap: 'anywhere',
    };
    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0,
                height: '100%',
                borderRadius: 16,
                overflow: 'hidden',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                boxShadow: '0 14px 32px rgba(0, 10, 28, 0.28)',
                background: VIZ_CARD_BG,
            }}
        >
            {href ? (
                <a href={href} title={title} style={titleStyle}>
                    {title}
                </a>
            ) : (
                <div title={title} style={titleStyle}>
                    {title}
                </div>
            )}
            <div
                className="ss-column-body"
                style={{
                    background: VIZ_CARD_BG,
                    display: 'flex',
                    flexDirection: 'column',
                    flex: '1 1 auto',
                    gap: 10,
                    padding: plain ? '10px 10px 14px' : '12px 10px 14px',
                    boxSizing: 'border-box',
                }}
            >
                {children}
            </div>
        </div>
    );
}

/** Card chrome around a chart. Embedded cards sit inside a column panel. Works with VizTools and the standard charts. */
export function VizCard({ title, subheader, headerBlue = false, embedded = false, href, tools = null, children, ...rest }) {
    const name = title || subheader;
    const caption = title && subheader ? subheader : null;
    const titleStyle = {
        display: 'block',
        background: !embedded && headerBlue ? VIZ_HEADER : 'transparent',
        padding: embedded ? 0 : headerBlue ? '9px 12px' : '4px 4px 8px',
        borderRadius: !embedded && headerBlue ? 6 : 0,
        border: !embedded && headerBlue ? `1px solid ${VIZ_BORDER}` : 'none',
        borderBottom: !embedded && headerBlue ? `1px solid ${VIZ_BORDER}` : 'none',
        fontSize: embedded ? 13 : 12,
        fontWeight: 700,
        color: '#FFFFFF',
        letterSpacing: '-0.01em',
        textTransform: 'none',
        fontFamily: SPLUNK_SANS,
        overflow: 'visible',
        whiteSpace: 'normal',
        overflowWrap: 'anywhere',
        lineHeight: 1.3,
        textDecoration: 'none',
        cursor: href ? 'pointer' : 'default',
    };
    return (
        <div
            {...rest}
            className={embedded ? 'ss-viz-card ss-viz-card--embedded' : 'ss-viz-card'}
            style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
                background: embedded ? undefined : headerBlue ? VIZ_BODY : 'transparent',
                border: embedded ? undefined : headerBlue ? `1px solid ${VIZ_BORDER}` : 'none',
                borderRadius: embedded ? undefined : 10,
                overflow: 'hidden',
                boxSizing: 'border-box',
                boxShadow: !embedded && headerBlue ? '0 10px 24px rgba(0,0,0,0.28)' : undefined,
            }}
        >
            {name ? (
                <div
                    style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        minHeight: embedded ? 28 : undefined,
                        padding: embedded ? (tools ? '8px 28px 0 12px' : '8px 12px 0') : undefined,
                    }}
                >
                    {href ? (
                        <a href={href} title={name} style={titleStyle}>
                            {name}
                        </a>
                    ) : (
                        <div title={name} style={titleStyle}>
                            {name}
                        </div>
                    )}
                    {embedded ? <VizTools tools={tools} part="info" /> : null}
                </div>
            ) : null}
            {caption ? (
                <div
                    title={caption}
                    style={{
                        background: 'transparent',
                        fontSize: 12,
                        fontWeight: 400,
                        color: MUTED,
                        padding: headerBlue && !embedded ? '8px 16px 4px' : '0 14px 4px',
                        lineHeight: 1.35,
                        overflow: 'hidden',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis',
                        fontFamily: SPLUNK_SANS,
                    }}
                >
                    {caption}
                </div>
            ) : null}
            <VizTools tools={tools} part="row" />
            <div
                style={{
                    position: 'relative',
                    flex: '1 1 auto',
                    width: '100%',
                    background: embedded ? 'transparent' : undefined,
                    padding: embedded ? 0 : headerBlue ? '8px 12px 12px' : '0 4px 8px',
                }}
            >
                {embedded ? null : <VizTools tools={tools} part="info" />}
                {children}
            </div>
        </div>
    );
}

/** Fixed-height frame that holds one chart. Works with StandardSplunkViz inside VizCard. */
export function VizPanel({ children, width = '100%', height = 200, background = 'transparent', overflow = 'hidden', ...rest }) {
    return (
        <div
            style={{
                background,
                width,
                height,
                color: '#FFFFFF',
                padding: 0,
                boxSizing: 'border-box',
                overflow,
                position: 'relative',
            }}
            {...rest}
        >
            {children}
        </div>
    );
}

/** Large KPI number. Works with summary and drilldown metric cards. */
export function KpiValue({ children, ...rest }) {
    return (
        <div
            style={{
                fontSize: 28,
                fontWeight: 700,
                lineHeight: 1.2,
                color: '#FFFFFF',
            }}
            {...rest}
        >
            {children}
        </div>
    );
}

/** Secondary KPI change text under a value. Works with KpiValue. */
export function KpiDelta({ children, ...rest }) {
    return (
        <div
            style={{
                fontSize: 13,
                color: MUTED,
                marginTop: 6,
            }}
            {...rest}
        >
            {children}
        </div>
    );
}

/** Content wrapper for the Profile or Metric tab. Works with ProfileTabContent and MetricTabContent. */
export function TabPanel({ children, ...rest }) {
    return (
        <div style={{ paddingTop: 18 }} {...rest}>
            {children}
        </div>
    );
}

/** Modal dialog max-width helper for narrow viewports. */
export const profileModalStyle = {
    maxWidth: 'min(480px, calc(100vw - 24px))',
    width: '100%',
    boxSizing: 'border-box',
};
