import React, { useState, useEffect, useCallback } from 'react';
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
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { flashcardApi } from '../../api/flashcardApi';
import { progressApi } from '../../api/progressApi';
import { FlashcardChallenge, LearningProgress, FlashcardSet } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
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
      // Fetch today challenge
      try {
        const challengeData = await flashcardApi.getTodayChallenge();
        setChallenge(challengeData);
      } catch (e) {
        console.log('Error loading challenge:', e);
      }

      // Fetch learning progress & streak
      try {
        const progressData = await progressApi.getLearningProgress(user.id);
        setProgress(progressData);
      } catch (e) {
        console.log('Error loading progress:', e);
      }

      // Fetch featured/recent flashcard sets
      try {
        const setsData = await flashcardApi.getFlashcardSets({ page: 0, size: 3 });
        setRecentSets(setsData.content || []);
      } catch (e) {
        console.log('Error loading recent sets:', e);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  return (
    <ScreenContainer
      scrollable
      contentContainerStyle={{ paddingBottom: SPACING.xxl }}
    >
      {/* 1. Candidate Header Greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greetingSub}>Chào bạn quay trở lại 👋</Text>
          <Text style={styles.greetingName}>{user?.fullName || 'Ứng viên'}</Text>
        </View>
        <View style={styles.streakBadge}>
          <Ionicons name="flame" size={22} color="#F97316" />
          <Text style={styles.streakNumber}>{progress?.streakCount || 0}</Text>
          <Text style={styles.streakLabel}>ngày</Text>
        </View>
      </View>

      {/* 2. Daily Goal & Streak Progress Card */}
      <Card elevated style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <View style={styles.iconCircle}>
            <Ionicons name="trophy-outline" size={20} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.progressTitle}>Mục tiêu học hôm nay</Text>
            <Text style={styles.progressSubtitle}>
              Đã học {progress?.todayStudiedCards || 0} / {progress?.dailyGoalCards || 20} thẻ
            </Text>
          </View>
          <Badge
            label={
              (progress?.todayStudiedCards || 0) >= (progress?.dailyGoalCards || 20)
                ? 'Đạt mục tiêu 🎉'
                : 'Đang tiến hành'
            }
            variant={
              (progress?.todayStudiedCards || 0) >= (progress?.dailyGoalCards || 20)
                ? 'emerald'
                : 'cyan'
            }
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
            <Text style={styles.statValue}>{progress?.longestStreak || 0} ngày</Text>
            <Text style={styles.statLabel}>Kỷ lục chuỗi</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{progress?.totalQuizzesTaken || 0}</Text>
            <Text style={styles.statLabel}>Bài test hoàn thành</Text>
          </View>
        </View>
      </Card>

      {/* 3. Daily Challenge Banner */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Thử Thách Hàng Ngày</Text>
        <Badge label="Daily Challenge" variant="indigo" />
      </View>

      <Card style={styles.challengeCard}>
        <View style={styles.challengeIconRow}>
          <View style={styles.challengeIcon}>
            <Ionicons name="flash" size={24} color="#F59E0B" />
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
            <Ionicons name="layers-outline" size={16} color={COLORS.textMuted} />
            <Text style={styles.metaText}>{challenge?.totalCards || 10} Flashcard</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.success} />
            <Text style={styles.metaText}>
              {challenge?.reviewedCards || 0}/{challenge?.totalCards || 10} đã trả lời
            </Text>
          </View>
        </View>

        <Button
          title={
            challenge?.status === 'COMPLETED'
              ? 'Đã Hoàn Thành Hôm Nay'
              : challenge?.status === 'IN_PROGRESS'
              ? 'Tiếp Tục Thử Thách'
              : 'Bắt Đầu Thử Thách Ngay'
          }
          variant={challenge?.status === 'COMPLETED' ? 'outline' : 'secondary'}
          disabled={challenge?.status === 'COMPLETED'}
          onPress={() => {
            if (challenge) {
              navigation.navigate('DailyChallengeStudy', { challengeId: challenge.id });
            }
          }}
          style={{ marginTop: SPACING.sm }}
        />
      </Card>

      {/* 4. Featured Flashcard Sets */}
      <View style={[styles.sectionHeader, { marginTop: SPACING.lg }]}>
        <Text style={styles.sectionTitle}>Bộ Thẻ Nổi Bật</Text>
        <TouchableOpacity
          onPress={() => (navigation as any).navigate('FlashcardsTab')}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.viewAllText}>Xem tất cả →</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: SPACING.md }} />
      ) : recentSets.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyText}>Chưa có bộ flashcard nào được tải.</Text>
        </Card>
      ) : (
        recentSets.map((set) => (
          <TouchableOpacity
            key={set.id}
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate('StudySession', { setId: set.id, title: set.title })
            }
          >
            <Card style={styles.setCard}>
              <View style={styles.setCardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.setTitle} numberOfLines={1}>
                    {set.title}
                  </Text>
                  <Text style={styles.setTopic}>{set.topic || 'Kiến thức cốt lõi'}</Text>
                </View>
                <Badge
                  label={set.status === 'COMPLETED' ? 'Đã xong' : `${set.totalCards} thẻ`}
                  variant={set.status === 'COMPLETED' ? 'emerald' : 'slate'}
                />
              </View>

              <View style={styles.setFooter}>
                <View style={styles.progressInfo}>
                  <Text style={styles.progressText}>
                    Thuộc {set.masteredCards} / {set.totalCards} thẻ
                  </Text>
                </View>
                <View style={styles.studyBtnRow}>
                  <Text style={styles.studyNowText}>Học ngay</Text>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        ))
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  greetingSub: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
  },
  greetingName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(249, 115, 22, 0.3)',
    gap: 4,
  },
  streakNumber: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: '#F97316',
  },
  streakLabel: {
    fontSize: FONT_SIZES.xs,
    color: '#F97316',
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
    backgroundColor: COLORS.primaryMuted,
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
    color: COLORS.textMuted,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: COLORS.surfaceLight,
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
    borderTopColor: COLORS.border,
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
    color: COLORS.textMuted,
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
    padding: SPACING.md,
    borderColor: 'rgba(99, 102, 241, 0.3)',
    backgroundColor: '#171E38',
  },
  challengeIconRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  challengeIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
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
    color: COLORS.textMuted,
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
    color: COLORS.textMuted,
  },
  setCard: {
    marginBottom: SPACING.sm,
    padding: SPACING.md,
  },
  setCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  setTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  setTopic: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  setFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.xs,
  },
  progressInfo: {
    flex: 1,
  },
  progressText: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSubtle,
  },
  studyBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  studyNowText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  emptyCard: {
    padding: SPACING.lg,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
  },
});
