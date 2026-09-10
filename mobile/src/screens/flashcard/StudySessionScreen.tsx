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
import { FlashcardItem } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

export const StudySessionScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'StudySession'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { setId, title } = route.params;

  const [loading, setLoading] = useState(true);
  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const flipAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const initSession = async () => {
      try {
        setLoading(true);
        const session = await flashcardApi.startStudySession(setId);
        setCards(session.cards || []);
        setAttemptId(session.attemptId || null);

        if (session.lastFlashcard && session.cards?.length) {
          const foundIdx = session.cards.findIndex((c) => c.id === session.lastFlashcard);
          if (foundIdx > 0) {
            setCurrentIndex(foundIdx);
          }
        }
      } catch (err: any) {
        Alert.alert(
          'Lỗi tải phiên học',
          err.response?.data?.message || 'Không thể bắt đầu phiên học flashcard.'
        );
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };

    initSession();
  }, [setId]);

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

  const currentCard = cards[currentIndex];

  const handleRate = async (rating: 'DIFFICULT' | 'MASTERED') => {
    if (!currentCard || !attemptId || isSubmitting) return;

    try {
      setIsSubmitting(true);
      if (rating === 'MASTERED') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }

      await flashcardApi.rateCard(attemptId, currentCard.id, rating);

      if (isFlipped) {
        flipAnim.setValue(0);
        setIsFlipped(false);
      }

      if (currentIndex + 1 >= cards.length) {
        const summary = await flashcardApi.finishStudySession(attemptId);
        navigation.replace('StudySummary', { summary, setTitle: title });
      } else {
        const nextIdx = currentIndex + 1;
        setCurrentIndex(nextIdx);
        flashcardApi.saveStudyProgress(attemptId, cards[nextIdx].id);
      }
    } catch (e) {
      console.log('Error rating card:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuit = () => {
    Alert.alert(
      'Tạm dừng học?',
      'Tiến độ của bạn sẽ được lưu tự động. Bạn có thể quay lại tiếp tục bất cứ lúc nào.',
      [
        { text: 'Học tiếp', style: 'cancel' },
        {
          text: 'Rời đi',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ]
    );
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
        <Text style={styles.loadingText}>Đang tải thẻ học...</Text>
      </ScreenContainer>
    );
  }

  if (cards.length === 0) {
    return (
      <ScreenContainer style={styles.centerContainer}>
        <Text style={styles.emptyText}>Bộ thẻ này hiện chưa có nội dung.</Text>
        <Button title="Quay lại" variant="outline" onPress={() => navigation.goBack()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer safeAreaEdges={['top', 'left', 'right']}>
      {/* Top Session Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={handleQuit} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="close" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>

        <View style={styles.progressCounter}>
          <Text style={styles.progressCounterText}>
            {currentIndex + 1} / {cards.length}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => Alert.alert('Gợi ý', 'Chạm vào thẻ để lật xem lời giải đáp hoặc thuật ngữ.')}
        >
          <Ionicons name="help-circle-outline" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${((currentIndex + 1) / cards.length) * 100}%` },
          ]}
        />
      </View>

      {/* 3D Flip Card Container */}
      <View style={styles.cardArea}>
        <TouchableOpacity
          activeOpacity={0.95}
          onPress={handleFlipCard}
          style={styles.cardTouchWrapper}
        >
          {/* FRONT of card */}
          <Animated.View
            style={[
              styles.flipCard,
              styles.cardFront,
              { transform: [{ rotateY: frontInterpolate }] },
              isFlipped && { opacity: 0 },
            ]}
          >
            <View style={styles.cardBadgeRow}>
              <Badge label="Thuật ngữ / Câu hỏi" variant="blue" />
              <Ionicons name="sync-outline" size={18} color={COLORS.textMuted} />
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardTerm}>{currentCard?.term}</Text>
            </View>

            <View style={styles.hintContainer}>
              <Ionicons name="hand-left-outline" size={15} color={COLORS.textMuted} />
              <Text style={styles.hintTap}>Chạm để lật xem câu trả lời</Text>
            </View>
          </Animated.View>

          {/* BACK of card */}
          <Animated.View
            style={[
              styles.flipCard,
              styles.cardBack,
              { transform: [{ rotateY: backInterpolate }] },
              !isFlipped && { opacity: 0 },
            ]}
          >
            <View style={styles.cardBadgeRow}>
              <Badge label="Giải thích & Trả lời" variant="emerald" />
              <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.successDark} />
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardDefinition}>{currentCard?.definition}</Text>
            </View>

            <View style={styles.hintContainer}>
              <Ionicons name="sync" size={14} color={COLORS.textMuted} />
              <Text style={styles.hintTap}>Chạm để quay lại mặt trước</Text>
            </View>
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Action Rating Buttons */}
      <View style={styles.ratingActionsContainer}>
        <TouchableOpacity
          style={[styles.rateBtn, styles.difficultBtn]}
          activeOpacity={0.8}
          disabled={isSubmitting}
          onPress={() => handleRate('DIFFICULT')}
        >
          <Ionicons name="close-circle" size={20} color={COLORS.dangerDark} />
          <Text style={[styles.rateBtnText, { color: COLORS.dangerDark }]}>Chưa Thuộc</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.rateBtn, styles.masteredBtn]}
          activeOpacity={0.8}
          disabled={isSubmitting}
          onPress={() => handleRate('MASTERED')}
        >
          <Ionicons name="checkmark-circle" size={20} color={COLORS.successDark} />
          <Text style={[styles.rateBtnText, { color: COLORS.successDark }]}>Đã Nhớ</Text>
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
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    marginBottom: SPACING.md,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  progressCounter: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  progressCounterText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.primary,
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
