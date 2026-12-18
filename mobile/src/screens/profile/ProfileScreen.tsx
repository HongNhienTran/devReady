import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { COLORS, FONT_SIZES, RADIUS, SPACING } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { progressApi } from '../../api/progressApi';
import { quizApi } from '../../api/quizApi';
import { LearningProgress, QuizAttemptHistoryItem } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

export const ProfileScreen: React.FC = () => {
  const { user, logout } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [quizHistory, setQuizHistory] = useState<QuizAttemptHistoryItem[]>([]);

  const loadData = useCallback(async () => {
    try {
      if (!user) return;
      const [progressRes, quizRes] = await Promise.allSettled([
        progressApi.getLearningProgress(user.id),
        quizApi.getMyHistory(),
      ]);

      if (progressRes.status === 'fulfilled') {
        setProgress(progressRes.value);
      }
      if (quizRes.status === 'fulfilled') {
        setQuizHistory(quizRes.value || []);
      }
    } catch (error) {
      console.warn('>>> [ProfileScreen] Lỗi tải thống kê học tập:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // --- Chỉ số học tập ---
  const totalCardsStudied = progress?.totalCardsStudied ?? 0;
  const streakCount = progress?.streakCount ?? 0;
  const longestStreak = progress?.longestStreak ?? 0;
  const todayStudiedCards = progress?.todayStudiedCards ?? 0;
  const dailyGoalCards = progress?.dailyGoalCards && progress.dailyGoalCards > 0 ? progress.dailyGoalCards : 20;

  const dailyGoalPercent = useMemo(() => {
    return Math.min(100, Math.round((todayStudiedCards / dailyGoalCards) * 100));
  }, [todayStudiedCards, dailyGoalCards]);

  const completedQuizzes = useMemo(() => {
    return quizHistory.filter(
      (q) =>
        (q.status === 'COMPLETED' || q.status === 'SUBMITTED') &&
        typeof q.score === 'number'
    );
  }, [quizHistory]);

  const totalQuizzesTaken = Math.max(progress?.totalQuizzesTaken ?? 0, completedQuizzes.length);

  const avgQuizScore = useMemo(() => {
    if (completedQuizzes.length === 0) return null;
    const sum = completedQuizzes.reduce((acc, q) => acc + (q.score || 0), 0);
    return Math.round(sum / completedQuizzes.length);
  }, [completedQuizzes]);

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất tài khoản?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  return (
    <ScreenContainer
      scrollable
      safeAreaEdges={['top', 'left', 'right']}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
      }
    >
      {/* 1. Header Tiêu đề */}
      <View style={styles.header}>
        <Text style={styles.title}>Hồ Sơ Cá Nhân</Text>
      </View>

      {/* 2. Thẻ Thông Tin Ứng Viên */}
      <Card elevated style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          <Ionicons name="person" size={34} color={COLORS.primary} />
        </View>
        <Text style={styles.candidateName} numberOfLines={1}>
          {user?.fullName || 'Ứng Viên'}
        </Text>
        <Text style={styles.candidateEmail} numberOfLines={1}>
          {user?.email || 'email@example.com'}
        </Text>

        <View style={styles.badgeRow}>
          <Badge label={user?.role || 'CANDIDATE'} variant="indigo" />
          {user?.targetPosition && <Badge label={user.targetPosition} variant="blue" />}
          {user?.candidateLevel && <Badge label={user.candidateLevel} variant="emerald" />}
        </View>
      </Card>

      {/* 3. Tiêu Đề Phân Khu Thống Kê Học Tập */}
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionHeaderLeft}>
          <View style={styles.sectionIconBox}>
            <Ionicons name="school-outline" size={18} color={COLORS.primary} />
          </View>
          <Text style={styles.sectionTitle}>Thống Kê Học Tập</Text>
        </View>
        {loading && <ActivityIndicator size="small" color={COLORS.primary} />}
      </View>

      {/* 4. Lưới 2x2 Chỉ Số Học Tập (chia từng hàng cố định để không đè nhau) */}
      <View style={styles.metricsContainer}>
        <View style={styles.gridRow}>
          {/* Metric 1: Flashcard đã học */}
          <Card elevated style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={[styles.metricIconWrap, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="albums-outline" size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.metricLabel} numberOfLines={2}>
                Flashcard Đã Học
              </Text>
            </View>
            <View style={styles.metricBody}>
              <View style={styles.metricNumberWrap}>
                <Text style={styles.metricBigNumber}>{totalCardsStudied}</Text>
                <Text style={styles.metricUnit}>thẻ</Text>
              </View>
              <Text style={styles.metricSubLabel} numberOfLines={1}>
                Tổng số thẻ đã ôn
              </Text>
            </View>
          </Card>

          {/* Metric 2: Quiz đã làm */}
          <Card elevated style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={[styles.metricIconWrap, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="help-circle-outline" size={18} color="#059669" />
              </View>
              <Text style={styles.metricLabel} numberOfLines={2}>
                Quiz Đã Luyện
              </Text>
            </View>
            <View style={styles.metricBody}>
              <View style={styles.metricNumberWrap}>
                <Text style={styles.metricBigNumber}>{totalQuizzesTaken}</Text>
                <Text style={styles.metricUnit}>bài</Text>
              </View>
              <Text style={styles.metricSubLabel} numberOfLines={1}>
                {completedQuizzes.length} bài hoàn thành
              </Text>
            </View>
          </Card>
        </View>

        <View style={styles.gridRow}>
          {/* Metric 3: Chuỗi ngày học */}
          <Card elevated style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={[styles.metricIconWrap, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="flame-outline" size={18} color="#D97706" />
              </View>
              <Text style={styles.metricLabel} numberOfLines={2}>
                Chuỗi Ngày Học
              </Text>
            </View>
            <View style={styles.metricBody}>
              <View style={styles.metricNumberWrap}>
                <Text style={styles.metricBigNumber}>{streakCount}</Text>
                <Text style={styles.metricUnit}>ngày</Text>
              </View>
              <Text style={styles.metricSubLabel} numberOfLines={1}>
                Kỷ lục: {longestStreak} ngày
              </Text>
            </View>
          </Card>

          {/* Metric 4: Điểm Quiz trung bình */}
          <Card elevated style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={[styles.metricIconWrap, { backgroundColor: '#F0F9FF' }]}>
                <Ionicons name="stats-chart-outline" size={18} color="#0284C7" />
              </View>
              <Text style={styles.metricLabel} numberOfLines={2}>
                Điểm Quiz TB
              </Text>
            </View>
            <View style={styles.metricBody}>
              <View style={styles.metricNumberWrap}>
                <Text style={styles.metricBigNumber}>
                  {avgQuizScore !== null ? avgQuizScore : '--'}
                </Text>
                {avgQuizScore !== null && <Text style={styles.metricUnit}>/100</Text>}
              </View>
              <Text style={styles.metricSubLabel} numberOfLines={1}>
                {completedQuizzes.length > 0 ? 'Trung bình các bài' : 'Chưa có bài chấm'}
              </Text>
            </View>
          </Card>
        </View>

        {/* 5. Thẻ Tiến Độ Mục Tiêu Hôm Nay */}
        <Card elevated style={styles.goalCard}>
          <View style={styles.goalHeaderRow}>
            <View style={styles.goalTitleWrap}>
              <Ionicons name="flag-outline" size={16} color={COLORS.primary} />
              <Text style={styles.goalTitle}>Mục Tiêu Hôm Nay</Text>
            </View>
            <Text style={styles.goalCountText}>
              {todayStudiedCards}/{dailyGoalCards} thẻ ({dailyGoalPercent}%)
            </Text>
          </View>
          <View style={styles.goalTrack}>
            <View style={[styles.goalFill, { width: `${dailyGoalPercent}%` }]} />
          </View>
        </Card>
      </View>

      {/* 6. Nút Đăng Xuất Tài Khoản */}
      <View style={styles.bottomSection}>
        <Button
          title="Đăng Xuất Tài Khoản"
          variant="danger"
          size="lg"
          onPress={handleLogout}
          icon={<Ionicons name="log-out-outline" size={18} color="#FFFFFF" />}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  header: {
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    color: COLORS.text,
  },
  profileCard: {
    alignItems: 'center',
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    backgroundColor: '#EFF6FF',
    borderWidth: 2,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    ...COLORS.shadow,
  },
  candidateName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 2,
  },
  candidateEmail: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },

  // Section Header
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.text,
  },

  // 2x2 Metrics Grid (hàng cố định 2 cột, không chồng chéo)
  metricsContainer: {
    gap: 12,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    padding: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
    minHeight: 112,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  metricIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: 16,
  },
  metricBody: {
    gap: 4,
  },
  metricNumberWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  metricBigNumber: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  metricUnit: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSubtle,
    marginLeft: 4,
  },
  metricSubLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSubtle,
  },

  // Daily Goal Card
  goalCard: {
    padding: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  goalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  goalTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  goalTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  goalCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  goalTrack: {
    height: 8,
    borderRadius: RADIUS.full,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  goalFill: {
    height: '100%',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
  },

  bottomSection: {
    marginTop: SPACING.xl,
  },
});
