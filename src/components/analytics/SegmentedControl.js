import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { hapticFeedback } from '../../utils/helpers';

/** @param {Array<{key, label, accessibilityLabel?}>} options */
export const SegmentedControl = ({ options, selected, onSelect, theme, style }) => (
  <View style={[styles.track, { backgroundColor: theme.colors.tertiaryFill }, style]}>
    {options.map(({ key, label }) => {
      const isSelected = key === selected;
      return (
        <TouchableOpacity
          key={key}
          style={[styles.segment, isSelected && { backgroundColor: theme.colors.tertiaryBackground }]}
          onPress={() => {
            hapticFeedback();
            onSelect(key);
          }}
          accessibilityRole="button"
          accessibilityState={{ selected: isSelected }}
        >
          <Text
            style={[styles.label, { color: theme.colors.text }, isSelected && styles.selectedLabel]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 2,
  },
  segment: {
    flex: 1,
    minHeight: 36,
    paddingHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 13,
  },
  selectedLabel: {
    fontWeight: '600',
  },
});
