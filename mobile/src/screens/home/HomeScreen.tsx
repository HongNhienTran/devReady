import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { FlashcardDeckCard } from '../../components/flashcard';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { flashcardApi } from '../../api/flashcardApi';
import { progressApi } from '../../api/progressApi';
import { FlashcardChallenge, LearningProgress, FlashcardSet } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

export const HomeScreen: React.FC = () => {
  const { user } = useAuthStore();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [challenge, setChallenge] = useState<FlashcardChallenge | null>(null);
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [recentSets, setRecentSets] = useState<FlashcardSet[]>([]);

  const loadData = useCallback(async () => {
    try {
      if (!user) return;
      try {
        const challengeData = await flashcardApi.getTodayChallenge();
        setChallenge(challengeData);
      } catch (e) {
        console.log('Error loading challenge:', e);
      }

      try {
        const progressData = await progressApi.getLearningProgress(user.id);
        setProgress(progressData);
      } catch (e) {
        console.log('Error loading progress:', e);
      }

      try {
        const setsData = await flashcardApi.getFlashcardSets({ page: 0, size: 8 });
        setRecentSets(setsData.content || []);
      } catch (e) {
        console.log('Error loading recent sets:', e);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  const continueSet = useMemo(() => {
    return (
      recentSets.find(
        (s) =>
          s.status === 'IN_PROGRESS' ||
          (s.totalCards > 0 && s.masteredCards > 0 && s.masteredCards < s.totalCards)
      ) ||
      recentSets[0] ||
      null
    );
  }, [recentSets]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const completedToday = (progress?.todayStudiedCards || 0) >= (progress?.dailyGoalCards || 20);

  return (
    <ScreenContainer
      scrollable
      contentContainerStyle={{ paddingBottom: SPACING.xxl }}
    >
      {/* 1. Candidate Header Greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greetingName}>{user?.fullName || 'Ứng viên'}</Text>
        </View>
        <View style={styles.streakBadge}>
          <Ionicons name="flame" size={20} color="#D97706" />
          <Text style={styles.streakNumber}>{progress?.streakCount || 0}</Text>
          <Text style={styles.streakLabel}></Text>
        </View>
      </View>

      {/* 2. Daily Goal & Streak Progress Card */}
      <Card elevated style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <View style={styles.iconCircle}>
            <Ionicons name="trophy" size={18} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.progressTitle}>Mục tiêu hôm nay</Text>
            <Text style={styles.progressSubtitle}>
              Đã học {progress?.todayStudiedCards || 0} / {progress?.dailyGoalCards || 20} thẻ
            </Text>
          </View>
          <Badge
            label={completedToday ? 'Đạt mục tiêu' : 'Đang học'}
            variant={completedToday ? 'emerald' : 'blue'}
          />
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${Math.min(
                  100,
                  (((progress?.todayStudiedCards || 0) / (progress?.dailyGoalCards || 20)) * 100) || 0
                )}%`,
              },
            ]}
          />
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{progress?.totalCardsStudied || 0}</Text>
            <Text style={styles.statLabel}>Tổng thẻ đã học</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#D97706' }]}>{progress?.longestStreak || 0} ngày</Text>
            <Text style={styles.statLabel}>Kỷ lục chuỗi</Text>
          </View>
          <View style={styles.statDivider} />
          <TouchableOpacity
            style={styles.statItem}
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('QuizzesTab')}
          >
            <Text style={styles.statValue}>{progress?.totalQuizzesTaken || 0}</Text>
            <Text style={styles.statLabel}>Bài test</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* 3. Daily Challenge Banner */}

      <View style={styles.challengeCard}>
        <View style={styles.challengeIconRow}>
          <View style={styles.challengeIcon}>
            <Ionicons name="flash" size={22} color="#D97706" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.challengeTitle}>
              {challenge?.title || 'Thử thách phản xạ kiến thức'}
            </Text>
            <Text style={styles.challengeDesc}>
              {challenge?.description || '10 câu hỏi ngẫu nhiên kiểm tra nhanh kiến thức phỏng vấn'}
            </Text>
          </View>
        </View>

        <View style={styles.challengeMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="layers-outline" size={15} color={COLORS.successDark} />
            <Text style={[styles.metaText, { color: COLORS.successDark, fontWeight: '600' }]}>
              {challenge?.reviewedCards || 0}/{challenge?.totalCards || 10} đã làm
            </Text>
          </View>
        </View>

        <Button
          title={
            challenge?.status === 'COMPLETED'
              ? 'Đã Hoàn Thành'
              : challenge?.status === 'IN_PROGRESS'
                ? 'Tiếp Tục'
                : 'Bắt Đầu'
          }
          variant={challenge?.status === 'COMPLETED' ? 'secondary' : 'primary'}
          disabled={challenge?.status === 'COMPLETED'}
          onPress={() => {
            if (challenge) {
              navigation.navigate('DailyChallengeStudy', { challengeId: challenge.id });
            }
          }}
          style={{ marginTop: SPACING.sm }}
        />
      </View>

      {/* 4. Continue Learning (Tiếp tục học) */}
      <View style={[styles.sectionHeader, { marginTop: SPACING.xl }]}>
        <Text style={styles.sectionTitle}>Tiếp tục học</Text>
        <TouchableOpacity
          onPress={() => (navigation as any).navigate('FlashcardsTab')}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.viewAllText}>Tất cả →</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: SPACING.md }} />
      ) : continueSet ? (
        <FlashcardDeckCard
          set={continueSet}
          variant="continue"
          onPress={() =>
            navigation.navigate('StudySession', { setId: continueSet.id, title: continueSet.title })
          }
        />
      ) : (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>Chưa có bộ flashcard nào được tải.</Text>
        </Card>
      )}

      {/* 5. Luyện đề trắc nghiệm */}
      <View style={[styles.sectionHeader, { marginTop: SPACING.xl }]}>
        <Text style={styles.sectionTitle}>Luyện đề trắc nghiệm</Text>
        <TouchableOpacity
          onPress={() => (navigation as any).navigate('QuizzesTab')}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.viewAllText}>Khám phá →</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => (navigation as any).navigate('QuizzesTab')}
      >
        <Card elevated style={styles.quizBannerCard}>
          <View style={styles.quizBannerRow}>
            <View style={styles.quizBannerIcon}>
              <Ionicons name="help-circle" size={24} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.quizBannerHeader}>
                <Text style={styles.quizBannerTitle}>Trắc Nghiệm Kiến Thức</Text>
                <Badge label="Thi Thử & Luyện Tập" variant="blue" />
              </View>
              <Text style={styles.quizBannerDesc}>
                Kiểm tra kiến thức Frontend, React, TypeScript với chấm điểm tự động và giải thích chi tiết.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textSubtle} />
          </View>
        </Card>
      </TouchableOpacity>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  greetingSub: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  greetingName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.text,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 4,
  },
  streakNumber: {
    fontSize: FONT_SIZES.md + 1,
    fontWeight: '800',
    color: '#D97706',
  },
  streakLabel: {
    fontSize: FONT_SIZES.xs,
    color: '#B45309',
    fontWeight: '600',
  },
  progressCard: {
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  progressSubtitle: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
  },
  statValue: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONT_SIZES.xs - 1,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  viewAllText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  challengeCard: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...COLORS.shadow,
  },
  challengeIconRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  challengeIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  challengeDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  challengeMeta: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
  },

  emptyCard: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  quizBannerCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quizBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  quizBannerIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 2,
  },
  quizBannerTitle: {
    fontSize: FONT_SIZES.sm + 1,
    fontWeight: '800',
    color: COLORS.text,
  },
  quizBannerDesc: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
});
