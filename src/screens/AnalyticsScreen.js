import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnalyticsEmptyState, AnalyticsLoadingState, MINIMUM_ENTRIES_REQUIRED } from '../components/analytics/AnalyticsStates';
import { PatternsCard } from '../components/analytics/PatternsCard';
import { PatternDetail } from '../components/analytics/PatternDetail';
import { RhythmCard } from '../components/analytics/RhythmCard';
import { SummaryCard } from '../components/analytics/SummaryCard';
import { TrendCard } from '../components/analytics/TrendCard';
import { analytics } from '../config/texts';
import { getTheme } from '../config/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useDays } from '../hooks/useDays';
import { findPatterns } from '../insights/insights';
import { getOverview } from '../insights/overview';
import { hapticFeedback } from '../utils/helpers';

export const AnalyticsScreen = ({ navigation }) => {
  const { isDarkMode } = useTheme();
  const theme = getTheme(isDarkMode);
  const { days, refresh } = useDays();
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState(null);
  const patterns = useMemo(() => findPatterns(days ?? []), [days]);
  const overview = useMemo(() => getOverview(patterns), [patterns]);

  const select = (topic) => {
    hapticFeedback();
    setSelected(topic);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const header = (
    <View style={styles.header}>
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
    return (
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {header}
        <SummaryCard days={days} patterns={patterns} suggestions={overview.suggestions} onSelect={select} theme={theme} />
        <TrendCard days={days} theme={theme} />
        <RhythmCard days={days} theme={theme} />
        <PatternsCard patterns={patterns} overview={overview} onSelect={select} theme={theme} />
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
  header: { paddingTop: 16, paddingHorizontal: 20, paddingBottom: 12 },
});
