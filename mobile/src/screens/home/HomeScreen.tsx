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
import { progressApi, DailyTaskItem } from '../../api/progressApi';
import { LearningProgress, FlashcardSet, FlashcardChallenge } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

export const HomeScreen: React.FC = () => {
  const { user } = useAuthStore();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [recentSets, setRecentSets] = useState<FlashcardSet[]>([]);
  const [todayChallenge, setTodayChallenge] = useState<FlashcardChallenge | null>(null);
  const [backendTasks, setBackendTasks] = useState<DailyTaskItem[]>([]);

  const loadData = useCallback(async () => {
    try {
      if (!user) return;

      const [progressRes, setsRes, challengeRes, readinessRes] = await Promise.allSettled([
        progressApi.getLearningProgress(user.id),
        flashcardApi.getFlashcardSets({ page: 0, size: 8 }),
        flashcardApi.getTodayChallenge(),
        progressApi.getReadinessOverview(),
      ]);

      if (progressRes.status === 'fulfilled') {
        setProgress(progressRes.value);
      }
      if (setsRes.status === 'fulfilled') {
        setRecentSets(setsRes.value.content || []);
      }
      if (challengeRes.status === 'fulfilled') {
        setTodayChallenge(challengeRes.value);
      }
      if (readinessRes.status === 'fulfilled') {
        setBackendTasks(readinessRes.value?.dailyTasks || []);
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

  const dailyTasks = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      description: string;
      priority: 'HIGH' | 'MEDIUM' | 'LOW';
      actionLabel: string;
      completed?: boolean;
      onPress: () => void;
    }> = [];

    if (todayChallenge) {
      const done = todayChallenge.status === 'COMPLETED';
      items.push({
        id: 'daily-flashcard-challenge',
        title: todayChallenge.title || 'Thử thách Flashcard hôm nay',
        description: done
          ? `Đã hoàn thành ${todayChallenge.reviewedCards}/${todayChallenge.totalCards} thẻ hôm nay.`
          : `Ôn tập ${todayChallenge.reviewedCards}/${todayChallenge.totalCards} thẻ trọng tâm để giữ chuỗi học tập.`,
        priority: done ? 'LOW' : 'HIGH',
        actionLabel: done ? 'Xem lại' : 'Ôn ngay',
        completed: done,
        onPress: () =>
          navigation.navigate('DailyChallengeStudy', {
            challengeId: String(todayChallenge.id),
          }),
      });
    }

    for (const task of backendTasks) {
      if (task.actionPath.startsWith('/flashcards')) {
        items.push({
          id: task.id,
          title: task.title,
          description: task.description,
          priority: (task.priority as 'HIGH' | 'MEDIUM' | 'LOW') || 'HIGH',
          actionLabel: task.actionLabel || 'Ôn Flashcard',
          onPress: () => (navigation as any).navigate('FlashcardsTab'),
        });
      } else if (task.actionPath.startsWith('/quizzes')) {
        items.push({
          id: task.id,
          title: task.title,
          description: task.description,
          priority: (task.priority as 'HIGH' | 'MEDIUM' | 'LOW') || 'LOW',
          actionLabel: task.actionLabel || 'Làm Quiz',
          onPress: () => (navigation as any).navigate('QuizzesTab'),
        });
      }
    }

    if (items.length === 0) {
      items.push(
        {
          id: 'fallback-flashcard',
          title: 'Ôn tập bộ Flashcard mục tiêu',
          description: 'Duy trì thói quen ghi nhớ thuật ngữ kỹ thuật mỗi ngày.',
          priority: 'HIGH',
          actionLabel: 'Học ngay',
          onPress: () => (navigation as any).navigate('FlashcardsTab'),
        },
        {
          id: 'fallback-quiz',
          title: 'Làm bài trắc nghiệm kiến thức',
          description: 'Kiểm tra nhanh kiến thức và xem giải thích chi tiết từng câu.',
          priority: 'MEDIUM',
          actionLabel: 'Làm Quiz',
          onPress: () => (navigation as any).navigate('QuizzesTab'),
        }
      );
    }

    return items;
  }, [todayChallenge, backendTasks, navigation]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };



  return (
    <ScreenContainer
      scrollable
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[COLORS.primary]}
          tintColor={COLORS.primary}
        />
      }
      contentContainerStyle={{ paddingBottom: SPACING.xxl }}
    >
      {/* 1. Candidate Header Greeting */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greetingName}>{user?.fullName || 'Ứng viên'}</Text>
        </View>
      </View>

      {/* 2. Thống kê hoạt động học tập (Chỉ tính số Flashcard và Quiz đã luyện tập) */}
      <Card elevated style={styles.learningCard}>
        <View style={styles.learningGrid}>
          <TouchableOpacity
            style={styles.learningCol}
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('FlashcardsTab')}
          >
            <View style={[styles.learningIconBox, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="albums" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.learningNumber}>{progress?.totalCardsStudied || 0}</Text>
            <Text style={styles.learningLabel}>Flashcard đã luyện tập</Text>
          </TouchableOpacity>

          <View style={styles.learningDivider} />

          <TouchableOpacity
            style={styles.learningCol}
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('QuizzesTab')}
          >
            <View style={[styles.learningIconBox, { backgroundColor: '#F0FDF4' }]}>
              <Ionicons name="help-circle" size={20} color="#16A34A" />
            </View>
            <Text style={[styles.learningNumber, { color: '#16A34A' }]}>
              {progress?.totalQuizzesTaken || 0}
            </Text>
            <Text style={styles.learningLabel}>Quiz đã luyện tập</Text>
          </TouchableOpacity>
        </View>
      </Card>



      {/* 3. Nhiệm vụ gợi ý hôm nay (tương tự trang Home Web, tập trung học tập trên Mobile) */}
      <Card elevated style={styles.tasksCard}>
        <View style={styles.tasksHeader}>
          <View style={styles.tasksTitleWrap}>
            <Ionicons name="sparkles" size={18} color={COLORS.primary} />
            <Text style={styles.tasksSectionTitle}>Nhiệm vụ gợi ý hôm nay</Text>
          </View>
        </View>

        <View style={styles.tasksList}>
          {dailyTasks.map((task) => {
            const badgeStyle =
              task.priority === 'HIGH'
                ? styles.priorityHigh
                : task.priority === 'MEDIUM'
                ? styles.priorityMedium
                : styles.priorityLow;
            const badgeTextStyle =
              task.priority === 'HIGH'
                ? styles.priorityHighText
                : task.priority === 'MEDIUM'
                ? styles.priorityMediumText
                : styles.priorityLowText;
            const priorityLabel =
              task.completed
                ? 'Hoàn thành'
                : task.priority === 'HIGH'
                ? 'Ưu tiên cao'
                : task.priority === 'MEDIUM'
                ? 'Đề xuất'
                : 'Ôn tập';

            return (
              <View key={task.id} style={styles.taskItem}>
                <View style={styles.taskItemTop}>
                  <Ionicons
                    name={task.completed ? 'checkmark-circle' : 'checkmark-circle-outline'}
                    size={18}
                    color={task.completed ? '#16A34A' : COLORS.primary}
                    style={{ marginTop: 1 }}
                  />
                  <View style={styles.taskTextCol}>
                    <View style={styles.taskTitleRow}>
                      <Text style={styles.taskTitle}>{task.title}</Text>
                      <View style={[styles.priorityBadge, badgeStyle]}>
                        <Text style={[styles.priorityText, badgeTextStyle]}>
                          {priorityLabel}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.taskDesc}>{task.description}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.75}
                  style={styles.taskActionBtn}
                  onPress={task.onPress}
                >
                  <Text style={styles.taskActionText}>{task.actionLabel}</Text>
                  <Ionicons name="arrow-forward" size={14} color="#0369A1" />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </Card>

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
  learningCard: {
    marginBottom: SPACING.lg,
    paddingVertical: SPACING.md + 2,
    paddingHorizontal: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  learningGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  learningCol: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  learningIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  learningNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  learningLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  learningDivider: {
    width: 1,
    height: 48,
    backgroundColor: '#E2E8F0',
  },
  tasksCard: {
    marginBottom: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  tasksHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tasksTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tasksSectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.text,
  },
  tasksList: {
    gap: 10,
  },
  taskItem: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    padding: 12,
    gap: 10,
  },
  taskItemTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  taskTextCol: {
    flex: 1,
    gap: 4,
  },
  taskTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  taskTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
  },
  priorityHigh: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
  },
  priorityHighText: {
    color: '#BE123C',
  },
  priorityMedium: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  priorityMediumText: {
    color: '#B45309',
  },
  priorityLow: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
  },
  priorityLowText: {
    color: '#0369A1',
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
  },
  taskDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  taskActionBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#E0F2FE',
  },
  taskActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0369A1',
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
