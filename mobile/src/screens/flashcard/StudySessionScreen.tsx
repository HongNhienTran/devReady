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
  Dimensions,
  PanResponder,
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

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

  // Animation values
  const flipAnim = useRef(new Animated.Value(0)).current;
  const panX = useRef(new Animated.Value(0)).current;

  // Refs for gesture access to avoid stale closures
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const cardsRef = useRef(cards);
  cardsRef.current = cards;

  const isFlippedRef = useRef(isFlipped);
  isFlippedRef.current = isFlipped;

  const viewedCardIdsRef = useRef(viewedCardIds);
  viewedCardIdsRef.current = viewedCardIds;

  const attemptIdRef = useRef(attemptId);
  attemptIdRef.current = attemptId;

  const isSubmittingRef = useRef(isSubmitting);
  isSubmittingRef.current = isSubmitting;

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

        // Resume từ thẻ đã học gần nhất nếu có
        if (session?.lastFlashcard && loadedCards.length > 0) {
          const lastIdx = loadedCards.findIndex(
            (c: FlashcardItem) => c.id === session.lastFlashcard
          );
          if (lastIdx > 0) {
            setCurrentIndex(lastIdx);
          }
        }
      } catch (e) {
        console.log('Error initializing study session:', e);
        Alert.alert('Lỗi', 'Không thể tải bộ flashcard này. Vui lòng thử lại sau.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initSession();

    return () => {
      isMounted = false;
    };
  }, [setId, navigation]);

  // Bấm vào thẻ để lật xem đáp án / câu hỏi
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

  // Đánh giá thẻ: vuốt phải = Nhớ (isDifficult: false), vuốt trái = Không nhớ (isDifficult: true)
  const handleRate = useCallback(
    async (isDifficult: boolean) => {
      const current = cardsRef.current[currentIndexRef.current];
      const attempt = attemptIdRef.current;
      if (!current || !attempt || isSubmittingRef.current) return;

      try {
        setIsSubmitting(true);
        if (isDifficult) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }

        const updatedViewed = Array.from(
          new Set([...viewedCardIdsRef.current, current.id])
        );
        setViewedCardIds(updatedViewed);

        // Gửi đánh giá lên backend
        await flashcardApi.rateCard(attempt, current.id, isDifficult);

        const currentList = cardsRef.current;
        const currIdx = currentIndexRef.current;

        if (currIdx + 1 >= currentList.length) {
          // Đã hoàn thành thẻ cuối cùng
          const summary = await flashcardApi.finishStudySession(attempt, updatedViewed);
          navigation.replace('StudySummary', { summary, setTitle: title });
        } else {
          // Bay thẻ ra màn hình theo hướng đánh giá (phải nếu Nhớ, trái nếu Không nhớ)
          const exitX = isDifficult ? -SCREEN_WIDTH - 80 : SCREEN_WIDTH + 80;
          Animated.timing(panX, {
            toValue: exitX,
            duration: 170,
            useNativeDriver: true,
          }).start(() => {
            const nextIdx = currIdx + 1;
            setCurrentIndex(nextIdx);
            if (isFlippedRef.current) {
              flipAnim.setValue(0);
              setIsFlipped(false);
            }
            // Đưa thẻ kế tiếp vào trung tâm
            panX.setValue(0);

            flashcardApi.saveStudyProgress(attempt, currentList[nextIdx].id);
          });
        }
      } catch (e) {
        console.log('Error rating card:', e);
      } finally {
        setIsSubmitting(false);
      }
    },
    [flipAnim, navigation, panX, title]
  );

  // PanResponder bắt cử chỉ vuốt thẻ:
  // - Kéo sang phải: Viền xanh + hiện mờ mờ chữ "Nhớ"
  // - Kéo sang trái: Viền đỏ + hiện mờ mờ chữ "Không nhớ"
  // - Thả tay vượt ngưỡng: Thực hiện đánh giá & chuyển thẻ
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Chỉ bắt khi lướt ngang rõ ràng, cho phép ScrollView cuộn dọc thoải mái
        const isHorizontal = Math.abs(gestureState.dx) > Math.abs(gestureState.dy) * 1.35;
        return isHorizontal && Math.abs(gestureState.dx) > 12;
      },
      onMoveShouldSetPanResponderCapture: (_, gestureState) => {
        const isHorizontal = Math.abs(gestureState.dx) > Math.abs(gestureState.dy) * 1.35;
        return isHorizontal && Math.abs(gestureState.dx) > 15;
      },
      onPanResponderGrant: () => {
        panX.stopAnimation();
      },
      onPanResponderMove: (_, gestureState) => {
        panX.setValue(gestureState.dx);
      },
      onPanResponderRelease: (_, gestureState) => {
        const SWIPE_THRESHOLD = 75;
        const VELOCITY_THRESHOLD = 0.42;

        const isSwipeRight =
          gestureState.dx > SWIPE_THRESHOLD || gestureState.vx > VELOCITY_THRESHOLD;
        const isSwipeLeft =
          gestureState.dx < -SWIPE_THRESHOLD || gestureState.vx < -VELOCITY_THRESHOLD;

        if (isSwipeRight) {
          // Vuốt sang phải -> NHỚ
          handleRate(false);
        } else if (isSwipeLeft) {
          // Vuốt sang trái -> KHÔNG NHỚ
          handleRate(true);
        } else {
          // Thả tay chưa đủ ngưỡng -> trở về vị trí trung tâm
          Animated.spring(panX, {
            toValue: 0,
            friction: 7,
            tension: 50,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(panX, {
          toValue: 0,
          friction: 7,
          tension: 50,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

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
            panX.setValue(0);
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

  // Hiệu ứng nghiêng nhẹ khi vuốt thẻ (Tilt effect)
  const cardRotate = panX.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: ['-10deg', '0deg', '10deg'],
  });

  // Độ mờ viền xanh & chữ "Nhớ" khi vuốt sang phải
  // Tính toán độ rõ nét chữ "NHỚ" khi kéo sang PHẢI (tọa độ dương: từ 0 đến 85)
  const rememberOpacity = panX.interpolate({
    inputRange: [0, 50, 85],     // Ngón tay kéo từ mốc 0 -> 20px -> 85px
    outputRange: [0, 0.35, 1],   // Độ rõ nét tăng từ 0% -> 35% -> 100% (rõ hoàn toàn)
    extrapolate: 'clamp',
  });

  // Tính toán độ rõ nét chữ "KHÔNG NHỚ" khi kéo sang TRÁI (tọa độ âm: từ 0 lùi về -85)
  const forgotOpacity = panX.interpolate({
    inputRange: [-85, -50, 0],   // Ngón tay kéo từ -85px <- -20px <- mốc 0
    outputRange: [1, 0.35, 0],   // Độ rõ nét tương ứng: 100% <- 35% <- 0%
    extrapolate: 'clamp',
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

      {/* 3. Main Flashcard Area with PanResponder */}
      <View style={styles.cardArea} {...panResponder.panHandlers}>
        <Animated.View
          style={[
            styles.cardTouchWrapper,
            {
              transform: [{ translateX: panX }, { rotateZ: cardRotate }],
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.96}
            onPress={handleFlipCard}
            style={styles.cardFlipTouchable}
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
              <View style={styles.hintFlipContainer}>
                <Text style={styles.hintFlipText}>Chạm để xem đáp án</Text>
              </View>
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
              <View style={styles.hintFlipContainer}>
                <Text style={styles.hintFlipText}>Chạm để xem câu hỏi</Text>
              </View>
            </Animated.View>

            {/* Overlay Viền Xanh & Chữ Mờ Mờ "NHỚ" khi vuốt sang phải */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.swipeFeedbackOverlay,
                styles.rememberBorder,
                { opacity: rememberOpacity },
              ]}
            >
              <View style={[styles.stampBox, styles.rememberStamp]}>
                <Ionicons name="checkmark-circle" size={24} color="#059669" />
                <Text style={styles.rememberStampText}>NHỚ</Text>
              </View>
            </Animated.View>

            {/* Overlay Viền Đỏ & Chữ Mờ Mờ "KHÔNG NHỚ" khi vuốt sang trái */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.swipeFeedbackOverlay,
                styles.forgotBorder,
                { opacity: forgotOpacity },
              ]}
            >
              <View style={[styles.stampBox, styles.forgotStamp]}>
                <Ionicons name="close-circle" size={24} color="#DC2626" />
                <Text style={styles.forgotStampText}>KHÔNG NHỚ</Text>
              </View>
            </Animated.View>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Bottom Gesture Hint */}
      <View style={styles.bottomGestureHint}>
        <Text style={styles.bottomGestureHintText}>
          ← Vuốt trái: Không nhớ &nbsp;•&nbsp; Vuốt phải: Nhớ →
        </Text>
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
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.md,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },

  // 1. Header Bar
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  headerIconButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginHorizontal: SPACING.sm,
  },

  // 2. Progress Row
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  progressCounter: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    minWidth: 44,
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
    maxHeight: 560,
    minHeight: 360,
  },
  cardFlipTouchable: {
    width: '100%',
    height: '100%',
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
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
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
    fontWeight: '400',
    color: '#1E293B',
    textAlign: 'center',
    lineHeight: 26,
  },
  hintFlipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 8,
  },
  hintFlipText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#94A3B8',
  },

  // Swipe Feedback Overlays: Viền xanh & đỏ, chữ mờ mờ đặt thẳng thớm chính giữa thẻ
  swipeFeedbackOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderRadius: 22,
    padding: SPACING.md,
  },
  rememberBorder: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(157, 211, 186, 0.3)',
  },
  forgotBorder: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(211, 157, 157, 0.3)',
  },
  stampBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: RADIUS.full,
    borderWidth: 2,
  },
  rememberStamp: {
    borderColor: '#059669',
    backgroundColor: '#FFFFFF',
  },
  rememberStampText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#059669',
    letterSpacing: 1.2,
  },
  forgotStamp: {
    borderColor: '#DC2626',
    backgroundColor: '#FFFFFF',
  },
  forgotStampText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#DC2626',
    letterSpacing: 1.2,
  },

  // 4. Bottom Gesture Hint
  bottomGestureHint: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomGestureHintText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.3,
  },
});
