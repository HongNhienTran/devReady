import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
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
import { interviewApi, MobileInterviewSession } from '../../api/interviewApi';
import { progressApi } from '../../api/progressApi';
import { LearningProgress } from '../../types';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

export const ProfileScreen: React.FC = () => {
  const { user, logout } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [interviewHistory, setInterviewHistory] = useState<MobileInterviewSession[]>([]);
  const [progress, setProgress] = useState<LearningProgress | null>(null);

  // Tải dữ liệu chỉ số luyện tập thực tế
  const loadData = useCallback(async () => {
    try {
      if (!user) return;

      const [historyData, progressData] = await Promise.allSettled([
        interviewApi.getHistory(),
        progressApi.getLearningProgress(user.id),
      ]);

      if (historyData.status === 'fulfilled') {
        setInterviewHistory(historyData.value || []);
      }
      if (progressData.status === 'fulfilled') {
        setProgress(progressData.value || null);
      }
    } catch (error) {
      console.warn('>>> [ProfileScreen] Lỗi tải dữ liệu chỉ số:', error);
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

  // --- Tính toán các chỉ số luyện tập chuẩn xác (tương đương CandidateOverviewSection trên Web) ---
  const totalInterviewsCount = interviewHistory.length;

  const completedSessions = useMemo(() => {
    return interviewHistory.filter(
      (s) => (s.status === 'COMPLETED' || s.status === 'FINISHED') && typeof s.overallScore === 'number'
    );
  }, [interviewHistory]);

  const thisWeekSessionsCount = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return interviewHistory.filter((s) => {
      const ts = s.startedAt ? new Date(s.startedAt).getTime() : s.createdAt ? new Date(s.createdAt).getTime() : 0;
      return ts >= sevenDaysAgo;
    }).length;
  }, [interviewHistory]);

  const avgScore = useMemo(() => {
    if (completedSessions.length === 0) return 0;
    const sum = completedSessions.reduce((acc, curr) => acc + (curr.overallScore || 0), 0);
    return Math.round(sum / completedSessions.length);
  }, [completedSessions]);

  const maxScore = useMemo(() => {
    if (completedSessions.length === 0) return 0;
    return Math.max(...completedSessions.map((s) => Math.round(s.overallScore || 0)));
  }, [completedSessions]);

  const scoreDiffFromAvg = useMemo(() => {
    if (completedSessions.length < 2) return null;
    const latestScore = completedSessions[0]?.overallScore;
    if (typeof latestScore !== 'number') return null;
    return Math.round(latestScore) - avgScore;
  }, [completedSessions, avgScore]);

  // Flashcards & Daily Goal
  const streakCount = progress?.streakCount || 0;
  const longestStreak = progress?.longestStreak || streakCount;
  const totalCardsStudied = progress?.totalCardsStudied || 0;
  const totalQuizzesTaken = progress?.totalQuizzesTaken || 0;
  const todayStudied = progress?.todayStudiedCards || 0;
  const dailyGoal = progress?.dailyGoalCards || 20;
  const goalProgress = Math.min(1, Math.max(0, todayStudied / dailyGoal));

  // 3 phiên phỏng vấn gần nhất
  const recentSessions = useMemo(() => {
    return interviewHistory.slice(0, 3);
  }, [interviewHistory]);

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

  const getScoreBadgeColor = (score?: number) => {
    if (score === undefined || score === null) return { bg: '#F1F5F9', text: '#64748B', border: '#E2E8F0' };
    if (score >= 85) return { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' };
    if (score >= 70) return { bg: '#EFF6FF', text: '#2563EB', border: '#BFDBFE' };
    if (score >= 50) return { bg: '#FFFBEB', text: '#D97706', border: '#FDE68A' };
    return { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA' };
  };

  return (
    <ScreenContainer
      scrollable
      safeAreaEdges={['top', 'left', 'right']}
      contentContainerStyle={{ paddingBottom: SPACING.xxl * 1.5 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
      }
    >
      {/* 1. Header Tiêu đề */}
      <View style={styles.header}>
        <Text style={styles.title}>Hồ Sơ Cá Nhân</Text>
      </View>

      {/* 2. Thẻ Thông Tin Ứng Viên (Candidate Identity Card) */}
      <Card elevated style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          <Ionicons name="person" size={36} color={COLORS.primary} />
        </View>
        <Text style={styles.candidateName}>{user?.fullName || 'Ứng Viên'}</Text>
        <Text style={styles.candidateEmail}>{user?.email || 'email@example.com'}</Text>

        <View style={styles.badgeRow}>
          <Badge label={user?.role || 'CANDIDATE'} variant="indigo" />
          {user?.targetPosition && (
            <Badge label={user.targetPosition} variant="blue" />
          )}
          {user?.candidateLevel && (
            <Badge label={user.candidateLevel} variant="emerald" />
          )}
        </View>
      </Card>

      {/* 3. Dashboard Chỉ Số Luyện Tập (Training Performance Metrics) */}
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionHeaderLeft}>
          <View style={styles.sectionIconBox}>
            <Ionicons name="bar-chart-outline" size={18} color={COLORS.primary} />
          </View>
          <Text style={styles.sectionTitle}>Chỉ Số Luyện Tập</Text>
        </View>
        {loading && <ActivityIndicator size="small" color={COLORS.primary} />}
      </View>

      {/* Grid 4 Chỉ Số Trọng Tâm (2x2 Metrics Grid) */}
      <View style={styles.metricsGrid}>
        {/* Metric 1: Tổng số phiên phỏng vấn */}
        <Card elevated style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <View style={[styles.metricIconWrap, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="videocam-outline" size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.metricLabel}>Số Phiên AI</Text>
          </View>
          <View style={styles.metricValueRow}>
            <Text style={styles.metricBigNumber}>{totalInterviewsCount}</Text>
            {thisWeekSessionsCount > 0 ? (
              <View style={styles.trendBadgePositive}>
                <Ionicons name="trending-up" size={10} color="#059669" />
                <Text style={styles.trendTextPositive}>+{thisWeekSessionsCount} tuần</Text>
              </View>
            ) : (
              <Text style={styles.metricSubLabel}>Tổng lượt</Text>
            )}
          </View>
        </Card>

        {/* Metric 2: Điểm trung bình */}
        <Card elevated style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <View style={[styles.metricIconWrap, { backgroundColor: '#ECFDF5' }]}>
              <Ionicons name="stats-chart-outline" size={18} color="#059669" />
            </View>
            <Text style={styles.metricLabel}>Điểm Trung Bình</Text>
          </View>
          <View style={styles.metricValueRow}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={styles.metricBigNumber}>{avgScore}</Text>
              <Text style={styles.metricUnit}>/100</Text>
            </View>
            {scoreDiffFromAvg !== null && scoreDiffFromAvg !== 0 && (
              <View
                style={
                  scoreDiffFromAvg > 0 ? styles.trendBadgePositive : styles.trendBadgeNegative
                }
              >
                <Ionicons
                  name={scoreDiffFromAvg > 0 ? 'arrow-up' : 'arrow-down'}
                  size={10}
                  color={scoreDiffFromAvg > 0 ? '#059669' : '#DC2626'}
                />
                <Text
                  style={
                    scoreDiffFromAvg > 0 ? styles.trendTextPositive : styles.trendTextNegative
                  }
                >
                  {scoreDiffFromAvg > 0 ? `+${scoreDiffFromAvg}` : scoreDiffFromAvg}
                </Text>
              </View>
            )}
          </View>
        </Card>

        {/* Metric 3: Điểm cao nhất */}
        <Card elevated style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <View style={[styles.metricIconWrap, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="trophy-outline" size={18} color="#D97706" />
            </View>
            <Text style={styles.metricLabel}>Điểm Kỷ Lục</Text>
          </View>
          <View style={styles.metricValueRow}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={styles.metricBigNumber}>{maxScore}</Text>
              <Text style={styles.metricUnit}>/100</Text>
            </View>
            <Text style={styles.metricSubLabel}>Cao nhất</Text>
          </View>
        </Card>

        {/* Metric 4: Chuỗi ngày học tập (Streak) */}
        <Card elevated style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <View style={[styles.metricIconWrap, { backgroundColor: '#FEF2F2' }]}>
              <Ionicons name="flame" size={18} color="#EA580C" />
            </View>
            <Text style={styles.metricLabel}>Chuỗi Học Tập</Text>
          </View>
          <View style={styles.metricValueRow}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={styles.metricBigNumber}>{streakCount}</Text>
              <Text style={styles.metricUnit}>ngày</Text>
            </View>
            <Text style={styles.metricSubLabel}>Kỷ lục: {longestStreak}d</Text>
          </View>
        </Card>
      </View>

      {/* 4. Tiến Độ Rèn Luyện Thẻ & Quiz (Knowledge Progress Card) */}
      <Card elevated style={styles.knowledgeCard}>
        <View style={styles.knowledgeHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="sparkles" size={16} color={COLORS.primary} />
            <Text style={styles.knowledgeTitle}>Hoạt Động Ôn Luyện</Text>
          </View>
          <Text style={styles.knowledgeSub}>
            Hôm nay: {todayStudied}/{dailyGoal} thẻ
          </Text>
        </View>

        {/* Progress Bar mục tiêu hôm nay */}
        <View style={styles.progressBarTrack}>
          <View style={[styles.progressBarFill, { width: `${Math.round(goalProgress * 100)}%` }]} />
        </View>

        <View style={styles.knowledgeStatsRow}>
          <View style={styles.knowledgeStatItem}>
            <Ionicons name="albums-outline" size={16} color={COLORS.purple} />
            <Text style={styles.knowledgeStatNumber}>{totalCardsStudied}</Text>
            <Text style={styles.knowledgeStatLabel}>Thẻ Flashcard</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.knowledgeStatItem}>
            <Ionicons name="help-circle-outline" size={16} color="#059669" />
            <Text style={styles.knowledgeStatNumber}>{totalQuizzesTaken}</Text>
            <Text style={styles.knowledgeStatLabel}>Bài Quiz</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.knowledgeStatItem}>
            <Ionicons name="ribbon-outline" size={16} color="#D97706" />
            <Text style={styles.knowledgeStatNumber}>
              {completedSessions.length}
            </Text>
            <Text style={styles.knowledgeStatLabel}>Phỏng vấn xong</Text>
          </View>
        </View>
      </Card>

      {/* 5. Lịch Sử Phỏng Vấn Gần Đây (Recent Interviews List) */}
      <View style={[styles.sectionHeaderRow, { marginTop: SPACING.md }]}>
        <View style={styles.sectionHeaderLeft}>
          <View style={[styles.sectionIconBox, { backgroundColor: '#EFF6FF' }]}>
            <Ionicons name="time-outline" size={18} color={COLORS.primary} />
          </View>
          <Text style={styles.sectionTitle}>Phiên Phỏng Vấn Gần Đây</Text>
        </View>
        <Text style={styles.historyCountText}>{interviewHistory.length} phiên</Text>
      </View>

      {recentSessions.length > 0 ? (
        <View style={styles.recentList}>
          {recentSessions.map((session, index) => {
            const dateStr = session.startedAt || session.createdAt;
            const formattedDate = dateStr
              ? new Date(dateStr).toLocaleDateString('vi-VN', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })
              : 'Gần đây';
            const badgeColors = getScoreBadgeColor(session.overallScore);
            const isVideo = session.mode === 'VIDEO_CALL';

            return (
              <Card key={session.id || index} style={styles.sessionItemCard}>
                <View style={styles.sessionItemLeft}>
                  <View
                    style={[
                      styles.modeIconBox,
                      { backgroundColor: isVideo ? '#EFF6FF' : '#F1F5F9' },
                    ]}
                  >
                    <Ionicons
                      name={isVideo ? 'videocam' : 'chatbubbles'}
                      size={18}
                      color={isVideo ? COLORS.primary : COLORS.purple}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sessionPosition} numberOfLines={1}>
                      {session.position || 'Phỏng vấn chuyên môn'}
                    </Text>
                    <View style={styles.sessionMetaRow}>
                      <Text style={styles.sessionLevel}>{session.level || 'Intern/Fresher'}</Text>
                      <Text style={styles.sessionMetaDot}>•</Text>
                      <Text style={styles.sessionDate}>{formattedDate}</Text>
                    </View>
                  </View>
                </View>

                {session.overallScore !== undefined && session.overallScore !== null ? (
                  <View
                    style={[
                      styles.scorePill,
                      {
                        backgroundColor: badgeColors.bg,
                        borderColor: badgeColors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.scorePillText, { color: badgeColors.text }]}>
                      {Math.round(session.overallScore)}
                    </Text>
                    <Text style={[styles.scorePillUnit, { color: badgeColors.text }]}>/100</Text>
                  </View>
                ) : (
                  <View style={styles.pendingPill}>
                    <Text style={styles.pendingPillText}>Đang xử lý</Text>
                  </View>
                )}
              </Card>
            );
          })}
        </View>
      ) : (
        <Card style={styles.emptyCard}>
          <Ionicons name="document-text-outline" size={32} color={COLORS.textSubtle} />
          <Text style={styles.emptyTitle}>Chưa có phiên phỏng vấn nào</Text>
          <Text style={styles.emptyDesc}>
            Hãy bắt đầu phiên phỏng vấn giả lập đầu tiên trên web để Devie đo lường năng lực của bạn!
          </Text>
        </Card>
      )}

      {/* 6. Nút Đăng Xuất Tài Khoản */}
      <Button
        title="Đăng Xuất Tài Khoản"
        variant="danger"
        size="lg"
        onPress={handleLogout}
        icon={<Ionicons name="log-out-outline" size={18} color="#FFFFFF" />}
        style={{ marginTop: SPACING.xl }}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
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

  // Section Headers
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
  historyCountText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },

  // 2x2 Metrics Grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: SPACING.lg,
  },
  metricCard: {
    flex: 1,
    minWidth: '46%',
    padding: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  metricIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    flex: 1,
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  metricBigNumber: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  metricUnit: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSubtle,
    marginLeft: 2,
  },
  metricSubLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSubtle,
  },
  trendBadgePositive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#ECFDF5',
  },
  trendTextPositive: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  trendBadgeNegative: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#FEF2F2',
  },
  trendTextNegative: {
    fontSize: 10,
    fontWeight: '800',
    color: '#DC2626',
  },

  // Knowledge Card
  knowledgeCard: {
    padding: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: SPACING.lg,
  },
  knowledgeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  knowledgeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  knowledgeSub: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  progressBarTrack: {
    height: 6,
    width: '100%',
    backgroundColor: '#F1F5F9',
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 999,
  },
  knowledgeStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  knowledgeStatItem: {
    alignItems: 'center',
    gap: 2,
  },
  knowledgeStatNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  knowledgeStatLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },

  // Recent Sessions
  recentList: {
    gap: 10,
  },
  sessionItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sessionItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  modeIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionPosition: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  sessionMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  sessionLevel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  sessionMetaDot: {
    fontSize: 10,
    color: COLORS.textSubtle,
  },
  sessionDate: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  scorePill: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  scorePillText: {
    fontSize: 13,
    fontWeight: '800',
  },
  scorePillUnit: {
    fontSize: 9,
    fontWeight: '700',
    marginLeft: 1,
  },
  pendingPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  pendingPillText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSubtle,
  },

  // Empty Card
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptyDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 240,
  },
});
