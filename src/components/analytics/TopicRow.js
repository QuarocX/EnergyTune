import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/** List row with an emoji, two lines of text and a chevron. The separator starts at the text, as on iOS. */
export const TopicRow = ({ emoji, title, detail, note, isFirst, onPress, theme }) => (
  <TouchableOpacity style={styles.row} onPress={onPress} accessibilityRole="button">
    <Text style={styles.emoji}>{emoji}</Text>
    <View
      style={[
        styles.content,
        !isFirst && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.separator },
      ]}
    >
      <View style={styles.text}>
        <Text style={[theme.typography.headline, { color: theme.colors.text }]}>{title}</Text>
        <Text style={[theme.typography.subhead, { color: theme.colors.systemGray }]}>{detail}</Text>
        {note ? <Text style={[theme.typography.footnote, { color: theme.colors.systemGray }]}>{note}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={16} color={theme.colors.systemGray3} />
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16 },
  emoji: { fontSize: 26, width: 46 },
  content: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingRight: 16 },
  text: { flex: 1, gap: 2 },
});
