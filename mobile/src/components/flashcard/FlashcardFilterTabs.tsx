import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';

interface FlashcardFilterTabsProps {
  positions: string[];
  selectedPosition: string;
  onSelectPosition: (position: string) => void;
  style?: StyleProp<ViewStyle>;
}

export const FlashcardFilterTabs: React.FC<FlashcardFilterTabsProps> = ({
  positions,
  selectedPosition,
  onSelectPosition,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <FlatList
        horizontal
        data={positions}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isSelected = selectedPosition === item;
          const label = item === 'ALL' ? 'Tất cả' : item;

          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => onSelectPosition(item)}
              style={[
                styles.tab,
                isSelected ? styles.tabActive : styles.tabInactive,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  isSelected ? styles.tabTextActive : styles.tabTextInactive,
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: SPACING.sm + 4,
  },
  listContent: {
    gap: SPACING.sm,
    paddingRight: SPACING.md,
  },
  tab: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md - 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabActive: {
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primaryMuted,
  },
  tabInactive: {
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  tabText: {
    fontSize: FONT_SIZES.sm,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  tabTextInactive: {
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});
