import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnalyticsEmptyState, AnalyticsLoadingState, MINIMUM_ENTRIES_REQUIRED } from '../components/analytics/AnalyticsStates';
import { PatternsCard } from '../components/analytics/PatternsCard';
import { RhythmCard } from '../components/analytics/RhythmCard';
import { TrendCard } from '../components/analytics/TrendCard';
import { analytics } from '../config/texts';
import { getTheme } from '../config/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useDays } from '../hooks/useDays';

export const AnalyticsScreen = ({ navigation }) => {
  const { isDarkMode } = useTheme();
  const theme = getTheme(isDarkMode);
  const { days, refresh } = useDays();
  const [refreshing, setRefreshing] = useState(false);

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
      <Text style={[theme.typography.body, { color: theme.colors.secondaryText }]}>{analytics.subtitle}</Text>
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
        <TrendCard days={days} theme={theme} />
        <PatternsCard days={days} theme={theme} />
        <RhythmCard days={days} theme={theme} />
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
  header: { paddingTop: 24, paddingHorizontal: 24, paddingBottom: 16 },
});
