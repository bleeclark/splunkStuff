import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import Area from '@splunk/visualizations/Area';
import Pie from '@splunk/visualizations/Pie';
import Column from '@splunk/visualizations/Column';
import SingleValue from '@splunk/visualizations/SingleValue';

import { useContainerSize } from '../../hooks/useContainerSize';
import {
    AXIS_CHART_OPTIONS,
    PIE_CHART_OPTIONS,
    SINGLE_VALUE_OPTIONS,
    toCategoryDataSource,
    toSingleValueDataSource,
    toTimeSeriesDataSource,
} from './chartModel';

export {
    AXIS_CHART_OPTIONS,
    PIE_CHART_OPTIONS,
    SINGLE_VALUE_OPTIONS,
    toCategoryDataSource,
    toSingleValueDataSource,
    toTimeSeriesDataSource,
} from './chartModel';

/** Measures the panel and passes pixel width and height to a Splunk visualization. Works with useContainerSize and the standard charts. */
function ChartHost({ children, defaultHeight }) {
    const { hostRef, width, height } = useContainerSize({
        minWidth: 40,
        minHeight: 96,
        defaultWidth: 420,
        defaultHeight,
    });
    return (
        <div
            className="ss-profile-standard-viz"
            ref={hostRef}
            style={{ width: '100%', height: '100%', background: 'transparent' }}
        >
            {children(width, height || defaultHeight)}
        </div>
    );
}

ChartHost.propTypes = {
    children: PropTypes.func.isRequired,
    defaultHeight: PropTypes.number,
};

ChartHost.defaultProps = {
    defaultHeight: 200,
};

const PIE_LEGEND_COLORS = ['#7B56DB', '#009CEB', '#00CDAF', '#DD9900', '#FF677B', '#CB2196', '#813193', '#0051B5'];

/** Full slice names under a pie, wrapping instead of truncating. Works with fitWidth pies in a narrow column. */
function PieLegend({ slices }) {
    const items = (Array.isArray(slices) ? slices : []).filter((slice) => {
        const label = String(slice?.label ?? '');
        const value = Number(slice?.value);
        return label && Number.isFinite(value) && value > 0;
    });
    return (
        <div
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '4px 12px',
                padding: '0 8px 2px',
                boxSizing: 'border-box',
            }}
        >
            {items.map((slice, index) => (
                <span
                    key={slice.label}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        color: '#FFFFFF',
                        fontSize: 12,
                        lineHeight: 1.2,
                        whiteSpace: 'normal',
                        overflowWrap: 'anywhere',
                    }}
                >
                    <span
                        style={{
                            width: 10,
                            height: 10,
                            borderRadius: 2,
                            background: PIE_LEGEND_COLORS[index % PIE_LEGEND_COLORS.length],
                            flex: '0 0 auto',
                        }}
                    />
                    {slice.label}
                </span>
            ))}
        </div>
    );
}

/** Renders a Splunk Pie chart that fills its panel. Works with VizCard, profile pie data, and PIE_CHART_OPTIONS. */
export function StandardPieChart({ slices, panelHeight = 200, fitWidth = false }) {
    const dataSources = useMemo(() => toCategoryDataSource(slices), [slices]);
    const options = useMemo(
        () =>
            fitWidth
                ? { ...PIE_CHART_OPTIONS, labelDisplay: 'off', legendDisplay: 'off' }
                : PIE_CHART_OPTIONS,
        [fitWidth]
    );
    return (
        <ChartHost defaultHeight={panelHeight}>
            {(width, height) =>
                fitWidth ? (
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            width,
                            height,
                            justifyContent: 'space-between',
                        }}
                    >
                        <Pie
                            width={width}
                            height={Math.max(120, height - 64)}
                            dataSources={dataSources}
                            options={options}
                        />
                        <PieLegend slices={slices} />
                    </div>
                ) : (
                    <Pie width={width} height={height} dataSources={dataSources} options={options} />
                )
            }
        </ChartHost>
    );
}

StandardPieChart.propTypes = {
    slices: PropTypes.arrayOf(
        PropTypes.shape({
            label: PropTypes.string.isRequired,
            value: PropTypes.number.isRequired,
        })
    ),
    panelHeight: PropTypes.number,
    fitWidth: PropTypes.bool,
};

StandardPieChart.defaultProps = {
    slices: [],
    panelHeight: 200,
    fitWidth: false,
};

/** Renders a Splunk Area chart with time and value axes. Works with profile, metric, and drilldown series. */
export function StandardLineChart({
    values,
    times,
    panelHeight = 200,
    xAxisTitle = 'Time',
    yAxisTitle = 'Value',
    fitWidth = false,
    seriesColor = '#4FC3F7',
}) {
    const dataSources = useMemo(
        () => toTimeSeriesDataSource(values, times),
        [values, times]
    );
    const options = useMemo(
        () => ({
            ...AXIS_CHART_OPTIONS,
            ...(fitWidth
                ? {
                      xAxisLabelRotation: 0,
                      xAxisLabelVisibility: 'auto',
                      yAxisTitleVisibility: 'hide',
                  }
                : {}),
            xAxisTitleText: xAxisTitle,
            yAxisTitleText: yAxisTitle,
            seriesColors: [seriesColor],
            lineWidth: 2.5,
        }),
        [fitWidth, xAxisTitle, yAxisTitle, seriesColor]
    );
    return (
        <ChartHost defaultHeight={panelHeight}>
            {(width, height) => (
                <Area
                    width={width}
                    height={height}
                    dataSources={dataSources}
                    options={options}
                />
            )}
        </ChartHost>
    );
}

