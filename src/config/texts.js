// Text configuration for EnergyTune app
// This file centralizes all user-facing text strings for easy modification and potential localization

import { version } from '../../package.json';

export const texts = {
  // App Navigation & Common
  common: {
    loading: 'Loading...',
    error: 'Error',
    back: '‹ Back',
    continue: 'Continue ›',
    complete: 'Complete',
    finishAnyway: 'Finish anyway',
    saved: '✓ Saved',
    cancel: 'Cancel',
    confirm: 'Confirm',
    today: 'Today',
    yesterday: 'Yesterday',
    reset: '↻',
    noData: 'No data',
    noDataEmoji: '📝',
  },

  // Dashboard Screen
  dashboard: {
    title: 'Dashboard',
    subtitle: '',
    
    // Greetings by time of day
    greetings: {
      morning: [
        "Good morning! Ready to seize the day? ☀️",
        "Rise and shine! Today's full of possibilities ✨",
        "Morning! Time to make today amazing 🌅",
        "Good morning! Your energy awaits 💚",
        "Hello sunshine! Let's track some good vibes 🌞",
        "Fresh start energy loading... ⚡",
        "Morning warrior! Let's do this 💪",
        "Dawn breaks, energy peaks! 🌄",
        "Coffee mode: ACTIVATED ☕",
        "Morning magic in progress... ✨",
        "Early bird gets the energy! 🐦",
        "Sunrise vibes incoming! 🌇"
      ],
      afternoon: [
        "Good afternoon! How's your energy flowing? 🌤️",
        "Afternoon check-in! You're doing great 💪",
        "Hey there! Midday momentum building 🚀",
        "Good afternoon! Keep that energy going ⚡",
        "Afternoon vibes! Stay strong 🌟",
        "Midday energy scan complete 📊",
        "Afternoon power-up time! 🔋",
        "Lunch energy boost activated! 🍽️",
        "Halfway through, still crushing it! 🎯",
        "Afternoon excellence mode ON 💼",
        "Sunny afternoon energy! ☀️",
        "Peak performance hours! ⏰"
      ],
      evening: [
        "Good evening! Time to reflect on today 🌅",
        "Evening check! How did today treat you? 🌙",
        "Good evening! Wind down with some insights 🛋️",
        "Evening reflection time! You made it 💭",
        "Good evening! Ready to unwind? 🌆",
        "Sunset energy evaluation 🌇",
        "Evening wisdom incoming... 🦉",
        "Day's end, mission accomplished! 🏁",
        "Twilight energy check! 🌌",
        "Evening glow activated ✨",
        "Golden hour insights 🏞️",
        "Dusk analysis mode ON 🌃"
      ],
      night: [
        "Still up? Take care of yourself 🌙",
        "Late night energy check! Rest is important 😴",
        "Good night! Sweet dreams ahead 🌟",
        "Evening wind-down time! You've earned it 💤",
        "Night owl! Remember to rest well 🦉",
        "Midnight energy audit 🕐",
        "Starlight tracking session ⭐",
        "Luna mode: Rest & recharge 🌛",
        "Night shift energy patrol 👮",
        "Dream preparation mode 💭",
        "Nocturnal insights incoming 🔮",
        "Sleep beckons, energy stored 💾"
      ]
    },
    
    // Today's Overview Section
    todayOverview: {
      title: "Today",
      energyLabel: 'Energy Level',
      stressLabel: 'Stress Level',
      editLink: 'Edit',
      noDataTitle: 'Ready to track today?',
      noDataSubtitle: 'Start logging your energy and stress levels',
      addEntryButton: 'Add Entry',
      easterEgg: '🎉 You found the magic! ✨',
      
      // Incomplete entry banner
      incompleteBanner: {
        messages: [
          'Almost there! Finish today\'s check-in ⚡',
          'You\'re so close! Complete your daily tracking ✨',
          'Don\'t miss out! Finish logging your day 🎯',
          'Quick check-in pending! Tap to complete 💪',
          'Finish strong! Complete today\'s entry 🌟',
          'Your insights await! Finish today\'s log 📊',
          'Just a moment away from completion! 🚀',
          'Complete your daily snapshot 📸',
        ],
        tapToComplete: 'Tap to complete',
      },
    },

    // Trends Section
    trends: {
      title: '7-Day Trends',
      detailsButton: 'Details',
      energyLegend: 'Energy',
      stressLegend: 'Stress',
      noDataTitle: 'No trend data yet',
      noDataSubtitle: 'Track for a few days to see patterns',
    },

    // Weekly Insights Section
    weeklyInsights: {
      title: 'Weekly Insights',
      avgEnergyLabel: 'Avg Energy',
      avgStressLabel: 'Avg Stress',
      bestDayLabel: 'Highest Energy Day',
      challengingDayLabel: 'Most Stressful Day',
      peakEnergyLabel: 'Best Time of Day',
      noDataTitle: 'No insights yet',
      noDataSubtitle: 'Keep tracking to unlock insights',
      
      // Info explanations for each metric
      explanations: {
        section: 'Analysis of your energy and stress patterns from the last 7 days.',
        bestDay: 'The day with your highest average energy score from the last 7 days.',
        challengingDay: 'The day with your highest average stress score from the last 7 days.',
        peakEnergy: 'The time period (Morning/Afternoon/Evening) where you typically have the most energy, based on your average scores across the last 7 days.',
      },
    },

    // Today's Overview Section (legacy - keeping for compatibility)
    todayOverview_legacy: {
      title: "Today's Overview",
      energyAverage: 'Energy Average',
      stressAverage: 'Stress Average',
      noDataMessage: 'No data for today. Start tracking your energy and stress levels!',
    },

    // Trends Section (legacy - keeping for compatibility)  
    trends_legacy: {
      energyTitle: 'Energy Trend (7 days)',
      stressTitle: 'Stress Trend (7 days)',
      noEnergyData: 'Start tracking to see your energy trends',
      noStressData: 'Start tracking to see your stress trends',
    },

    // Quick Insights Section
    insights: {
      title: 'Quick Insights',
      noInsights: 'Track more to unlock insights',
      confidenceHigh: 'High confidence',
      confidenceMedium: 'Medium confidence', 
      confidenceLow: 'Low confidence',
    },

    // AI Analytics Section
    ai: {
      title: 'AI Analytics',
      subtitle: 'Advanced pattern recognition',
      enableTitle: 'Enable AI Features',
      enableDescription: 'Unlock AI-powered insights with local analysis',
      modelSize: '~25MB models required',
      privacyNote: 'Your data stays on your device',
      downloadingModels: 'Downloading AI models...',
      analyzingPatterns: 'Analyzing patterns...',
      insightsReady: 'AI insights available',
      noDataYet: 'Need more entries for AI analysis',
      minEntries: 'entries required',
      energyPatterns: '⚡ Energy Patterns',
      stressPatterns: '😰 Stress Patterns',
      recommendations: '💡 AI Recommendations',
      advancedAnalysis: '🔗 Advanced Analysis',
      refreshInsights: 'Refresh Insights',
      confidence: 'confidence',
      highPriority: 'HIGH',
      mediumPriority: 'MEDIUM',
      lowPriority: 'LOW',
      disable: 'Disable AI',
      disableConfirm: 'This will turn off AI features and remove models.',
      disableWarning: 'Are you sure you want to disable AI analytics?',
    },
  },

  // Analytics Screen
  analytics: {
    title: 'Analytics',
    energy: 'Energy',
    stress: 'Stress',

    // Applies to every section on the page
    timeFrame: {
      ranges: { 7: '7D', 30: '1M', 90: '3M', 365: '1Y', all: 'All' },
      customRange: 'Choose dates',
      from: 'From',
      to: 'To',
      averages: 'Averages for this period',
      needsNotes: (needed, count) => `Needs ${needed} days with notes. This period has ${count}.`,
      needsEntries: (needed, count) => `Needs ${needed} days with entries. This period has ${count}.`,
      showWider: (label) => `Show ${label}`,
    },

    trend: {
      title: 'Energy and stress',
      bucket: { day: 'Daily averages', week: 'Weekly averages', month: 'Monthly averages' },
      weekOf: (date) => `Week of ${date}`,
      periods: { all: 'All day', morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' },
      noData: 'No entries in this period',
      noValue: '–',
      noChange: 'Same as before',
      change: (difference) => `${difference > 0 ? '▲' : '▼'} ${Math.abs(difference).toFixed(1)} vs. before`,
      showAverage: 'Show average',
      hint: 'Touch the chart to see a day',
      bestDay: 'Best day',
      hardestDay: 'Hardest day',
      dayScore: (energy, stress) => `Energy ${energy} · Stress ${stress}`,
      energyFrom: 'Energy from',
      stressFrom: 'Stress from',
    },

    rhythm: {
      title: 'Your rhythm',
      timeOfDay: 'Through the day',
      week: 'Through the week',
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      weekdaysPlural: ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'],
      periodPeak: { morning: 'in the morning', afternoon: 'in the afternoon', evening: 'in the evening' },
      peak: (period) => `Your energy is highest ${period}. A good time for demanding tasks.`,
      flat: 'Your energy stays about the same through the day.',
      hardestWeekday: (weekday) => `${weekday} tend to be your hardest days.`,
      calmVsStressful: (calm, stressful) =>
        `On your calmest days your energy averages ${calm}. On your most stressful days it is ${stressful}.`,
    },

    summary: {
      title: 'What to try',
      // [energy][stress], this period compared with the same length of time before
      change: {
        up: {
          up: 'More energy than in the period before, but also more stress.',
          same: 'More energy than in the period before.',
          down: 'More energy and less stress than in the period before.',
        },
        same: {
          up: 'More stress than in the period before.',
          same: 'Energy and stress about the same as in the period before.',
          down: 'Less stress than in the period before.',
        },
        down: {
          up: 'Less energy and more stress than in the period before.',
          same: 'Less energy than in the period before.',
          down: 'Less stress than in the period before, but also less energy.',
        },
      },
      effect: (outcome, effect) => `${effect > 0 ? 'more' : 'less'} ${outcome}`,
      sameDay: (label, effects) => `${label}: ${effects}`,
      nextDay: (label, effects) => `${label}: ${effects} the day after`,
      nothingYet: 'Nothing stands out yet. Effects usually become clear after one to two months of notes.',
      footer: 'Ideas based on what goes together in your entries. They are not medical advice.',
    },

    // What to try, by topic. Topics without a text get no suggestion: nobody should be told to drink more.
    advice: {
      more: {
        sleep_good: 'Protect your sleep',
        exercise: 'Plan your next workout',
        nature: 'Get outside for a walk',
        meditation: 'Take a few minutes to meditate',
        nap: 'Allow yourself a short nap',
        rest: 'Plan a real break',
        friends: 'Meet up with a friend',
        family: 'Make time for family',
        partner: 'Make time for your partner',
        focus: 'Block time for focused work',
        achievement: 'Pick one thing to finish',
        music: 'Put on some music',
        learning: 'Set aside time to learn',
        creative: 'Set aside creative time',
        food: 'Plan a good meal',
        travel: 'Plan your next trip',
        team: 'Work on something together',
        household: 'Tick off one small chore',
        own: (label) => `Make room for “${label}”`,
      },
      less: {
        sleep_bad: 'Go to bed a little earlier',
        deadline: 'Add buffer before deadlines',
        meetings: 'Keep gaps between meetings',
        messages: 'Check messages at set times',
        interruptions: 'Mute notifications while you work',
        workload: 'Move one task off your list',
        conflict: 'Take time to unwind after conflict',
        money: 'Set a fixed time for money matters',
        health: 'Go easy when you feel unwell',
        commute: 'Leave earlier or avoid rush hour',
        tech: 'Plan extra time for tech trouble',
        alcohol: 'Try an evening without alcohol',
        caffeine: 'Try a day with less caffeine',
        food_bad: 'Plan regular meals',
        worry: 'Write your worries down',
        screen: 'Put your phone away for an hour',
        travel: 'Plan a quiet day after travel',
        household: 'Spread chores over the week',
        family: 'Plan quiet time around family days',
        friends: 'Plan quiet time after meeting friends',
        team: 'Plan some time to work alone',
        own: (label) => `Plan some recovery around “${label}”`,
      },
    },

    patterns: {
      title: 'What affects you',
      basedOn: (days, first) => `From ${days} days with notes since ${first}.`,
      helps: 'Good for you',
      drains: 'Hard on you',
      noHelps: 'Nothing clearly goes with your better days yet.',
      noDrains: 'Nothing clearly goes with your harder days yet.',
      unclear: 'No clear effect',
      unclearHint: 'You mention these often, but your energy and stress are about the same with and without them.',
      learningTitle: (days) => `${days} more ${days === 1 ? 'day' : 'days'} with notes to go`,
      learningBody: 'Write down what gave you energy and what stressed you. EnergyTune then compares your days with and without each topic.',
      dayCount: (days) => `${days} ${days === 1 ? 'day' : 'days'}`,
      early: 'Early sign',
      earlyFor: (outcome) => `Early sign for ${outcome}`,
      effect: (outcome, effect) => `${effect > 0 ? '+' : '−'}${Math.abs(effect).toFixed(1)} ${outcome}`,
      nextDayEffect: (effect) => `${effect} the day after`,
      nextDaySentence: (outcome, effect) =>
        `The day after, your ${outcome} is about ${Math.abs(effect).toFixed(1)} points ${effect > 0 ? 'higher' : 'lower'}.`,
      disclaimer: 'This shows what goes together, not what causes what. Everything is calculated on your device.',
      showAll: (count) => `Show all ${count}`,
      showLess: 'Show less',
    },

    detail: {
      done: 'Done',
      tryThis: 'What to try',
      headline: (parts) => `On days you mention this, your ${parts.join(' and your ')}.`,
      part: (outcome, effect) => `${outcome} is about ${Math.abs(effect).toFixed(1)} points ${effect > 0 ? 'higher' : 'lower'}`,
      noEffect: 'Your energy and stress are about the same on days with and without this.',
      notEnough: 'There are not enough days with and without this to compare yet.',
      compare: 'Average rating',
      withTopic: 'Days with it',
      withoutTopic: 'Other days',
      adjusted: 'The numbers above also account for weekends, longer trends and everything else you noted on the same day, so they can differ from these averages.',
      range: (low, high) => `Likely between ${low} and ${high} points`,
      certaintyTitle: 'How sure is this?',
      evidence: {
        clear: 'Clear. The pattern shows up consistently across your entries.',
        early: 'Early sign. It could still be chance and may change as you add days.',
        none: 'No clear effect so far.',
      },
      yourWords: 'In your words',
      days: 'Days',
      moreDays: (count) => `and ${count} more`,
    },
  },

  // Entry Screen
  entry: {
    // Time Period Labels
    periods: {
      morning: 'Morning',
      afternoon: 'Afternoon',
      evening: 'Evening',
      sources: 'Sources',
    },

    // Energy Section
    energy: {
      title: (period) => `${period} Energy Level`,
      subtitle: 'How energized do you feel?',
    },

    // Stress Section
    stress: {
      title: (period) => `${period} Stress Level`,
      subtitle: 'How stressed do you feel?',
    },

    // Sources Section
    sources: {
      energyTitle: 'Energy Sources',
      energySubtitle: 'What gave you energy today?',
      energyPlaceholder: 'e.g., Good sleep, exercise, coffee, completing a project...',
      
      stressTitle: 'Stress Sources',
      stressSubtitle: 'What caused stress today?',
      stressPlaceholder: 'e.g., Deadlines, meetings, technical issues, interruptions...',
    },

    // Alerts & Messages
    alerts: {
      saveEnergyError: 'Failed to save energy level',
      saveStressError: 'Failed to save stress level',
      saveEnergySourcesError: 'Failed to save energy sources',
      saveStressSourcesError: 'Failed to save stress sources',
      loadError: 'Failed to load entry data',
      resetConfirmTitle: 'Reset Day Data',
      resetConfirmMessage: 'This will clear all data for this day. Are you sure?',
      resetError: 'Failed to reset day data',
    },

    // Navigation
    navigation: {
      backButton: '‹ Back',
      continueButton: 'Continue ›',
      completeButton: 'Complete',
    },

    // Shown before rollover hour when still logging the previous calendar day
    gracePeriodBanner: (dateLabel) => `Still logging yesterday · ${dateLabel}`,
  },

  // Rating Scale Component
  ratingScale: {
    feedback: 'Saved!',
  },

  // Input Component
  input: {
    savedIndicator: '✓ Saved',
  },

  // Date Picker Component
  datePicker: {
    selectDate: 'Select Date',
    shortcuts: {
      today: 'Today',
      yesterday: 'Yesterday',
    },
  },

  // Energy & Stress Level Descriptions
  levels: {
    energy: {
      1: { label: 'Exhausted', description: 'Need rest, can\'t focus', emoji: '😴' },
      2: { label: 'Very Low', description: 'Need rest, can\'t focus', emoji: '😪' },
      3: { label: 'Low', description: 'Basic tasks only, avoid important decisions', emoji: '😮‍💨' },
      4: { label: 'Below Average', description: 'Basic tasks only, avoid important decisions', emoji: '😑' },
      5: { label: 'Moderate', description: 'Normal work pace, routine tasks', emoji: '😐' },
      6: { label: 'Above Average', description: 'Normal work pace, routine tasks', emoji: '🙂' },
      7: { label: 'Good', description: 'Productive, can handle meetings and planning', emoji: '😊' },
      8: { label: 'Very Good', description: 'Productive, can handle meetings and planning', emoji: '😄' },
      9: { label: 'Peak', description: 'Deep work, creative tasks, important decisions', emoji: '🚀' },
      10: { label: 'Maximum', description: 'Deep work, creative tasks, important decisions', emoji: '⚡' },
    },
    
    stress: {
      1: { label: 'Very Calm', description: 'Deeply relaxed, clear thinking', emoji: '🧘‍♀️' },
      2: { label: 'Calm', description: 'Relaxed, clear thinking', emoji: '😌' },
      3: { label: 'Neutral', description: 'Normal state, no particular stress', emoji: '😐' },
      4: { label: 'Slightly Elevated', description: 'Minor tension, still manageable', emoji: '😕' },
      5: { label: 'Moderate', description: 'Noticeable stress, some impact on focus', emoji: '😟' },
      6: { label: 'Elevated', description: 'Significant stress, affects concentration', emoji: '😰' },
      7: { label: 'High', description: 'Anxious, difficult to concentrate', emoji: '😨' },
      8: { label: 'Very High', description: 'Severe anxiety, hard to focus', emoji: '😱' },
      9: { label: 'Overwhelming', description: 'Extremely stressed, can\'t work effectively', emoji: '🤯' },
      10: { label: 'Maximum', description: 'Crisis level, unable to function', emoji: '🆘' },
    },
  },

  // Common Energy & Stress Sources
  commonSources: {
    energy: [
      'Good sleep',
      'Exercise',
      'Healthy food',
      'Coffee/Tea',
      'Deep work',
      'Team collaboration',
      'Learning something new',
      'Completing tasks',
      'Quality time with loved ones',
      'Nature/Fresh air',
      'Music',
      'Meditation',
      'Accomplishment',
      'Social interaction',
      'Creative work',
    ],
    
    stress: [
      'Deadline pressure',
      'Technical issues',
      'Context switching',
      'Meetings',
      'Interruptions',
      'Unclear expectations',
      'Workload',
      'Relationship conflicts',
      'Financial concerns',
      'Health worries',
      'Household management',
      'Social obligations',
      'Traffic/Commute',
      'Technology problems',
      'Time pressure',
    ],
  },

  // Chart & Data Display
  chart: {
    noDataLabel: 'No data',
    dayLabels: {
      shortWeekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
  },

  // Date Display Helpers
  dateDisplay: {
    today: (dateStr) => `Today, ${dateStr}`,
    yesterday: 'Yesterday',
  },

  // Profile Screen
  profile: {
    title: 'Profile',
    subtitle: 'Settings and data management',
    
    // Settings Section
    settingsSection: {
      title: 'Settings',
      notifications: 'Notifications',
      reminders: 'Daily Reminders',
      privacyPolicy: 'Privacy Policy',
    },

    // Appearance Section
    appearanceSection: {
      title: 'Appearance',
      description: 'Choose how the app looks',
      automatic: 'Automatic',
      automaticDescription: 'Match system setting',
      light: 'Light',
      lightDescription: 'Always use light mode',
      dark: 'Dark',
      darkDescription: 'Always use dark mode',
    },

    // AI Analytics Section
    aiSection: {
      title: 'AI Analytics',
      description: 'Privacy-first local analysis',
      enableAI: 'Enable AI Features',
      disableAI: 'Disable AI Features',
      modelSize: 'Model Size: ~25MB',
      privacyNote: 'Your data never leaves your device',
      downloadProgress: 'Downloading models...',
      analysisReady: 'AI analysis ready',
    },
    
    // Data Section
    dataSection: {
      title: 'Your Data',
      totalEntries: 'Total Entries',
      firstEntry: 'First Entry',
      lastEntry: 'Latest Entry',
      noData: 'No entries yet',
    },
    
    // Export Section
    exportSection: {
      title: 'Export Data',
      description: 'Download your energy and stress data',
      exportJSON: 'Export as JSON',
      exportCSV: 'Export as CSV',
      exporting: 'Exporting...',
      exportSuccess: 'Export completed',
      exportError: 'Export failed',
      noDataToExport: 'No data to export',
    },
    
    // Import Section
    importSection: {
      title: 'Import Data',
      description: 'Restore data from backup file. Entries with same dates will be overwritten.',
      importFile: 'Choose File to Import',
      importing: 'Importing...',
      importSuccess: (count) => `Successfully imported ${count} entr${count !== 1 ? 'ies' : 'y'}`,
      importError: 'Import failed',
      invalidFile: 'Invalid file format',
      noFileSelected: 'No file selected',
      confirmImport: 'Import Data',
      confirmImportMessage: (count) => `This will add ${count} entr${count !== 1 ? 'ies' : 'y'} to your data. Existing entries for the same dates will be overwritten. Continue?`,
      mergeOption: 'Merge with existing data',
      replaceOption: 'Replace all data',
    },
    
    // Weekly Summary Section
    weeklySummarySection: {
      title: 'Weekly Summary',
      description: 'Get a weekly recap of your energy and stress patterns',
      enableToggle: 'Weekly Summary',
      dayLabel: 'Day of Week',
      timeLabel: 'Time',
      viewLastSummary: 'View Last Summary',
      testNotification: 'Test Notification',
      days: {
        0: 'Sunday',
        1: 'Monday',
        2: 'Tuesday',
        3: 'Wednesday',
        4: 'Thursday',
        5: 'Friday',
        6: 'Saturday',
      },
    },
    
    // Remove Data Section
    removeDataSection: {
      title: 'Remove All Data',
      description: 'Permanently delete all your entries. This action cannot be undone.',
      removeButton: 'Remove All Data',
      warningTitle: 'Delete All Data?',
      warningMessage: 'This will permanently delete all your energy and stress entries. This action cannot be undone.\n\nMake sure you have exported your data if you want to keep a backup.',
      confirmButton: 'Delete All',
      cancelButton: 'Cancel',
      removing: 'Removing...',
      removeSuccess: 'All data has been removed',
      removeError: 'Failed to remove data',
      noDataToRemove: 'No data to remove',
    },
    
    // App Info Section
    appSection: {
      title: 'About',
      version: `Version ${version}`,
      description: 'EnergyTune helps you understand and manage your energy and stress patterns better.',
    },
  },
};

// Helper function to get text by path (e.g., 'dashboard.title')
export const getText = (path, ...args) => {
  const keys = path.split('.');
  let value = texts;
  
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      console.warn(`Text not found for path: ${path}`);
      return path; // Return the path as fallback
    }
  }
  
  // If value is a function, call it with provided arguments
  if (typeof value === 'function') {
    return value(...args);
  }
  
  return value;
};

// Export individual sections for easier imports
export const {
  common,
  dashboard,
  analytics,
  entry,
  ratingScale,
  input,
  datePicker,
  levels,
  commonSources,
  chart,
  dateDisplay,
  profile,
} = texts;
