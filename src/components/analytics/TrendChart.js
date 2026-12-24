import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { parseLocalDate } from '../../utils/helpers';

const HEIGHT = 200;
const PADDING = { top: 10, right: 12, bottom: 26, left: 26 };
const TICKS = [2, 4, 6, 8, 10];
const MAX_X_LABELS = 7;

// Stress is dashed so the two lines can be told apart without relying on red and green
export const SERIES = [
  { key: 'energy', color: 'energyChart' },
  { key: 'stress', color: 'stressChart', dash: '6 4' },
];

const formatTick = (date, bucket, count) => {
  const local = parseLocalDate(date);
  if (bucket === 'day' && count <= 7) return local.toLocaleDateString('en-GB', { weekday: 'short' });
  if (bucket === 'day') return local.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return local.toLocaleDateString('en-GB', { month: 'short' });
};

/** One label per point for a week, otherwise evenly spaced; long ranges get one label per month. */
const getTickIndexes = (points, bucket) => {
  let candidates = points.map((_, i) => i);
  if (bucket !== 'day') {
    candidates = candidates.filter((i) => i === 0 || points[i].date.slice(0, 7) !== points[i - 1].date.slice(0, 7));
    if (bucket === 'week' && candidates[1] <= 1) candidates.shift();
  }
  const step = Math.ceil(candidates.length / (points.length <= 7 ? 7 : MAX_X_LABELS - 1));
  return candidates.filter((_, i) => i % step === 0);
};

export const TrendChart = ({ points, bucket, hidden, selectedIndex, onSelect, theme, accessibilityLabel }) => {
  const [width, setWidth] = useState(0);
  const plotWidth = width - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const x = (index) => PADDING.left + (points.length === 1 ? plotWidth / 2 : (index / (points.length - 1)) * plotWidth);
  const y = (value) => PADDING.top + ((10 - value) / 9) * plotHeight;

  // The pan responder is created once, so it reads the current props through a ref
  const selectAt = useRef(null);
  selectAt.current = (touchX) => {
    const target = Math.round(((touchX - PADDING.left) / plotWidth) * (points.length - 1)) || 0;
    const withData = points.map((point, i) => (point.energy !== null || point.stress !== null ? i : -1)).filter((i) => i >= 0);
    if (withData.length === 0) return;
    onSelect(withData.reduce((best, i) => (Math.abs(i - target) < Math.abs(best - target) ? i : best)));
  };
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, { dx, dy }) => Math.abs(dx) > Math.abs(dy),
        // Sideways drags read the chart, vertical drags keep scrolling the page
        onPanResponderTerminationRequest: (_, { dx, dy }) => Math.abs(dy) > Math.abs(dx),
        onPanResponderGrant: (event) => selectAt.current(event.nativeEvent.locationX),
        onPanResponderMove: (event) => selectAt.current(event.nativeEvent.locationX),
      }),
    []
  );

  const getPath = (key) => {
    let path = '';
    let previous = null;
    points.forEach((point, i) => {
      if (point[key] === null) {
        previous = null;
        return;
      }
      path += `${previous === null ? 'M' : 'L'}${x(i).toFixed(1)} ${y(point[key]).toFixed(1)}`;
      previous = i;
    });
    return path;
  };

  const isIsolated = (key, i) => (points[i - 1]?.[key] ?? null) === null && (points[i + 1]?.[key] ?? null) === null;
  const showDots = points.length <= 14;
  const bandWidth = points.length > 1 ? plotWidth / (points.length - 1) : plotWidth;
  const isWeekend = (date) => [0, 6].includes(parseLocalDate(date).getDay());
  const left = PADDING.left;
  const right = width - PADDING.right;

  return (
    <View
      style={styles.container}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      {...responder.panHandlers}
    >
      {width > 0 && (
        <Svg width={width} height={HEIGHT} pointerEvents="none">
          {bucket === 'day' &&
            points.map(({ date }, i) => {
              if (!isWeekend(date)) return null;
              const start = Math.max(left, x(i) - bandWidth / 2);
              return (
                <Rect
                  key={date}
                  x={start}
                  y={PADDING.top}
                  width={Math.min(right, x(i) + bandWidth / 2) - start}
                  height={plotHeight}
                  fill={theme.colors.quaternaryFill}
                />
              );
            })}
          {TICKS.map((tick) => (
            <G key={tick}>
              <Line x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke={theme.colors.separator} strokeWidth={StyleSheet.hairlineWidth} />
              <SvgText x={left - 8} y={y(tick) + 4} fontSize={11} fill={theme.colors.systemGray} textAnchor="end">
                {tick}
              </SvgText>
            </G>
          ))}
          {getTickIndexes(points, bucket).map((i) => (
            <SvgText
              key={i}
              x={x(i)}
              y={HEIGHT - 6}
              fontSize={11}
              fill={theme.colors.systemGray}
              textAnchor={x(i) > right - 14 ? 'end' : x(i) < left + 14 ? 'start' : 'middle'}
            >
              {formatTick(points[i].date, bucket, points.length)}
            </SvgText>
          ))}
          {selectedIndex !== null && (
            <Line x1={x(selectedIndex)} x2={x(selectedIndex)} y1={PADDING.top} y2={HEIGHT - PADDING.bottom} stroke={theme.colors.systemGray} strokeWidth={1} />
          )}
          {SERIES.filter(({ key }) => !hidden.includes(key)).map(({ key, color, dash }) => (
            <G key={key}>
              <Path
                d={getPath(key)}
                stroke={theme.colors[color]}
                strokeWidth={2.5}
                strokeDasharray={dash}
                strokeLinecap={dash ? 'butt' : 'round'}
                strokeLinejoin="round"
                fill="none"
              />
              {points.map((point, i) =>
                point[key] !== null && (showDots || i === selectedIndex || isIsolated(key, i)) ? (
                  <Circle
                    key={point.date}
                    cx={x(i)}
                    cy={y(point[key])}
                    r={i === selectedIndex ? 6 : 4}
                    fill={theme.colors[color]}
                    stroke={theme.colors.cardBackground}
                    strokeWidth={2}
                  />
                ) : null
              )}
            </G>
          ))}
        </Svg>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: HEIGHT,
    marginHorizontal: -8,
  },
});