StandardLineChart.propTypes = {
    values: PropTypes.arrayOf(PropTypes.number),
    times: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.number])),
    panelHeight: PropTypes.number,
    xAxisTitle: PropTypes.string,
    yAxisTitle: PropTypes.string,
    fitWidth: PropTypes.bool,
    seriesColor: PropTypes.string,
};

StandardLineChart.defaultProps = {
    values: [],
    times: [],
    panelHeight: 200,
    xAxisTitle: 'Time',
    yAxisTitle: 'Value',
    fitWidth: false,
    seriesColor: '#4FC3F7',
};

/** Renders a Splunk Column chart with time and value axes. Works with the Tickets panel and column demo series. */
export function StandardColumnChart({
    values,
    times,
    panelHeight = 200,
    xAxisTitle = 'Time',
    yAxisTitle = 'Value',
    fitWidth = false,
}) {
    const dataSources = useMemo(
        () => toTimeSeriesDataSource(values, times, 'tickets'),
        [values, times]
    );
    const options = useMemo(
        () => ({
            ...AXIS_CHART_OPTIONS,
            ...(fitWidth
                ? {
                      xAxisLabelRotation: 0,
                      xAxisLabelVisibility: 'auto',
                      yAxisTitleVisibility: 'hide',
                  }
                : {}),
            xAxisTitleText: xAxisTitle,
            yAxisTitleText: yAxisTitle,
        }),
        [fitWidth, xAxisTitle, yAxisTitle]
    );
    return (
        <ChartHost defaultHeight={panelHeight}>
            {(width, height) => (
                <Column
                    width={width}
                    height={height}
                    dataSources={dataSources}
                    options={options}
                />
            )}
        </ChartHost>
    );
}

StandardColumnChart.propTypes = {
    values: PropTypes.arrayOf(PropTypes.number),
    times: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.number])),
    panelHeight: PropTypes.number,
    xAxisTitle: PropTypes.string,
    yAxisTitle: PropTypes.string,
    fitWidth: PropTypes.bool,
};

StandardColumnChart.defaultProps = {
    values: [],
    times: [],
    panelHeight: 200,
    xAxisTitle: 'Time',
    yAxisTitle: 'Value',
    fitWidth: false,
};

/** Renders a Splunk SingleValue with a sparkline under the number. Works with Critical Patches and the single-value row. */
export function StandardSingleValueChart({
    values,
    times,
    unit = '',
    panelHeight = 200,
    sparklineDisplay = 'below',
    sparklineStrokeColor = '#FFFFFF',
    sparklineAreaColor = '#7EB6E8',
    showSparklineAreaGraph = true,
    showSparklineTooltip = true,
    sparklineHighlightDots = 1,
    sparklineHighlightSegments = 0,
    sparklineNullValueDisplay = 'connect',
    fitWidth = false,
}) {
    const dataSources = useMemo(() => toSingleValueDataSource(values, times), [values, times]);
    const options = useMemo(
        () => ({
            ...SINGLE_VALUE_OPTIONS,
            unit: unit || '',
            sparklineDisplay,
            sparklineStrokeColor,
            sparklineAreaColor,
            showSparklineAreaGraph,
            showSparklineTooltip,
            sparklineHighlightDots,
            sparklineHighlightSegments,
            sparklineNullValueDisplay,
            ...(fitWidth ? { majorFontSize: 28, trendFontSize: 14, align: 'center' } : {}),
        }),
        [
            unit,
            sparklineDisplay,
            sparklineStrokeColor,
            sparklineAreaColor,
            showSparklineAreaGraph,
            showSparklineTooltip,
            sparklineHighlightDots,
            sparklineHighlightSegments,
            sparklineNullValueDisplay,
            fitWidth,
        ]
    );
    return (
        <ChartHost defaultHeight={panelHeight}>
            {(width, height) => (
                <SingleValue
                    width={width}
                    height={height}
                    dataSources={dataSources}
                    options={options}
                />
            )}
        </ChartHost>
    );
}

StandardSingleValueChart.propTypes = {
    values: PropTypes.arrayOf(PropTypes.number),
    times: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.number])),
    unit: PropTypes.string,
    panelHeight: PropTypes.number,
    sparklineDisplay: PropTypes.oneOf(['below', 'before', 'after', 'off']),
    sparklineStrokeColor: PropTypes.string,
    sparklineAreaColor: PropTypes.string,
    showSparklineAreaGraph: PropTypes.bool,
    showSparklineTooltip: PropTypes.bool,
    sparklineHighlightDots: PropTypes.number,
    sparklineHighlightSegments: PropTypes.number,
    sparklineNullValueDisplay: PropTypes.oneOf(['gaps', 'zero', 'connect']),
    fitWidth: PropTypes.bool,
};

StandardSingleValueChart.defaultProps = {
    values: [],
    times: [],
    unit: '',
    panelHeight: 200,
    sparklineDisplay: 'below',
    sparklineStrokeColor: '#FFFFFF',
    sparklineAreaColor: '#7EB6E8',
    showSparklineAreaGraph: true,
    showSparklineTooltip: true,
    sparklineHighlightDots: 1,
    sparklineHighlightSegments: 0,
    sparklineNullValueDisplay: 'connect',
    fitWidth: false,
};
