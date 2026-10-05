import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Alert,
  ScrollView,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Button } from '../../components/common/Button';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { flashcardApi } from '../../api/flashcardApi';
import { FlashcardItem, FlashcardId } from '../../types';
import { InlineCodeText } from '../../components/flashcard/InlineCodeText';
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
  const [viewedCardIds, setViewedCardIds] = useState<FlashcardId[]>([]);

  const flipAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let isMounted = true;
    const initSession = async () => {
      try {
        setLoading(true);
        const session = await flashcardApi.startStudySession(setId);
        if (!isMounted) return;

        const loadedCards = session?.cards || [];
        setCards(loadedCards);
        setAttemptId(session?.attemptId || null);

        // Khôi phục thẻ đã xem trước đó
        if (session?.viewedFlashcardIds?.length) {
          setViewedCardIds(session.viewedFlashcardIds.map(String));
        }

        // Khôi phục vị trí học gần nhất
        if (session?.lastFlashcard && loadedCards.length > 0) {
          const foundIdx = loadedCards.findIndex(
            (c) => String(c.id) === String(session.lastFlashcard)
          );
          if (foundIdx >= 0) {
            setCurrentIndex(foundIdx);
          }
        }
      } catch (err: any) {
        if (!isMounted) return;
        Alert.alert(
          'Lỗi tải phiên học',
          err.response?.data?.message || 'Không thể bắt đầu phiên học flashcard.'
        );
        navigation.goBack();
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initSession();
    return () => {
      isMounted = false;
    };
  }, [setId, navigation]);

  const handleFlipCard = useCallback(() => {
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
  }, [flipAnim, isFlipped]);

  const currentCard = cards[currentIndex];

  const handleRate = async (isDifficult: boolean) => {
    if (!currentCard || !attemptId || isSubmitting) return;

    try {
      setIsSubmitting(true);
      if (isDifficult) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      const updatedViewed = Array.from(new Set([...viewedCardIds, currentCard.id]));
      setViewedCardIds(updatedViewed);

      // Gửi đánh giá lên backend
      await flashcardApi.rateCard(attemptId, currentCard.id, isDifficult);

      // Đưa thẻ về mặt trước khi chuyển thẻ
      if (isFlipped) {
        flipAnim.setValue(0);
        setIsFlipped(false);
      }

      if (currentIndex + 1 >= cards.length) {
        // Đã hoàn thành thẻ cuối cùng
        const summary = await flashcardApi.finishStudySession(attemptId, updatedViewed);
        navigation.replace('StudySummary', { summary, setTitle: title });
      } else {
        // Tiếp tục thẻ kế tiếp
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
      'Tiến độ được lưu tự động. Bạn có thể quay lại học tiếp bất cứ lúc nào.',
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

  const handleMoreOptions = () => {
    Alert.alert('Tùy chọn', undefined, [
      {
        text: isFlipped ? 'Lật về câu hỏi' : 'Lật xem đáp án',
        onPress: handleFlipCard,
      },
      {
        text: 'Học lại từ đầu',
        onPress: () => {
          if (attemptId && cards.length > 0) {
            setCurrentIndex(0);
            if (isFlipped) {
              flipAnim.setValue(0);
              setIsFlipped(false);
            }
            flashcardApi.saveStudyProgress(attemptId, cards[0].id);
          }
        },
      },
      {
        text: 'Thoát',
        style: 'destructive',
        onPress: () => navigation.goBack(),
      },
      {
        text: 'Đóng',
        style: 'cancel',
      },
    ]);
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

  const progressPercent = Math.min(
    100,
    Math.max(0, ((currentIndex + 1) / cards.length) * 100)
  );

  return (
    <ScreenContainer safeAreaEdges={['top', 'left', 'right']}>
      {/* 1. Header Bar: Back Button, Title, Options Button */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerIconButton}
          onPress={handleQuit}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Quay lại"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {title}
        </Text>

        <TouchableOpacity
          style={styles.headerIconButton}
          onPress={handleMoreOptions}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Tùy chọn"
        >
          <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {/* 2. Progress Indicator Row: Counter + Horizontal Track */}
      <View style={styles.progressRow}>
        <Text style={styles.progressCounter}>
          {currentIndex + 1} / {cards.length}
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
      </View>

      {/* 3. Main Flashcard Area */}
      <View style={styles.cardArea}>
        <TouchableOpacity
          activeOpacity={0.96}
          onPress={handleFlipCard}
          style={styles.cardTouchWrapper}
        >
          {/* Card Front (Câu hỏi / Thuật ngữ) */}
          <Animated.View
            style={[
              styles.cardBox,
              { transform: [{ rotateY: frontInterpolate }] },
              isFlipped && { opacity: 0 },
            ]}
          >
            <Text style={styles.cardSectionTag}>CÂU HỎI</Text>
            <View style={styles.cardContent}>
              <InlineCodeText
                text={currentCard?.term || ''}
                style={styles.cardFrontText}
              />
            </View>
            <View style={styles.cardFooterPlaceholder} />
          </Animated.View>

          {/* Card Back (Đáp án / Giải thích) */}
          <Animated.View
            style={[
              styles.cardBox,
              { transform: [{ rotateY: backInterpolate }] },
              !isFlipped && { opacity: 0 },
            ]}
          >
            <Text style={styles.cardSectionTag}>ĐÁP ÁN</Text>
            <ScrollView
              style={styles.cardBackScrollView}
              contentContainerStyle={styles.cardBackScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <InlineCodeText
                text={currentCard?.definition || ''}
                style={styles.cardBackText}
                isBack
              />
            </ScrollView>
            <View style={styles.cardFooterPlaceholder} />
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* 4. Action Buttons: Quên & Nhớ */}
      <View style={styles.bottomActionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.forgotBtn]}
          activeOpacity={0.75}
          disabled={isSubmitting}
          onPress={() => handleRate(true)}
        >
          <Text style={styles.forgotBtnText}>Quên</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.rememberBtn]}
          activeOpacity={0.75}
          disabled={isSubmitting}
          onPress={() => handleRate(false)}
        >
          <Text style={styles.rememberBtnText}>Nhớ</Text>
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
    fontSize: FONT_SIZES.sm,
    marginTop: SPACING.md,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    marginBottom: SPACING.md,
  },

  // 1. Header Bar
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
  },
  headerIconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: FONT_SIZES.md + 2,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    marginHorizontal: SPACING.sm,
  },

  // 2. Progress Indicator Row
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
    gap: SPACING.sm + 4,
  },
  progressCounter: {
    fontSize: FONT_SIZES.sm + 1,
    fontWeight: '700',
    color: '#0F172A',
  },
  progressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2563EB',
    borderRadius: RADIUS.full,
  },

  // 3. Flashcard Box
  cardArea: {
    flex: 1,
    justifyContent: 'center',
    marginVertical: SPACING.sm,
  },
  cardTouchWrapper: {
    flex: 1,
    width: '100%',
    maxHeight: 520,
    minHeight: 320,
  },
  cardBox: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: SPACING.lg,
    justifyContent: 'space-between',
    backfaceVisibility: 'hidden',
  },
  cardSectionTag: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
  },
  cardFrontText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 34,
  },
  cardBackScrollView: {
    flex: 1,
    marginVertical: SPACING.xs,
  },
  cardBackScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
  },
  cardBackText: {
    fontSize: 16,
    fontWeight: '400', // Mặt sau không in đậm chữ
    color: '#1E293B',
    textAlign: 'center',
    lineHeight: 26,
  },
  cardFooterPlaceholder: {
    height: 16,
  },

  // 4. Action Buttons
  bottomActionsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingBottom: SPACING.md,
  },
  actionBtn: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  forgotBtn: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  forgotBtnText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#991B1B',
  },
  rememberBtn: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  rememberBtnText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#047857',
  },
});

