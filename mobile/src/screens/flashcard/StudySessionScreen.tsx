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
import { COLORS, RADIUS, SPACING } from '../../constants/theme';
import { flashcardApi } from '../../api/flashcardApi';
import { FlashcardItem, FlashcardId } from '../../types';
import { InlineCodeText } from '../../components/flashcard/InlineCodeText';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type ReviewState = 'remembered' | 'forgotten';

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
  const [reviewMap, setReviewMap] = useState<Record<string | number, ReviewState>>({});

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

        // Khôi phục trạng thái đã đánh giá nếu session có sẵn viewedFlashcardIds
        const viewed = Array.isArray(session?.viewedFlashcardIds)
          ? session.viewedFlashcardIds
          : [];
        setViewedCardIds(viewed);

        const initialMap: Record<string | number, ReviewState> = {};
        loadedCards.forEach((c) => {
          if (viewed.includes(c.id)) {
            initialMap[c.id] = c.difficult ? 'forgotten' : 'remembered';
          }
        });
        setReviewMap(initialMap);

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

        // Cập nhật số lượng nhớ / quên
        setReviewMap((prev) => ({
          ...prev,
          [current.id]: isDifficult ? 'forgotten' : 'remembered',
        }));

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
  // - Kéo sang phải: Viền xanh + hiện "NHỚ"
  // - Kéo sang trái: Viền cam + hiện "KHÔNG NHỚ"
  // - Thả tay vượt ngưỡng: Thực hiện đánh giá & chuyển thẻ
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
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

  // Độ mờ khi vuốt sang phải (Nhớ)
  const rememberOpacity = panX.interpolate({
    inputRange: [0, 50, 85],
    outputRange: [0, 0.35, 1],
    extrapolate: 'clamp',
  });

  // Độ mờ khi vuốt sang trái (Không nhớ)
  const forgotOpacity = panX.interpolate({
    inputRange: [-85, -50, 0],
    outputRange: [1, 0.35, 0],
    extrapolate: 'clamp',
  });

  // Đếm số lượng thẻ nhớ / quên
  const forgetCount = Object.values(reviewMap).filter((v) => v === 'forgotten').length;
  const rememberCount = Object.values(reviewMap).filter((v) => v === 'remembered').length;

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
    Math.max(2, Math.round(((currentIndex + 1) / cards.length) * 100))
  );

  return (
    <ScreenContainer
      safeAreaEdges={['top', 'left', 'right', 'bottom']}
      contentContainerStyle={styles.screenContent}
    >
      {/* 1. Header Topbar */}
      <View style={styles.topbar}>
        <View style={styles.navRow}>
          <TouchableOpacity
            style={styles.roundBtn}
            onPress={handleQuit}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Quay lại"
          >
            <Ionicons name="arrow-back" size={20} color="#0F172A" />
          </TouchableOpacity>

          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>

          <View style={styles.headerRightPlaceholder} />
        </View>

        <View style={styles.progressRow}>
          <Text style={styles.counter}>
            {currentIndex + 1} / {cards.length}
          </Text>
          <View style={styles.progressTrack} accessibilityLabel="Tiến độ học">
            <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
          </View>
          <Text style={styles.percent}>{progressPercent}%</Text>
        </View>
      </View>

      {/* 2. Score Boards dính sát 2 mép màn hình */}
      <View style={styles.scoreBoards}>
        <View style={[styles.scoreBox, styles.scoreBoxForget]}>
          <Text style={styles.scoreTextForget}>{forgetCount}</Text>
        </View>
        <View style={[styles.scoreBox, styles.scoreBoxRemember]}>
          <Text style={styles.scoreTextRemember}>{rememberCount}</Text>
        </View>
      </View>

      {/* 3. Main Study Stage & Flashcard */}
      <View style={styles.studyStage} {...panResponder.panHandlers}>
        <Animated.View
          style={[
            styles.flashcardShell,
            {
              transform: [{ translateX: panX }, { rotateZ: cardRotate }],
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.96}
            onPress={handleFlipCard}
            style={styles.flashcardTouchable}
          >
            {/* Card Front (Câu hỏi) */}
            <Animated.View
              style={[
                styles.cardFace,
                { transform: [{ rotateY: frontInterpolate }] },
                isFlipped && { opacity: 0 },
              ]}
            >
              <View style={styles.cardTopAccent} />
              <View style={styles.cardInner}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardKicker}>CÂU HỎI</Text>
                  <Text style={styles.cardNumber}>
                    {String(currentIndex + 1).padStart(2, '0')}
                  </Text>
                </View>

                <View style={styles.questionArea}>
                  <InlineCodeText
                    text={currentCard?.term || ''}
                    style={[
                      styles.questionText,
                      currentCard?.term && currentCard.term.length > 100
                        ? styles.questionTextCompact
                        : undefined,
                    ]}
                  />
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.cardFooterText}>Chạm để xem đáp án</Text>
                </View>
              </View>
            </Animated.View>

            {/* Card Back (Đáp án) */}
            <Animated.View
              style={[
                styles.cardFace,
                styles.cardFaceBack,
                { transform: [{ rotateY: backInterpolate }] },
                !isFlipped && { opacity: 0 },
              ]}
            >
              <View style={styles.cardTopAccent} />
              <View style={styles.cardInner}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardKicker}>ĐÁP ÁN</Text>
                  <Text style={styles.cardNumber}>
                    {String(currentIndex + 1).padStart(2, '0')}
                  </Text>
                </View>

                <View style={styles.answerArea}>
                  <ScrollView
                    style={styles.answerScrollView}
                    contentContainerStyle={styles.answerScrollContent}
                    showsVerticalScrollIndicator={false}
                  >
                    <InlineCodeText
                      text={currentCard?.definition || ''}
                      style={styles.answerText}
                      isBack
                    />
                  </ScrollView>
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.cardFooterText}>Chạm để quay lại câu hỏi</Text>
                </View>
              </View>
            </Animated.View>

            {/* Overlay Viền Xanh & "NHỚ" khi vuốt sang phải */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.swipeFeedbackOverlay,
                styles.rememberBorder,
                { opacity: rememberOpacity },
              ]}
            >
              <View style={[styles.stampBox, styles.rememberStamp]}>
                <Ionicons name="checkmark-circle" size={24} color="#0D9488" />
                <Text style={styles.rememberStampText}>NHỚ</Text>
              </View>
            </Animated.View>

            {/* Overlay Viền Cam & "KHÔNG NHỚ" khi vuốt sang trái */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.swipeFeedbackOverlay,
                styles.forgotBorder,
                { opacity: forgotOpacity },
              ]}
            >
              <View style={[styles.stampBox, styles.forgotStamp]}>
                <Ionicons name="close-circle" size={24} color="#EA580C" />
                <Text style={styles.forgotStampText}>KHÔNG NHỚ</Text>
              </View>
            </Animated.View>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* 4. Footer Gesture Hint */}
      <View style={styles.controls}>
        <Text style={styles.gestureHint}>← Không nhớ</Text>
        <Text style={styles.gestureHint}>Nhớ →</Text>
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
    color: '#64748B',
    fontSize: 14,
    marginTop: SPACING.md,
  },
  emptyText: {
    color: '#64748B',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },

  // Khung toàn màn hình, không cuộn
  screenContent: {
    flex: 1,
    padding: 0,
    justifyContent: 'space-between',
    backgroundColor: '#F6F8FB',
  },

  // 1. Header Topbar
  topbar: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: '#F6F8FB',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(226, 232, 240, 0.85)',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    marginHorizontal: 4,
  },
  headerRightPlaceholder: {
    width: 44,
    height: 44,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  counter: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    minWidth: 46,
  },
  percent: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    minWidth: 32,
    textAlign: 'right',
  },
  progressTrack: {
    flex: 1,
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: '#E3EAF2',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#2563EB',
  },

  // 2. Score Boards dính sát mép trái & phải
  scoreBoards: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  scoreBox: {
    paddingVertical: 5,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreBoxForget: {
    borderWidth: 1.5,
    borderLeftWidth: 0,
    borderColor: '#FED7AA',
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
  scoreTextForget: {
    fontSize: 16,
    fontWeight: '800',
    color: '#EA580C',
  },
  scoreBoxRemember: {
    borderWidth: 1.5,
    borderRightWidth: 0,
    borderColor: '#99F6E4',
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  scoreTextRemember: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0D9488',
  },

  // 3. Study Stage & Card
  studyStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 8,
    minHeight: 0,
  },
  flashcardShell: {
    width: '100%',
    maxWidth: 394,
    height: '100%',
    maxHeight: SCREEN_HEIGHT > 700 ? 520 : 420,
  },
  flashcardTouchable: {
    width: '100%',
    height: '100%',
  },
  cardFace: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 22,
    elevation: 4,
  },
  cardFaceBack: {
    backgroundColor: '#FFFFFF',
  },
  cardTopAccent: {
    height: 4,
    width: '100%',
  },
  cardInner: {
    flex: 1,
    minHeight: 0,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 14,
    justifyContent: 'space-between',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardKicker: {
    fontSize: 11,
    fontWeight: '900',
    color: '#2563EB',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  cardNumber: {
    fontSize: 12,
    fontWeight: '800',
    color: '#94A3B8',
  },

  // Question Area
  questionArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
  },
  questionText: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
  questionTextCompact: {
    fontSize: 18,
    lineHeight: 25,
  },

  // Answer Area
  answerArea: {
    flex: 1,
    minHeight: 0,
    paddingVertical: 8,
  },
  answerScrollView: {
    flex: 1,
  },
  answerScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  answerText: {
    fontSize: 16,
    lineHeight: 25,
    fontWeight: '400',
    color: '#334155',
    textAlign: 'center',
  },

  // Card Footer
  cardFooter: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 28,
  },
  cardFooterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },

  // Swipe Feedback Overlays
  swipeFeedbackOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderRadius: 26,
    paddingTop: 24,
  },
  rememberBorder: {
    borderWidth: 2,
    borderColor: '#0D9488',
    backgroundColor: 'rgba(13, 148, 136, 0.08)',
  },
  forgotBorder: {
    borderWidth: 2,
    borderColor: '#EA580C',
    backgroundColor: 'rgba(234, 88, 12, 0.08)',
  },
  stampBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 20,
    borderRadius: RADIUS.full,
    borderWidth: 2,
  },
  rememberStamp: {
    borderColor: '#0D9488',
    backgroundColor: '#FFFFFF',
  },
  rememberStampText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0D9488',
    letterSpacing: 1.1,
  },
  forgotStamp: {
    borderColor: '#EA580C',
    backgroundColor: '#FFFFFF',
  },
  forgotStampText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#EA580C',
    letterSpacing: 1.1,
  },

  // 4. Controls Footer
  controls: {
    paddingBottom: 30,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
    flexDirection: 'row'
  },
  gestureHint: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textAlign: 'center',
  },
});
