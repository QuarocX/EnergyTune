import React, { useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnalyticsEmptyState, AnalyticsLoadingState, MINIMUM_ENTRIES_REQUIRED } from '../components/analytics/AnalyticsStates';
import { PatternsCard } from '../components/analytics/PatternsCard';
import { PatternDetail } from '../components/analytics/PatternDetail';
import { RhythmCard } from '../components/analytics/RhythmCard';
import { SummaryCard } from '../components/analytics/SummaryCard';
import { CustomDates, TimeFrameBar } from '../components/analytics/TimeFrameBar';
import { TrendCard } from '../components/analytics/TrendCard';
import { analytics } from '../config/texts';
import { getTheme } from '../config/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useDays } from '../hooks/useDays';
import { findPatterns, hasNotes } from '../insights/insights';
import { getOverview } from '../insights/overview';
import { checkNoteDays, daysInRange, resolveRange } from '../insights/trends';
import { getTodayString, hapticFeedback } from '../utils/helpers';

const DEFAULT_RANGE = 90; // long enough for every section to have something to say

export const AnalyticsScreen = ({ navigation }) => {
  const { isDarkMode } = useTheme();
  const theme = getTheme(isDarkMode);
  const { days, refresh } = useDays();
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState(null);
  const [range, setRange] = useState(DEFAULT_RANGE); // days, 'all' or { start, end }
  const [headerHeight, setHeaderHeight] = useState(0);
  const [isPinned, setIsPinned] = useState(false);
  const scrollView = useRef(null);
  const today = getTodayString();
  const patterns = useMemo(() => findPatterns(daysInRange(days ?? [], range, today)), [days, range, today]);
  const overview = useMemo(() => getOverview(patterns), [patterns]);

  const select = (topic) => {
    hapticFeedback();
    setSelected(topic);
  };

  const toggleCustom = () => {
    if (typeof range === 'object') {
      setRange(DEFAULT_RANGE);
    } else {
      setRange(resolveRange(range, days, today));
      scrollView.current?.scrollTo({ y: 0, animated: true }); // the date fields are at the top
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const header = (
    <View style={styles.header} onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}>
      <Text style={[theme.typography.largeTitle, { color: theme.colors.text }]} accessibilityRole="header">
        {analytics.title}
      </Text>
    </View>
  );

  const renderContent = () => {
    if (days === null) {
      return (
        <>
          {header}
          <AnalyticsLoadingState theme={theme} />
        </>
      );
    }
    if (days.length < MINIMUM_ENTRIES_REQUIRED) {
      return (
        <>
          {header}
          <AnalyticsEmptyState theme={theme} currentEntryCount={days.length} navigation={navigation} />
        </>
      );
    }
    const { start, end } = resolveRange(range, days, today);
    const noteDays = checkNoteDays(days, range, today);
    return (
      <ScrollView
        ref={scrollView}
        stickyHeaderIndices={[1]}
        onScroll={(event) => setIsPinned(event.nativeEvent.contentOffset.y > headerHeight)}
        scrollEventThrottle={16}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {header}
        <TimeFrameBar
          range={range}
          start={start}
          end={end}
          isPinned={isPinned}
          onSelect={setRange}
          onToggleCustom={toggleCustom}
          theme={theme}
        />
        {typeof range === 'object' && <CustomDates range={range} onChange={setRange} theme={theme} />}
        <SummaryCard
          days={days}
          range={range}
          noteDays={noteDays}
          suggestions={overview.suggestions}
          onSelect={select}
          onSelectRange={setRange}
          theme={theme}
        />
        <TrendCard days={days} range={range} theme={theme} />
        <RhythmCard days={days} range={range} onSelectRange={setRange} theme={theme} />
        <PatternsCard
          patterns={patterns}
          overview={overview}
          noteDays={noteDays}
          totalNoteDays={days.filter(hasNotes).length}
          onSelect={select}
          onSelectRange={setRange}
          theme={theme}
        />
        <PatternDetail topic={selected} days={days} onClose={() => setSelected(null)} theme={theme} />
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      {renderContent()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 24 },
  header: { paddingTop: 16, paddingHorizontal: 20, paddingBottom: 4 },
});
