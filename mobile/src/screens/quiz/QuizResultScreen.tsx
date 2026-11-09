import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { quizApi } from '../../api/quizApi';
import { QuizResultResponse, QuestionReviewItem } from '../../types';
import { parseCodeSnippetDisplay } from '../../utils/codeSnippet';

type QuizResultRouteProp = RouteProp<RootStackParamList, 'QuizResult'>;

export const QuizResultScreen: React.FC = () => {
  const route = useRoute<QuizResultRouteProp>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { attemptId, result: initialResult } = route.params;

  const [result, setResult] = useState<QuizResultResponse | null>(initialResult || null);
  const [isLoading, setIsLoading] = useState<boolean>(!initialResult);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Bộ lọc xem lại: 'ALL' | 'CORRECT' | 'WRONG' | 'FLAGGED'
  const [filterType, setFilterType] = useState<'ALL' | 'CORRECT' | 'WRONG' | 'FLAGGED'>('ALL');

  useEffect(() => {
    if (result || !attemptId) return;

    setIsLoading(true);
    setErrorMessage(null);
    quizApi
      .getAttemptResult(attemptId)
      .then((res) => {
        setResult(res);
      })
      .catch((err) => {
        console.error('>>> Error fetching quiz attempt result:', err);
        setErrorMessage('Không thể tải kết quả bài trắc nghiệm. Vui lòng thử lại!');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [attemptId, result]);

  const score = result?.score || 0;
  const totalQuestions = result?.totalQuestions || 0;
  const totalCorrect = result?.totalCorrect || 0;
  const totalWrong = totalQuestions - totalCorrect;
  const timeSpent = result?.timeSpentSeconds || 0;

  // Format MM:SS
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    if (m === 0) return `${s} giây`;
    return `${m} phút ${s > 0 ? `${s} giây` : ''}`;
  };

  // Đánh giá từ Devie
  const assessment = useMemo(() => {
    if (score >= 85) {
      return {
        badge: 'Xuất sắc',
        badgeVariant: 'emerald' as const,
        badgeBg: '#ECFDF5',
        badgeText: '#047857',
        badgeBorder: '#A7F3D0',
        scoreColor: '#059669',
        title: 'Nền tảng kiến thức rất vững chắc! 🎉',
        desc: 'Bạn đã xuất sắc làm chủ hầu hết các câu hỏi chuyên môn trong đề thi này. Hãy duy trì phong độ và thử sức các chủ đề chuyên sâu tiếp theo nhé!',
      };
    }
    if (score >= 70) {
      return {
        badge: 'Đạt yêu cầu',
        badgeVariant: 'blue' as const,
        badgeBg: '#EFF6FF',
        badgeText: '#1D4ED8',
        badgeBorder: '#BFDBFE',
        scoreColor: COLORS.primary,
        title: 'Khá tốt! Bạn đã nắm chắc kiến thức trọng tâm.',
        desc: 'Một số câu hỏi nâng cao hoặc trường hợp biên cần được rà soát lại. Hãy xem kỹ phần giải thích chi tiết bên dưới để bổ sung lỗ hổng nhé!',
      };
    }
    return {
      badge: 'Cần củng cố',
      badgeVariant: 'amber' as const,
      badgeBg: '#FEF3C7',
      badgeText: '#B45309',
      badgeBorder: '#FDE68A',
      scoreColor: '#D97706',
      title: 'Hãy dành thêm thời gian ôn luyện lý thuyết.',
      desc: 'Chủ đề này có nhiều khái niệm cốt lõi cần nhớ. Bạn có thể chuyển sang chế độ "Luyện tập từng câu" để đọc kỹ giải thích sau mỗi đáp án nhé!',
    };
  }, [score]);

  // Lọc câu hỏi
  const filteredQuestions = useMemo(() => {
    if (!result?.questionReviews) return [];
    if (filterType === 'CORRECT') {
      return result.questionReviews.filter((q) => q.isCorrect);
    }
    if (filterType === 'WRONG') {
      return result.questionReviews.filter((q) => !q.isCorrect);
    }
    if (filterType === 'FLAGGED') {
      return result.questionReviews.filter((q) => q.isMarkedForReview);
    }
    return result.questionReviews;
  }, [result, filterType]);

  const flaggedCount = useMemo(() => {
    return result?.questionReviews?.filter((q) => q.isMarkedForReview).length || 0;
  }, [result]);

  const handleOpenLink = (url: string) => {
    if (!url) return;
    Linking.openURL(url).catch((err) => console.log('Cannot open URL:', err));
  };

  const handleRetakeExam = () => {
    if (!result) return;
    navigation.replace('QuizTake', {
      quizId: result.quizId,
      title: result.quizTitle,
      mode: 'EXAM',
    });
  };

  const handlePracticeMode = () => {
    if (!result) return;
    navigation.replace('QuizTake', {
      quizId: result.quizId,
      title: result.quizTitle,
      mode: 'PRACTICE',
    });
  };

  const handleBackToQuizzes = () => {
    navigation.navigate('Main', { screen: 'QuizzesTab' } as any);
  };

  if (isLoading) {
    return (
      <ScreenContainer safeAreaEdges={['top']}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Đang nạp kết quả chấm điểm...</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (errorMessage || !result) {
    return (
      <ScreenContainer safeAreaEdges={['top']}>
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={56} color={COLORS.danger} />
          <Text style={styles.errorTitle}>Không tìm thấy kết quả</Text>
          <Text style={styles.errorDesc}>{errorMessage || 'Lượt thi này không tồn tại hoặc đã bị xóa.'}</Text>
          <Button
            title="Về danh sách trắc nghiệm"
            variant="primary"
            onPress={handleBackToQuizzes}
            style={{ marginTop: SPACING.lg }}
          />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable safeAreaEdges={['top', 'left', 'right']}>
      {/* 1. Header Navigation */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={handleBackToQuizzes}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
          <Text style={styles.backButtonText}>Danh sách đề thi</Text>
        </TouchableOpacity>

        <View style={styles.modeBadgeContainer}>
          <Badge
            label={result.mode === 'PRACTICE' ? 'Luyện tập' : 'Thi thử'}
            variant={result.mode === 'PRACTICE' ? 'emerald' : 'indigo'}
          />
        </View>
      </View>

      {/* 2. Hero Card: Điểm số & Nhận định từ Devie */}
      <Card elevated style={styles.heroCard}>
        {/* Title quiz */}
        <Text style={styles.quizTopicSubtitle}>
          {result.topic ? `CHỦ ĐỀ: ${result.topic.toUpperCase()}` : 'BÀI THI TRẮC NGHIỆM'}
        </Text>
        <Text style={styles.quizTitleText}>{result.quizTitle}</Text>

        {/* Score Display Circle */}
        <View style={styles.scoreContainer}>
          <View style={[styles.scoreCircle, { borderColor: assessment.scoreColor }]}>
            <Text style={[styles.scoreValue, { color: assessment.scoreColor }]}>
              {Math.round(score)}
            </Text>
            <Text style={styles.scoreMax}>/100</Text>
          </View>

          <View
            style={[
              styles.assessmentBadge,
              {
                backgroundColor: assessment.badgeBg,
                borderColor: assessment.badgeBorder,
              },
            ]}
          >
            <Ionicons
              name={score >= 85 ? 'trophy' : score >= 70 ? 'ribbon' : 'bulb'}
              size={14}
              color={assessment.badgeText}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.assessmentBadgeText, { color: assessment.badgeText }]}>
              {assessment.badge}
            </Text>
          </View>
        </View>

        {/* Devie Assessment Box */}
        <View style={styles.devieBox}>
          <View style={styles.devieHeader}>
            <View style={styles.devieAvatar}>
              <Ionicons name="sparkles" size={14} color="#FFFFFF" />
            </View>
            <Text style={styles.devieTitle}>Nhận xét từ Devie AI</Text>
          </View>
          <Text style={styles.assessmentHeading}>{assessment.title}</Text>
          <Text style={styles.assessmentDesc}>{assessment.desc}</Text>
        </View>

        {/* 3 Metric Cards */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
            <View style={styles.statIconRow}>
              <Ionicons name="checkmark-circle" size={16} color="#059669" />
              <Text style={[styles.statLabel, { color: '#047857' }]}>Đúng</Text>
            </View>
            <Text style={[styles.statValue, { color: '#047857' }]}>
              {totalCorrect}
              <Text style={styles.statUnit}> / {totalQuestions}</Text>
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}>
            <View style={styles.statIconRow}>
              <Ionicons name="close-circle" size={16} color="#DC2626" />
              <Text style={[styles.statLabel, { color: '#B91C1C' }]}>Sai / Bỏ</Text>
            </View>
            <Text style={[styles.statValue, { color: '#B91C1C' }]}>
              {totalWrong}
              <Text style={styles.statUnit}> câu</Text>
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' }]}>
            <View style={styles.statIconRow}>
              <Ionicons name="time" size={16} color="#475569" />
              <Text style={[styles.statLabel, { color: '#475569' }]}>Thời gian</Text>
            </View>
            <Text style={[styles.statValue, { color: '#1E293B' }]} numberOfLines={1}>
              {formatTime(timeSpent)}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsRow}>
          <Button
            title="Thi lại đề này"
            variant="primary"
            size="md"
            icon={<Ionicons name="refresh" size={18} color="#FFFFFF" />}
            onPress={handleRetakeExam}
            style={{ flex: 1 }}
          />
          <Button
            title="Luyện tập"
            variant="secondary"
            size="md"
            icon={<Ionicons name="book-outline" size={18} color={COLORS.primary} />}
            onPress={handlePracticeMode}
            style={{ flex: 1 }}
          />
        </View>
      </Card>

      {/* 3. Section Title & Filter Tabs */}
      <View style={styles.reviewSectionHeader}>
        <View style={styles.reviewTitleRow}>
          <Ionicons name="list-circle" size={24} color={COLORS.primary} />
          <Text style={styles.reviewSectionTitle}>Xem lại chi tiết câu hỏi</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterPillsContainer}
        >
          <TouchableOpacity
            style={[
              styles.filterPill,
              filterType === 'ALL' && styles.filterPillActive,
            ]}
            onPress={() => setFilterType('ALL')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterPillText,
                filterType === 'ALL' && styles.filterPillTextActive,
              ]}
            >
              Tất cả ({totalQuestions})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterPill,
              filterType === 'CORRECT' && styles.filterPillCorrectActive,
            ]}
            onPress={() => setFilterType('CORRECT')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterPillText,
                { color: filterType === 'CORRECT' ? '#FFFFFF' : '#059669' },
              ]}
            >
              Đúng ({totalCorrect})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterPill,
              filterType === 'WRONG' && styles.filterPillWrongActive,
            ]}
            onPress={() => setFilterType('WRONG')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterPillText,
                { color: filterType === 'WRONG' ? '#FFFFFF' : '#DC2626' },
              ]}
            >
              Sai ({totalWrong})
            </Text>
          </TouchableOpacity>

          {flaggedCount > 0 && (
            <TouchableOpacity
              style={[
                styles.filterPill,
                filterType === 'FLAGGED' && styles.filterPillFlaggedActive,
              ]}
              onPress={() => setFilterType('FLAGGED')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterPillText,
                  { color: filterType === 'FLAGGED' ? '#FFFFFF' : '#D97706' },
                ]}
              >
                Gắn cờ ({flaggedCount})
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>

      {/* 4. Question Review Cards */}
      <View style={styles.questionsContainer}>
        {filteredQuestions.length === 0 ? (
          <View style={styles.emptyFilterBox}>
            <Ionicons name="filter-outline" size={36} color={COLORS.textSubtle} />
            <Text style={styles.emptyFilterText}>Không có câu hỏi nào thuộc bộ lọc này.</Text>
          </View>
        ) : (
          filteredQuestions.map((q, idx) => {
            let referencesList: { url: string; label: string }[] = [];
            if (q.referencesUrl) {
              try {
                referencesList = JSON.parse(q.referencesUrl);
              } catch {
                referencesList = [];
              }
            }

            return (
              <Card
                key={q.questionId}
                style={[
                  styles.questionCard,
                  q.isCorrect ? styles.questionCardCorrect : styles.questionCardWrong,
                ]}
              >
                {/* Header câu hỏi */}
                <View style={styles.questionCardHeader}>
                  <View style={styles.questionIndexRow}>
                    <View
                      style={[
                        styles.questionIndexBadge,
                        {
                          backgroundColor: q.isCorrect ? '#ECFDF5' : '#FEF2F2',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.questionIndexText,
                          { color: q.isCorrect ? '#047857' : '#B91C1C' },
                        ]}
                      >
                        {q.orderIndex || idx + 1}
                      </Text>
                    </View>
                    <Text style={styles.questionIndexLabel}>
                      Câu {q.orderIndex || idx + 1}
                    </Text>
                  </View>

                  <View style={styles.questionStatusRow}>
                    {q.isMarkedForReview && (
                      <View style={styles.flaggedChip}>
                        <Ionicons name="flag" size={11} color="#D97706" />
                        <Text style={styles.flaggedChipText}>Đã gắn cờ</Text>
                      </View>
                    )}

                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: q.isCorrect ? '#ECFDF5' : '#FEF2F2',
                          borderColor: q.isCorrect ? '#A7F3D0' : '#FECACA',
                        },
                      ]}
                    >
                      <Ionicons
                        name={q.isCorrect ? 'checkmark-circle' : 'close-circle'}
                        size={14}
                        color={q.isCorrect ? '#059669' : '#DC2626'}
                      />
                      <Text
                        style={[
                          styles.statusBadgeText,
                          { color: q.isCorrect ? '#047857' : '#B91C1C' },
                        ]}
                      >
                        {q.isCorrect ? 'Chính xác' : 'Chưa đúng'}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Nội dung câu hỏi */}
                <Text style={styles.questionContent}>{q.content}</Text>

                {/* Code Snippet (nếu có) */}
                {(() => {
                  const snippet = parseCodeSnippetDisplay(q.codeSnippet);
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

                {/* Danh sách đáp án */}
                <View style={styles.optionsList}>
                  {q.options.map((opt, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx);
                    const isCandidateChoice = q.selectedOptionId === opt.id;
                    const isRightOption = opt.isCorrect;

                    let optContainerStyle = styles.optDefault;
                    let badgeStyle = styles.optLetterBadgeDefault;
                    let badgeTextStyle = styles.optLetterTextDefault;

                    if (isRightOption) {
                      optContainerStyle = styles.optRight;
                      badgeStyle = styles.optLetterBadgeRight;
                      badgeTextStyle = styles.optLetterTextRight;
                    } else if (isCandidateChoice && !q.isCorrect) {
                      optContainerStyle = styles.optWrong;
                      badgeStyle = styles.optLetterBadgeWrong;
                      badgeTextStyle = styles.optLetterTextWrong;
                    }

                    return (
                      <View key={opt.id} style={[styles.optItem, optContainerStyle]}>
                        <View style={[styles.optLetterBadge, badgeStyle]}>
                          <Text style={[styles.optLetterText, badgeTextStyle]}>
                            {letter}
                          </Text>
                        </View>

                        <View style={styles.optContentBox}>
                          <View style={styles.optContentHeader}>
                            <Text
                              style={[
                                styles.optContentText,
                                isRightOption && styles.optContentTextRight,
                                isCandidateChoice && !q.isCorrect && styles.optContentTextWrong,
                              ]}
                            >
                              {opt.content}
                            </Text>

                            {isCandidateChoice && (
                              <View style={styles.candidateChoiceBadge}>
                                <Text style={styles.candidateChoiceText}>Bạn chọn</Text>
                              </View>
                            )}
                          </View>

                          {opt.explanation ? (
                            <Text style={styles.optExplanation}>{opt.explanation}</Text>
                          ) : null}
                        </View>
                      </View>
                    );
                  })}
                </View>

                {/* Tóm tắt kiến thức & Tài liệu tham khảo */}
                {(q.shortAnswer || referencesList.length > 0) && (
                  <View style={styles.explanationSection}>
                    {q.shortAnswer && (
                      <View style={styles.shortAnswerBox}>
                        <View style={styles.shortAnswerHeader}>
                          <Ionicons name="bulb-outline" size={15} color="#B45309" />
                          <Text style={styles.shortAnswerTitle}>
                            Tóm tắt kiến thức cốt lõi:
                          </Text>
                        </View>
                        <Text style={styles.shortAnswerText}>{q.shortAnswer}</Text>
                      </View>
                    )}

                    {referencesList.length > 0 && (
                      <View style={styles.referencesContainer}>
                        <Text style={styles.referencesLabel}>Tài liệu tham khảo:</Text>
                        <View style={styles.referenceLinksWrap}>
                          {referencesList.map((ref, rIdx) => (
                            <TouchableOpacity
                              key={rIdx}
                              style={styles.referenceLinkChip}
                              onPress={() => handleOpenLink(ref.url)}
                              activeOpacity={0.7}
                            >
                              <Text style={styles.referenceLinkText}>
                                {ref.label || ref.url}
                              </Text>
                              <Ionicons
                                name="open-outline"
                                size={12}
                                color={COLORS.primary}
                                style={{ marginLeft: 3 }}
                              />
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                )}
              </Card>
            );
          })
        )}
      </View>

      {/* 5. Bottom Back Button */}
      <View style={styles.bottomNavContainer}>
        <Button
          title="Về danh sách đề thi trắc nghiệm"
          variant="outline"
          size="lg"
          icon={<Ionicons name="arrow-back" size={18} color={COLORS.primary} />}
          onPress={handleBackToQuizzes}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  errorTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  errorDesc: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  backButtonText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
  },
  modeBadgeContainer: {
    paddingRight: SPACING.xs,
  },
  heroCard: {
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    backgroundColor: '#FFFFFF',
    marginBottom: SPACING.lg,
  },
  quizTopicSubtitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  quizTitleText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  scoreContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.sm,
  },
  scoreCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  scoreValue: {
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: -1,
  },
  scoreMax: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginTop: -4,
  },
  assessmentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  assessmentBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  devieBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: SPACING.md,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  devieHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  devieAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  devieTitle: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  assessmentHeading: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  assessmentDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  statIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  statValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
  },
  statUnit: {
    fontSize: 10,
    fontWeight: 'normal',
    opacity: 0.7,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  reviewSectionHeader: {
    marginBottom: SPACING.md,
  },
  reviewTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  reviewSectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.text,
  },
  filterPillsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterPillCorrectActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  filterPillWrongActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  filterPillFlaggedActive: {
    backgroundColor: '#D97706',
    borderColor: '#D97706',
  },
  filterPillText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  questionsContainer: {
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  emptyFilterBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyFilterText: {
    marginTop: SPACING.sm,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  questionCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.xl,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
  },
  questionCardCorrect: {
    borderColor: '#E2E8F0',
  },
  questionCardWrong: {
    borderColor: '#FECACA',
    backgroundColor: '#FFFBFB',
  },
  questionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: SPACING.sm,
  },
  questionIndexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  questionIndexBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionIndexText: {
    fontSize: 12,
    fontWeight: '900',
  },
  questionIndexLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  questionStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  flaggedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    backgroundColor: '#FEF3C7',
  },
  flaggedChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#B45309',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  questionContent: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  codeSnippetBox: {
    backgroundColor: '#0F172A',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#334155',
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
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    color: '#E2E8F0',
    lineHeight: 16,
  },
  optionsList: {
    gap: 8,
    marginBottom: SPACING.sm,
  },
  optItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 10,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    gap: 10,
  },
  optDefault: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  optRight: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  optWrong: {
    backgroundColor: '#FEF2F2',
    borderColor: '#F87171',
  },
  optLetterBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optLetterBadgeDefault: {
    backgroundColor: '#F1F5F9',
  },
  optLetterBadgeRight: {
    backgroundColor: '#059669',
  },
  optLetterBadgeWrong: {
    backgroundColor: '#DC2626',
  },
  optLetterText: {
    fontSize: 11,
    fontWeight: '800',
  },
  optLetterTextDefault: {
    color: '#475569',
  },
  optLetterTextRight: {
    color: '#FFFFFF',
  },
  optLetterTextWrong: {
    color: '#FFFFFF',
  },
  optContentBox: {
    flex: 1,
  },
  optContentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  optContentText: {
    flex: 1,
    fontSize: FONT_SIZES.xs + 1,
    color: COLORS.text,
    lineHeight: 18,
  },
  optContentTextRight: {
    fontWeight: '700',
    color: '#065F46',
  },
  optContentTextWrong: {
    color: '#991B1B',
    textDecorationLine: 'line-through',
  },
  candidateChoiceBadge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  candidateChoiceText: {
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
    color: '#334155',
  },
  optExplanation: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 16,
  },
  explanationSection: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 8,
  },
  shortAnswerBox: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  shortAnswerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  shortAnswerTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  shortAnswerText: {
    fontSize: 11,
    color: '#78350F',
    lineHeight: 16,
  },
  referencesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    paddingTop: 2,
  },
  referencesLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  referenceLinksWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  referenceLinkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  referenceLinkText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '700',
  },
  bottomNavContainer: {
    paddingVertical: SPACING.md,
    marginBottom: SPACING.xl,
  },
});
