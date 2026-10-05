import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Alert,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { flashcardApi } from '../../api/flashcardApi';
import { FlashcardChallenge } from '../../types';
import { InlineCodeText } from '../../components/flashcard/InlineCodeText';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export const DailyChallengeStudyScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'DailyChallengeStudy'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { challengeId } = route.params;

  const [loading, setLoading] = useState(true);
  const [challenge, setChallenge] = useState<FlashcardChallenge | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});

  const flipAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const initChallenge = async () => {
      try {
        setLoading(true);
        const data = await flashcardApi.startChallenge(challengeId);
        setChallenge(data);
      } catch (err: any) {
        Alert.alert('Thông báo', 'Không thể khởi tạo thử thách hôm nay.');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };

    initChallenge();
  }, [challengeId]);

  const handleFlipCard = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isFlipped) {
      Animated.spring(flipAnim, {
        toValue: 0,
        friction: 8,
        tension: 10,
        useNativeDriver: true,
      }).start();
      setIsFlipped(false);
    } else {
      Animated.spring(flipAnim, {
        toValue: 180,
        friction: 8,
        tension: 10,
        useNativeDriver: true,
      }).start();
      setIsFlipped(true);
    }
  };

  const currentItem = challenge?.items?.[currentIndex];

  const handleReview = async (isDifficult: boolean) => {
    if (!currentItem || isSubmitting) return;

    try {
      setIsSubmitting(true);
      if (!isDifficult) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }

      await flashcardApi.reviewChallengeItem(currentItem.id, isDifficult);

      if (isFlipped) {
        flipAnim.setValue(0);
        setIsFlipped(false);
      }

      const total = challenge?.items?.length || 0;
      const updatedAnswers = { ...answers, [currentItem.id]: isDifficult };
      setAnswers(updatedAnswers);

      if (currentIndex + 1 >= total) {
        const completed = await flashcardApi.completeChallenge(challengeId);

        const localCorrect = Object.values(updatedAnswers).filter((isDiff) => !isDiff).length;
        const totalCards =
          completed?.totalCards ||
          completed?.items?.length ||
          completed?.itemCount ||
          total ||
          10;
        const correctCards =
          typeof completed?.correctCards === 'number' && completed.correctCards >= 0
            ? completed.correctCards
            : (completed?.items && completed.items.length > 0
                ? completed.items.filter((it) => it.isDifficult === false).length
                : localCorrect);

        Alert.alert(
          'Xuất sắc! 🎉',
          `Bạn đã hoàn thành Thử thách hôm nay! Kết quả: ${correctCards}/${totalCards} câu chính xác.`,
          [{ text: 'Về trang chủ', onPress: () => navigation.goBack() }]
        );
      } else {
        setCurrentIndex(currentIndex + 1);
      }
    } catch (e) {
      console.log('Error reviewing challenge card:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  if (loading) {
    return (
      <ScreenContainer style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Đang chuẩn bị thử thách hôm nay...</Text>
      </ScreenContainer>
    );
  }

  const items = challenge?.items || [];

  return (
    <ScreenContainer safeAreaEdges={['top', 'left', 'right']}>
      {/* Top Header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="close" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <Badge label="Daily Challenge" variant="indigo" />

        <View style={styles.progressCounter}>
          <Text style={styles.progressCounterText}>
            {currentIndex + 1} / {items.length}
          </Text>
        </View>
      </View>

      {/* Progress Track */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${((currentIndex + 1) / (items.length || 1)) * 100}%` },
          ]}
        />
      </View>

      {/* 3D Flip Card */}
      <View style={styles.cardArea}>
        <TouchableOpacity
          activeOpacity={0.95}
          onPress={handleFlipCard}
          style={styles.cardTouchWrapper}
        >
          {/* Front */}
          <Animated.View
            style={[
              styles.flipCard,
              styles.cardFront,
              { transform: [{ rotateY: frontInterpolate }] },
              isFlipped && { opacity: 0 },
            ]}
          >
            <View style={styles.cardBadgeRow}>
              <Badge label="Thử Thách Phản Xạ" variant="amber" />
              <Ionicons name="sync-outline" size={18} color={COLORS.textMuted} />
            </View>

            <View style={styles.cardContent}>
              <InlineCodeText text={currentItem?.term || ''} style={styles.cardTerm} />
            </View>

            <View style={styles.hintContainer}>
              <Ionicons name="hand-left-outline" size={15} color={COLORS.textMuted} />
              <Text style={styles.hintTap}>Chạm để lật đáp án</Text>
            </View>
          </Animated.View>

          {/* Back */}
          <Animated.View
            style={[
              styles.flipCard,
              styles.cardBack,
              { transform: [{ rotateY: backInterpolate }] },
              !isFlipped && { opacity: 0 },
            ]}
          >
            <View style={styles.cardBadgeRow}>
              <Badge label="Đáp Án Đúng" variant="emerald" />
              <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.successDark} />
            </View>

            <View style={styles.cardContent}>
              <InlineCodeText
                text={currentItem?.definition || ''}
                style={styles.cardDefinition}
                isBack
              />
            </View>

            <View style={styles.hintContainer}>
              <Ionicons name="sync" size={14} color={COLORS.textMuted} />
              <Text style={styles.hintTap}>Chạm để xem lại câu hỏi</Text>
            </View>
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Action Buttons */}
      <View style={styles.ratingActionsContainer}>
        <TouchableOpacity
          style={[styles.rateBtn, styles.difficultBtn]}
          activeOpacity={0.8}
          disabled={isSubmitting}
          onPress={() => handleReview(true)}
        >
          <Ionicons name="close-circle" size={20} color={COLORS.dangerDark} />
          <Text style={[styles.rateBtnText, { color: COLORS.dangerDark }]}>Quên</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.rateBtn, styles.masteredBtn]}
          activeOpacity={0.8}
          disabled={isSubmitting}
          onPress={() => handleReview(false)}
        >
          <Ionicons name="checkmark-circle" size={20} color={COLORS.successDark} />
          <Text style={[styles.rateBtnText, { color: COLORS.successDark }]}>Nhớ</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    marginTop: SPACING.md,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  progressCounter: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  progressCounterText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.purple,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: RADIUS.full,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: SPACING.sm,
  },
  cardTouchWrapper: {
    width: '100%',
    height: 400,
  },
  flipCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    justifyContent: 'space-between',
    backfaceVisibility: 'hidden',
    borderWidth: 1,
    ...COLORS.shadowMd,
  },
  cardFront: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.border,
  },
  cardBack: {
    backgroundColor: '#F0FDF4',
    borderColor: '#A7F3D0',
  },
  cardBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
  },
  cardTerm: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 32,
  },
  cardDefinition: {
    fontSize: FONT_SIZES.md,
    fontWeight: '400',
    color: '#1E293B',
    textAlign: 'center',
    lineHeight: 25,
  },
  hintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  hintTap: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  ratingActionsContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  rateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    gap: SPACING.xs + 2,
    ...COLORS.shadow,
  },
  difficultBtn: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  masteredBtn: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  rateBtnText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
  },
});
