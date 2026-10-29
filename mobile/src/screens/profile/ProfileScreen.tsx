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
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

export const ProfileScreen: React.FC = () => {
  const { user, logout } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [interviewHistory, setInterviewHistory] = useState<MobileInterviewSession[]>([]);

  // Tải dữ liệu các phiên phỏng vấn thực tế của ứng viên
  const loadData = useCallback(async () => {
    try {
      if (!user) return;
      const history = await interviewApi.getHistory();
      setInterviewHistory(history || []);
    } catch (error) {
      console.warn('>>> [ProfileScreen] Lỗi tải lịch sử phỏng vấn:', error);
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

  // --- Tính toán các chỉ số phỏng vấn chuyên sâu ---
  const totalInterviewsCount = interviewHistory.length;

  const completedSessions = useMemo(() => {
    return interviewHistory.filter(
      (s) =>
        (s.status === 'COMPLETED' || s.status === 'FINISHED') &&
        typeof s.overallScore === 'number'
    );
  }, [interviewHistory]);

  const thisWeekSessionsCount = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return interviewHistory.filter((s) => {
      const ts = s.startedAt
        ? new Date(s.startedAt).getTime()
        : s.createdAt
        ? new Date(s.createdAt).getTime()
        : 0;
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

  // Tỷ lệ hoàn thành phiên
  const completionRate = useMemo(() => {
    if (totalInterviewsCount === 0) return 0;
    return Math.round((completedSessions.length / totalInterviewsCount) * 100);
  }, [totalInterviewsCount, completedSessions]);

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
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: 'space-between',
        paddingBottom: SPACING.lg,
      }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
      }
    >
      <View style={styles.mainContent}>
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

        {/* 3. Tiêu Đề Phân Khu Thống Kê Phỏng Vấn */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionHeaderLeft}>
            <View style={styles.sectionIconBox}>
              <Ionicons name="podium-outline" size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.sectionTitle}>Thống Kê Phỏng Vấn</Text>
          </View>
          {loading && <ActivityIndicator size="small" color={COLORS.primary} />}
        </View>

        {/* 4. Grid 4 Chỉ Số Phỏng Vấn (2x2 Metrics Grid) */}
        <View style={styles.metricsGrid}>
          {/* Metric 1: Tổng số phiên phỏng vấn */}
          <Card elevated style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={[styles.metricIconWrap, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="videocam-outline" size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.metricLabel}>Tổng Số Phiên</Text>
            </View>
            <View style={styles.metricValueRow}>
              <Text style={styles.metricBigNumber}>{totalInterviewsCount}</Text>
              {thisWeekSessionsCount > 0 ? (
                <View style={styles.trendBadgePositive}>
                  <Ionicons name="trending-up" size={10} color="#059669" />
                  <Text style={styles.trendTextPositive}>+{thisWeekSessionsCount} tuần</Text>
                </View>
              ) : (
                <Text style={styles.metricSubLabel}>Đã thực hiện</Text>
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

          {/* Metric 3: Điểm cao nhất (Kỷ lục cá nhân) */}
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

          {/* Metric 4: Tỷ lệ hoàn thành */}
          <Card elevated style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={[styles.metricIconWrap, { backgroundColor: '#F0F9FF' }]}>
                <Ionicons name="checkmark-done-circle-outline" size={18} color="#0284C7" />
              </View>
              <Text style={styles.metricLabel}>Tỷ Lệ Hoàn Tất</Text>
            </View>
            <View style={styles.metricValueRow}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                <Text style={styles.metricBigNumber}>{completionRate}</Text>
                <Text style={styles.metricUnit}>%</Text>
              </View>
              <Text style={styles.metricSubLabel}>
                {completedSessions.length}/{totalInterviewsCount}
              </Text>
            </View>
          </Card>
        </View>
      </View>

      {/* 5. Nút Đăng Xuất Tài Khoản cố định ở phía dưới cùng màn hình */}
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
  mainContent: {
    flex: 1,
  },
  bottomSection: {
    marginTop: 'auto',
    paddingTop: SPACING.xl,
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

  // 2x2 Metrics Grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: SPACING.md,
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
});
