import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { FlashcardSet } from '../../types';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';

interface FlashcardDeckCardProps {
  set: FlashcardSet;
  onPress: () => void;
  variant?: 'default' | 'continue';
  style?: StyleProp<ViewStyle>;
}

export const FlashcardDeckCard: React.FC<FlashcardDeckCardProps> = ({
  set,
  onPress,
  variant = 'default',
  style,
}) => {
  const total = set.totalCards || 0;
  const mastered = set.masteredCards || 0;
  const percent = total > 0 ? Math.min(100, Math.round((mastered / total) * 100)) : 0;

  const isCompleted = set.status === 'COMPLETED' || (total > 0 && mastered >= total);
  const isNotStarted = percent === 0 && set.status !== 'IN_PROGRESS';

  // Nhãn tiến độ & text còn lại
  let progressLabel = `Đã học ${mastered}/${total}`;
  let remainingLabel = `Còn ${Math.max(0, total - mastered)} thẻ`;
  let buttonLabel = 'Tiếp tục';
  let isSecondaryButton = false;

  if (isCompleted) {
    progressLabel = 'Đã hoàn thành';
    remainingLabel = `${mastered}/${total} thẻ`;
    buttonLabel = 'Ôn lại';
    isSecondaryButton = true;
  } else if (isNotStarted) {
    progressLabel = 'Chưa bắt đầu';
    remainingLabel = `${total} thẻ chưa học`;
    buttonLabel = 'Bắt đầu';
  }

  // Phân bổ Badge & Subtitle
  const badgeText = set.topic?.trim() || set.targetPosition?.trim() || 'Flashcard';
  const subtitleText = set.topic && set.targetPosition ? set.targetPosition : null;

  const isContinueVariant = variant === 'continue';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[
        styles.card,
        isContinueVariant ? styles.continueCard : styles.defaultCard,
        style,
      ]}
    >
      {/* Header: Badge, Title, Subtitle & Total count */}
      <View style={styles.cardTop}>
        <View style={styles.cardHeaderMain}>
          <View style={styles.badge}>
            <Text style={styles.badgeText} numberOfLines={1}>
              {badgeText}
            </Text>
          </View>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {set.title}
          </Text>
          {subtitleText ? (
            <Text style={styles.positionText} numberOfLines={1}>
              {subtitleText}
            </Text>
          ) : null}
        </View>
        <Text style={styles.countText}>{total} thẻ</Text>
      </View>

      {/* Progress row */}
      <View style={styles.progressRow}>
        <Text style={styles.progressStatus}>{progressLabel}</Text>
        <Text
          style={[
            styles.progressPercent,
            isCompleted && styles.progressPercentCompleted,
          ]}
        >
          {percent}%
        </Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressBar,
            {
              width: `${percent}%`,
              backgroundColor: isCompleted ? COLORS.success : COLORS.primary,
            },
          ]}
        />
      </View>

      {/* Bottom row: Remaining & CTA Button */}
      <View style={styles.cardBottom}>
        <Text style={styles.learnedText}>{remainingLabel}</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onPress}
          style={[
            styles.actionButton,
            isSecondaryButton ? styles.secondaryButton : styles.primaryButton,
          ]}
        >
          <Text
            style={[
              styles.actionButtonText,
              isSecondaryButton
                ? styles.secondaryButtonText
                : styles.primaryButtonText,
            ]}
          >
            {buttonLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg + 2, // 16px
    padding: SPACING.md,
    borderWidth: 1,
  },
  defaultCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  continueCard: {
    backgroundColor: COLORS.primaryMuted,
    borderColor: COLORS.primaryBorder,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm + 4,
  },
  cardHeaderMain: {
    flex: 1,
    alignItems: 'flex-start',
  },
  badge: {
    backgroundColor: COLORS.primaryMuted,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm + 1,
    marginBottom: SPACING.xs + 2,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  badgeText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  cardTitle: {
    fontSize: FONT_SIZES.md + 1,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 22,
  },
  positionText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  countText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 6,
  },
  progressStatus: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  progressPercent: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '700',
  },
  progressPercentCompleted: {
    color: COLORS.success,
  },
  progressTrack: {
    height: 7,
    width: '100%',
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm + 4,
    marginTop: 14,
  },
  learnedText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  actionButton: {
    borderRadius: RADIUS.md,
    paddingVertical: 9,
    paddingHorizontal: SPACING.md,
    minHeight: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
  },
  secondaryButton: {
    backgroundColor: COLORS.surfaceSecondary,
  },
  actionButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
  primaryButtonText: {
    color: COLORS.textInverse,
  },
  secondaryButtonText: {
    color: COLORS.textSecondary,
  },
});
