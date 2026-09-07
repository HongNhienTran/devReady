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
import { Card } from '../../components/common/Card';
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

  // Flip card animation ref
  const flipAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const initSession = async () => {
      try {
        setLoading(true);
        const session = await flashcardApi.startStudySession(setId);
        setCards(session.cards || []);
        setAttemptId(session.attemptId || null);

        // Resume at last studied card if available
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

  // Flip toggle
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

      // Reset flip back to front
      if (isFlipped) {
        flipAnim.setValue(0);
        setIsFlipped(false);
      }

      // Check if finished
      if (currentIndex + 1 >= cards.length) {
        const summary = await flashcardApi.finishStudySession(attemptId);
        navigation.replace('StudySummary', { summary, setTitle: title });
      } else {
        const nextIdx = currentIndex + 1;
        setCurrentIndex(nextIdx);
        // Background save progress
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

  // Interpolations for 3D flip effect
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
          <Ionicons name="close" size={26} color={COLORS.textMuted} />
        </TouchableOpacity>

        <View style={styles.progressCounter}>
          <Text style={styles.progressCounterText}>
            {currentIndex + 1} / {cards.length}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => Alert.alert('Gợi ý', 'Chạm vào thẻ để lật xem lời giải đáp hoặc thuật ngữ.')}
        >
          <Ionicons name="help-circle-outline" size={24} color={COLORS.textMuted} />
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
              <Badge label="Thuật ngữ / Câu hỏi" variant="cyan" />
              <Ionicons name="sync-outline" size={18} color={COLORS.textMuted} />
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardTerm}>{currentCard?.term}</Text>
            </View>

            <Text style={styles.hintTap}>Chạm để lật xem câu trả lời 👆</Text>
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
              <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.success} />
            </View>

            <View style={styles.cardContent}>
              <Text style={styles.cardDefinition}>{currentCard?.definition}</Text>
            </View>

            <Text style={styles.hintTap}>Chạm để quay lại mặt trước 🔄</Text>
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
          <Ionicons name="alert-circle-outline" size={22} color={COLORS.danger} />
          <Text style={[styles.rateBtnText, { color: COLORS.danger }]}>Chưa Thuộc</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.rateBtn, styles.masteredBtn]}
          activeOpacity={0.8}
          disabled={isSubmitting}
          onPress={() => handleRate('MASTERED')}
        >
          <Ionicons name="checkmark-circle-outline" size={22} color={COLORS.success} />
          <Text style={[styles.rateBtnText, { color: COLORS.success }]}>Đã Nhớ</Text>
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
  emptyText: {
    color: COLORS.textMuted,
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
    color: COLORS.primary,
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
    backgroundColor: COLORS.primary,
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
    borderColor: 'rgba(6, 182, 212, 0.3)',
  },
  cardBack: {
    backgroundColor: '#132034',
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
