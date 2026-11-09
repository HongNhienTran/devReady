import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  Alert,
  Platform,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { quizApi } from '../../api/quizApi';
import {
  QuizAttemptResponse,
  QuizQuestionItem,
  QuizOptionItem,
  QuizMode,
} from '../../types';
import { parseCodeSnippetDisplay } from '../../utils/codeSnippet';

type QuizTakeRouteProp = RouteProp<RootStackParamList, 'QuizTake'>;

export const QuizTakeScreen: React.FC = () => {
  const route = useRoute<QuizTakeRouteProp>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { quizId, title: quizTitle, mode = 'EXAM' } = route.params;

  const [attempt, setAttempt] = useState<QuizAttemptResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<number, boolean>>({});

  // Practice Mode feedback
  const [practiceFeedback, setPracticeFeedback] = useState<Record<number, { isCorrect: boolean; selectedOptionId: number }>>({});

  // Timer
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [timeSpent, setTimeSpent] = useState<number>(0);
  const timerRef = useRef<any>(null);

  // Modals
  const [showPaletteModal, setShowPaletteModal] = useState<boolean>(false);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [showExitModal, setShowExitModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // 1. Khởi tạo bài thi từ Backend
  useEffect(() => {
    setIsLoading(true);
    setLoadError(null);

    quizApi
      .startAttempt(quizId, mode)
      .then((res) => {
        setAttempt(res);
        setCurrentIndex(res.currentQuestionIndex || 0);

        // Khởi tạo thời gian đếm ngược (nếu EXAM)
        const durationSec = (res.durationMinutes || 15) * 60;
        setTimeLeft(durationSec);

        // Khôi phục các đáp án đã lưu
        if (res.savedAnswers && res.savedAnswers.length > 0) {
          const answersMap: Record<number, number> = {};
          const reviewMap: Record<number, boolean> = {};
          res.savedAnswers.forEach((ans) => {
            if (ans.selectedOptionId) {
              answersMap[ans.questionId] = ans.selectedOptionId;
            }
            if (ans.isMarkedForReview) {
              reviewMap[ans.questionId] = true;
            }
          });
          setSelectedAnswers(answersMap);
          setMarkedForReview(reviewMap);
        }
      })
      .catch((err) => {
        console.error('>>> Error starting quiz attempt:', err);
        setLoadError('Không thể tải bài trắc nghiệm. Vui lòng kiểm tra kết nối mạng và thử lại.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [quizId, mode]);

  // 2. Timer đếm ngược (EXAM) hoặc đếm tăng dần (PRACTICE)
  useEffect(() => {
    if (!attempt || isSubmitting) return;

    timerRef.current = setInterval(() => {
      setTimeSpent((prev) => prev + 1);

      if (mode === 'EXAM') {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [attempt, mode, isSubmitting]);

  // Tự động nộp bài khi hết giờ
  const handleAutoSubmit = async () => {
    Alert.alert('Hết giờ làm bài', 'Thời gian làm bài đã kết thúc. Hệ thống đang tiến hành nộp bài tự động.');
    await executeSubmit();
  };

  const currentQuestion: QuizQuestionItem | undefined = attempt?.questions?.[currentIndex];
  const totalQuestions = attempt?.questions?.length || 0;

  // 3. Xử lý chọn đáp án
  const handleSelectOption = (option: QuizOptionItem) => {
    if (!attempt || !currentQuestion || isSubmitting) return;

    const qId = currentQuestion.id;
    const isAlreadySelected = selectedAnswers[qId] === option.id;
    const nextOptionId = isAlreadySelected ? undefined : option.id;

    // Cập nhật State
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      if (nextOptionId) {
        next[qId] = nextOptionId;
      } else {
        delete next[qId];
      }
      return next;
    });

    // Practice Mode: phản hồi trực tiếp
    if (mode === 'PRACTICE' && nextOptionId) {
      const isCorrect = option.isCorrect ?? false;
      setPracticeFeedback((prev) => ({
        ...prev,
        [qId]: { isCorrect, selectedOptionId: option.id },
      }));
    }

    // Exam Mode: Lưu câu trả lời ngầm lên Backend
    if (mode === 'EXAM') {
      quizApi.saveAnswer(attempt.id, {
        questionId: qId,
        selectedOptionId: nextOptionId,
        isMarkedForReview: markedForReview[qId] || false,
        currentQuestionIndex: currentIndex,
      }).catch((err) => console.log('Error saving answer:', err));
    }
  };

  // 4. Đánh dấu xem lại
  const handleToggleReview = () => {
    if (!attempt || !currentQuestion) return;
    const qId = currentQuestion.id;
    const nextState = !markedForReview[qId];

    setMarkedForReview((prev) => ({
      ...prev,
      [qId]: nextState,
    }));

    if (mode === 'EXAM') {
      quizApi.saveAnswer(attempt.id, {
        questionId: qId,
        selectedOptionId: selectedAnswers[qId],
        isMarkedForReview: nextState,
        currentQuestionIndex: currentIndex,
      }).catch((err) => console.log('Error saving review status:', err));
    }
  };

  // 5. Nộp bài
  const executeSubmit = async () => {
    if (!attempt || isSubmitting) return;
    setIsSubmitting(true);
    setShowSubmitModal(false);

    try {
      const answersList = Object.entries(selectedAnswers).map(([qid, optId]) => ({
        questionId: Number(qid),
        selectedOptionId: optId,
      }));

      const result = await quizApi.submitAttempt(attempt.id, {
        answers: answersList,
        timeSpentSeconds: timeSpent,
      });

      navigation.replace('QuizResult', {
        attemptId: attempt.id,
        result,
      });
    } catch (err: any) {
      console.error('>>> Submit attempt error:', err);
      Alert.alert('Lỗi nộp bài', 'Không thể gửi kết quả thi lên hệ thống. Vui lòng thử lại!');
      setIsSubmitting(false);
    }
  };

  // Format thời gian hiển thị (MM:SS)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const unansweredCount = totalQuestions - answeredCount;

  if (isLoading) {
    return (
      <ScreenContainer safeAreaEdges={['top']}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Đang tải câu hỏi trắc nghiệm...</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (loadError || !attempt) {
    return (
      <ScreenContainer safeAreaEdges={['top']}>
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={COLORS.danger} />
          <Text style={styles.errorText}>{loadError || 'Đã có lỗi xảy ra'}</Text>
          <Button
            title="Quay lại"
            variant="secondary"
            onPress={() => navigation.goBack()}
            style={{ marginTop: SPACING.md }}
          />
        </View>
      </ScreenContainer>
    );
  }

  const isLowTime = mode === 'EXAM' && timeLeft < 120;
  const currentFeedback = currentQuestion ? practiceFeedback[currentQuestion.id] : null;

  return (
    <ScreenContainer safeAreaEdges={['top', 'left', 'right']}>
      {/* 1. Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => setShowExitModal(true)}
          style={styles.backButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>

        <View style={{ flex: 1, marginHorizontal: SPACING.xs }}>
          <Text style={styles.topBarTitle} numberOfLines={1}>
            {attempt.quizTitle || quizTitle}
          </Text>
          <Text style={styles.topBarMode}>
            {mode === 'EXAM' ? 'Thi Thử (Exam Mode)' : 'Luyện Tập Từng Câu'}
          </Text>
        </View>

        {/* Timer Box */}
        <View style={[styles.timerBox, isLowTime && styles.timerBoxDanger]}>
          <Ionicons
            name={mode === 'EXAM' ? 'timer-outline' : 'time-outline'}
            size={16}
            color={isLowTime ? COLORS.danger : COLORS.primary}
          />
          <Text style={[styles.timerText, isLowTime && styles.timerTextDanger]}>
            {formatTime(mode === 'EXAM' ? timeLeft : timeSpent)}
          </Text>
        </View>

        {/* Palette Modal Trigger */}
        <TouchableOpacity
          onPress={() => setShowPaletteModal(true)}
          style={styles.paletteTrigger}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="grid-outline" size={18} color={COLORS.primary} />
          <Text style={styles.paletteTriggerText}>
            {currentIndex + 1}/{totalQuestions}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${((currentIndex + 1) / totalQuestions) * 100}%` },
          ]}
        />
      </View>

      {/* 2. Main Question Content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {currentQuestion && (
          <View style={styles.questionCard}>
            {/* Question Header */}
            <View style={styles.qHeaderRow}>
              <View style={styles.qNumberBadge}>
                <Text style={styles.qNumberText}>Câu {currentIndex + 1}</Text>
              </View>

              <TouchableOpacity
                onPress={handleToggleReview}
                style={[
                  styles.reviewFlagBtn,
                  markedForReview[currentQuestion.id] && styles.reviewFlagBtnActive,
                ]}
              >
                <Ionicons
                  name={markedForReview[currentQuestion.id] ? 'flag' : 'flag-outline'}
                  size={15}
                  color={markedForReview[currentQuestion.id] ? '#D97706' : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.reviewFlagText,
                    markedForReview[currentQuestion.id] && styles.reviewFlagTextActive,
                  ]}
                >
                  {markedForReview[currentQuestion.id] ? 'Đã đánh dấu' : 'Xem lại sau'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Question Text */}
            <Text style={styles.questionContent}>
              {currentQuestion.content}
            </Text>

            {/* Code Snippet Box (Nếu có) */}
            {(() => {
              const snippet = parseCodeSnippetDisplay(currentQuestion.codeSnippet);
              if (!snippet?.code) return null;
              return (
                <View style={styles.codeSnippetBox}>
                  <View style={styles.codeSnippetHeader}>
                    <Text style={styles.codeSnippetTag}>{snippet.lang.toUpperCase()}</Text>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <Text style={styles.codeSnippetText}>
                      {snippet.code}
                    </Text>
                  </ScrollView>
                </View>
              );
            })()}

            {/* Options List */}
            <View style={styles.optionsList}>
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedAnswers[currentQuestion.id] === opt.id;
                const letter = String.fromCharCode(65 + idx); // A, B, C, D

                // Practice mode feedback colors matching mockup
                let optBorderColor = isSelected ? COLORS.primary : COLORS.border;
                let optBgColor = isSelected ? COLORS.primaryMuted : COLORS.surface;
                let letterBgColor = isSelected ? COLORS.primary : COLORS.surfaceSecondary;
                let letterTextColor = isSelected ? '#FFFFFF' : COLORS.text;
                let contentTextColor = isSelected ? COLORS.primaryDark : COLORS.text;

                if (mode === 'PRACTICE' && currentFeedback) {
                  if (opt.isCorrect) {
                    optBorderColor = '#10B981';
                    optBgColor = '#FFFFFF';
                    letterBgColor = '#059669';
                    letterTextColor = '#FFFFFF';
                    contentTextColor = COLORS.text;
                  } else if (isSelected && !opt.isCorrect) {
                    optBorderColor = '#EF4444';
                    optBgColor = '#FFFFFF';
                    letterBgColor = '#DC2626';
                    letterTextColor = '#FFFFFF';
                    contentTextColor = COLORS.text;
                  } else {
                    optBorderColor = COLORS.border;
                    optBgColor = COLORS.surface;
                    letterBgColor = COLORS.surfaceSecondary;
                    letterTextColor = COLORS.textMuted;
                    contentTextColor = COLORS.textMuted;
                  }
                }

                return (
                  <TouchableOpacity
                    key={opt.id}
                    activeOpacity={0.8}
                    disabled={mode === 'PRACTICE' && Boolean(currentFeedback)}
                    onPress={() => handleSelectOption(opt)}
                    style={[
                      styles.optionItem,
                      { borderColor: optBorderColor, backgroundColor: optBgColor },
                    ]}
                  >
                    <View style={[styles.optionLetterBox, { backgroundColor: letterBgColor }]}>
                      <Text style={[styles.optionLetterText, { color: letterTextColor }]}>
                        {letter}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.optionContentText,
                        { color: contentTextColor },
                        (isSelected || (mode === 'PRACTICE' && currentFeedback && opt.isCorrect)) && { fontWeight: '700' },
                      ]}
                    >
                      {opt.content}
                    </Text>

                    {/* Practice mode badges matching mockup */}
                    {mode === 'PRACTICE' && currentFeedback && (
                      <View style={{ marginLeft: 8 }}>
                        {opt.isCorrect ? (
                          <View style={styles.correctBadge}>
                            <Text style={styles.correctBadgeText}>ĐÁP ÁN ĐÚNG</Text>
                          </View>
                        ) : isSelected && !opt.isCorrect ? (
                          <View style={styles.wrongBadge}>
                            <Text style={styles.wrongBadgeText}>BẠN CHỌN SAI</Text>
                          </View>
                        ) : null}
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Practice Mode Explanation Box matching mockup */}
            {mode === 'PRACTICE' && currentFeedback ? (() => {
              const correctOpt = currentQuestion.options.find((o) => o.isCorrect);
              const correctIdx = currentQuestion.options.findIndex((o) => o.isCorrect);
              const correctLetter = correctIdx >= 0 ? String.fromCharCode(65 + correctIdx) : '';
              const isUserCorrect = currentFeedback.isCorrect;
              const explainText = currentQuestion.explanation || correctOpt?.explanation;

              return (
                <View
                  style={[
                    styles.practiceExplainBox,
                    isUserCorrect ? styles.explainBoxCorrect : styles.explainBoxWrong,
                  ]}
                >
                  <View style={styles.explainHeader}>
                    <Text
                      style={[
                        styles.explainTitle,
                        { color: isUserCorrect ? '#065F46' : '#991B1B' },
                      ]}
                    >
                      Giải thích chi tiết {correctLetter ? `(Đáp án đúng: ${correctLetter})` : ''}
                    </Text>
                    <Text
                      style={[
                        styles.explainBadgeText,
                        { color: isUserCorrect ? '#047857' : '#B91C1C' },
                      ]}
                    >
                      {isUserCorrect ? 'Chính xác' : 'Cần lưu ý'}
                    </Text>
                  </View>
                  <Text style={styles.explainContent}>
                    {explainText || 'Multi-stage build chỉ sao chép thành phẩm (artifact) đã biên dịch sang image chạy thực tế, giúp giảm mạnh dung lượng và thu hẹp bề mặt tấn công bảo mật.'}
                  </Text>
                </View>
              );
            })() : null}
          </View>
        )}
      </ScrollView>

      {/* 3. Bottom Navigation Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          onPress={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
          style={[styles.navBtn, currentIndex === 0 && styles.navBtnDisabled]}
        >
          <Ionicons
            name="chevron-back"
            size={18}
            color={currentIndex === 0 ? COLORS.textSubtle : COLORS.text}
          />
          <Text style={[styles.navBtnText, currentIndex === 0 && styles.navBtnTextDisabled]}>
            Câu trước
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowSubmitModal(true)}
          style={styles.submitBtn}
        >
          <Ionicons name="send" size={14} color="#FFFFFF" />
          <Text style={styles.submitBtnText}>Nộp Bài</Text>
        </TouchableOpacity>

        {currentIndex < totalQuestions - 1 ? (
          <TouchableOpacity
            onPress={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
            style={styles.navBtn}
          >
            <Text style={styles.navBtnText}>Câu sau</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 80 }} />
        )}
      </View>

      {/* 4. Question Palette Modal */}
      <Modal visible={showPaletteModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.paletteCard}>
            <View style={styles.paletteHeader}>
              <View>
                <Text style={styles.paletteTitle}>Danh Sách Câu Hỏi</Text>
                <Text style={styles.paletteSubtitle}>
                  Đã làm {answeredCount}/{totalQuestions} câu • Còn {unansweredCount} câu
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowPaletteModal(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Legend */}
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
                <Text style={styles.legendText}>Đã làm</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#FEF3C7', borderColor: '#F59E0B', borderWidth: 1 }]} />
                <Text style={styles.legendText}>Xem lại</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: COLORS.surfaceSecondary }]} />
                <Text style={styles.legendText}>Chưa làm</Text>
              </View>
            </View>

            {/* Grid */}
            <ScrollView contentContainerStyle={styles.gridScroll}>
              <View style={styles.gridContainer}>
                {attempt.questions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAnswered = selectedAnswers[q.id] != null;
                  const isFlagged = markedForReview[q.id];

                  let btnBg = COLORS.surfaceSecondary;
                  let btnBorder = COLORS.border;
                  let textColor = COLORS.text;

                  if (isAnswered) {
                    btnBg = COLORS.primary;
                    btnBorder = COLORS.primary;
                    textColor = '#FFFFFF';
                  } else if (isFlagged) {
                    btnBg = '#FEF3C7';
                    btnBorder = '#F59E0B';
                    textColor = '#B45309';
                  }

                  if (isCurrent) {
                    btnBorder = COLORS.text;
                  }

                  return (
                    <TouchableOpacity
                      key={q.id}
                      activeOpacity={0.8}
                      onPress={() => {
                        setCurrentIndex(idx);
                        setShowPaletteModal(false);
                      }}
                      style={[
                        styles.gridBtn,
                        { backgroundColor: btnBg, borderColor: btnBorder },
                        isCurrent && { borderWidth: 2 },
                      ]}
                    >
                      <Text style={[styles.gridBtnText, { color: textColor }]}>
                        {idx + 1}
                      </Text>
                      {isFlagged && (
                        <View style={styles.flagIconCorner}>
                          <Ionicons name="flag" size={10} color="#D97706" />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <Button
              title="Đóng Bảng Câu Hỏi"
              variant="secondary"
              onPress={() => setShowPaletteModal(false)}
            />
          </View>
        </View>
      </Modal>

      {/* 5. Submit Confirmation Modal */}
      <Modal visible={showSubmitModal} transparent animationType="fade">
        <View style={styles.modalOverlayCenter}>
          <View style={styles.confirmCard}>
            <View style={styles.confirmIconBox}>
              <Ionicons name="document-text-outline" size={32} color={COLORS.primary} />
            </View>
            <Text style={styles.confirmTitle}>Xác Nhận Nộp Bài</Text>
            <Text style={styles.confirmDesc}>
              Bạn đã hoàn thành <Text style={{ fontWeight: '800', color: COLORS.primary }}>{answeredCount}/{totalQuestions}</Text> câu hỏi.
              {unansweredCount > 0
                ? ` Còn lại ${unansweredCount} câu chưa chọn đáp án.`
                : ' Bạn đã hoàn tất tất cả câu hỏi!'}
            </Text>

            <View style={styles.confirmBtnRow}>
              <Button
                title="Làm Tiếp"
                variant="secondary"
                size="md"
                onPress={() => setShowSubmitModal(false)}
                style={{ flex: 1, marginRight: SPACING.sm }}
              />
              <Button
                title="Nộp Bài Ngay"
                variant="primary"
                size="md"
                loading={isSubmitting}
                onPress={executeSubmit}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* 6. Exit Confirmation Modal */}
      <Modal visible={showExitModal} transparent animationType="fade">
        <View style={styles.modalOverlayCenter}>
          <View style={styles.confirmCard}>
            <View style={[styles.confirmIconBox, { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }]}>
              <Ionicons name="alert-circle-outline" size={32} color={COLORS.danger} />
            </View>
            <Text style={styles.confirmTitle}>Rời Khỏi Bài Thi?</Text>
            <Text style={styles.confirmDesc}>
              {mode === 'EXAM'
                ? 'Tiến trình bài thi đã làm của bạn sẽ được lưu lại trên hệ thống. Bạn có chắc muốn thoát?'
                : 'Bạn có chắc chắn muốn rời khỏi bài luyện tập?'}
            </Text>

            <View style={styles.confirmBtnRow}>
              <Button
                title="Ở Lại Thi Tiếp"
                variant="secondary"
                size="md"
                onPress={() => setShowExitModal(false)}
                style={{ flex: 1, marginRight: SPACING.sm }}
              />
              <Button
                title="Thoát Ra"
                variant="danger"
                size="md"
                onPress={() => {
                  setShowExitModal(false);
                  navigation.goBack();
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  loadingText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
  },
  errorText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: COLORS.danger,
    textAlign: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backButton: {
    padding: 4,
    marginRight: 4,
  },
  topBarTitle: {
    fontSize: FONT_SIZES.sm + 1,
    fontWeight: '800',
    color: COLORS.text,
  },
  topBarMode: {
    fontSize: FONT_SIZES.xs - 1,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryMuted,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    marginRight: 8,
  },
  timerBoxDanger: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
  timerText: {
    fontSize: FONT_SIZES.xs + 1,
    fontWeight: '800',
    color: COLORS.primary,
  },
  timerTextDanger: {
    color: COLORS.danger,
  },
  paletteTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  paletteTriggerText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primary,
  },
  progressTrack: {
    height: 3,
    backgroundColor: COLORS.borderLight,
    width: '100%',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 130,
  },
  questionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md + 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
    ...COLORS.shadow,
  },
  qHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qNumberBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primaryMuted,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  qNumberText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primary,
  },
  reviewFlagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSecondary,
  },
  reviewFlagBtnActive: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  reviewFlagText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  reviewFlagTextActive: {
    color: '#B45309',
    fontWeight: '700',
  },
  questionContent: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 24,
  },
  codeSnippetBox: {
    backgroundColor: '#0F172A',
    borderRadius: RADIUS.lg,
    padding: SPACING.sm + 4,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  codeSnippetHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    paddingBottom: 4,
    marginBottom: 8,
  },
  codeSnippetTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 1,
  },
  codeSnippetText: {
    color: '#E2E8F0',
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
    fontSize: FONT_SIZES.xs + 1,
    lineHeight: 19,
  },
  optionsList: {
    gap: SPACING.sm + 2,
    marginTop: 4,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm + 4,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
  },
  optionLetterBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm + 2,
  },
  optionLetterText: {
    fontSize: FONT_SIZES.xs + 1,
    fontWeight: '800',
  },
  optionContentText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    lineHeight: 20,
    fontWeight: '500',
  },
  optionContentTextSelected: {
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  correctBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#D1FAE5',
  },
  correctBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065F46',
    letterSpacing: 0.5,
  },
  wrongBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FFE4E6',
  },
  wrongBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#991B1B',
    letterSpacing: 0.5,
  },
  practiceExplainBox: {
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    gap: 6,
    marginTop: 8,
  },
  explainBoxCorrect: {
    backgroundColor: '#F0FDF4',
    borderColor: '#A7F3D0',
  },
  explainBoxWrong: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
  },
  explainHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  explainTitle: {
    fontSize: FONT_SIZES.xs + 1,
    fontWeight: '800',
    flex: 1,
  },
  explainBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  explainContent: {
    fontSize: FONT_SIZES.xs + 1,
    color: '#334155',
    lineHeight: 19,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    ...COLORS.shadow,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
  },
  navBtnDisabled: {
    opacity: 0.4,
  },
  navBtnText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  navBtnTextDisabled: {
    color: COLORS.textSubtle,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    ...COLORS.shadow,
  },
  submitBtnText: {
    fontSize: FONT_SIZES.xs + 1,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
  },
  paletteCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    maxHeight: '80%',
    gap: SPACING.md,
  },
  paletteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  paletteTitle: {
    fontSize: FONT_SIZES.md + 1,
    fontWeight: '800',
    color: COLORS.text,
  },
  paletteSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.lg,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    paddingBottom: SPACING.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: FONT_SIZES.xs - 1,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  gridScroll: {
    paddingVertical: SPACING.xs,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'flex-start',
  },
  gridBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  gridBtnText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
  },
  flagIconCorner: {
    position: 'absolute',
    top: 2,
    right: 2,
  },
  confirmCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.sm,
    ...COLORS.shadow,
  },
  confirmIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  confirmTitle: {
    fontSize: FONT_SIZES.md + 2,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  confirmDesc: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: SPACING.xs,
  },
  confirmBtnRow: {
    flexDirection: 'row',
    width: '100%',
    marginTop: SPACING.sm,
  },
});
