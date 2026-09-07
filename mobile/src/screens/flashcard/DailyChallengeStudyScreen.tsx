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
import { FlashcardChallenge, FlashcardChallengeItem } from '../../types';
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
      if (currentIndex + 1 >= total) {
        // Complete challenge
        const completed = await flashcardApi.completeChallenge(challengeId);
        Alert.alert(
          'Xuất sắc! 🎉',
          `Bạn đã hoàn thành Thử thách hôm nay! Kết quả: ${completed.correctCards}/${completed.totalCards} câu chính xác.`,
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
        <ActivityIndicator size="large" color={COLORS.secondary} />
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
          <Ionicons name="close" size={26} color={COLORS.textMuted} />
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
              <Text style={styles.cardTerm}>{currentItem?.term}</Text>
            </View>

            <Text style={styles.hintTap}>Chạm để lật đáp án 👆</Text>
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
              <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.success} />
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardDefinition}>{currentItem?.definition}</Text>
            </View>

            <Text style={styles.hintTap}>Chạm để xem lại câu hỏi 🔄</Text>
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
          <Ionicons name="close-circle-outline" size={22} color={COLORS.danger} />
          <Text style={[styles.rateBtnText, { color: COLORS.danger }]}>Chưa Rõ</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.rateBtn, styles.masteredBtn]}
          activeOpacity={0.8}
          disabled={isSubmitting}
          onPress={() => handleReview(false)}
        >
          <Ionicons name="checkmark-circle-outline" size={22} color={COLORS.success} />
          <Text style={[styles.rateBtnText, { color: COLORS.success }]}>Chính Xác</Text>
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
    color: COLORS.textMuted,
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
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  progressCounterText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  progressTrack: {
    height: 4,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.lg,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
  },
  cardArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  cardTouchWrapper: {
    width: '100%',
    height: 380,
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
  },
  cardFront: {
    backgroundColor: COLORS.surface,
    borderColor: 'rgba(99, 102, 241, 0.4)',
  },
  cardBack: {
    backgroundColor: '#181C30',
    borderColor: 'rgba(16, 185, 129, 0.4)',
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
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 24,
  },
  hintTap: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSubtle,
    textAlign: 'center',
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
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    gap: SPACING.xs,
  },
  difficultBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  masteredBtn: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  rateBtnText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
  },
});
