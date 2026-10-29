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

  // Phân bổ hình thức (Video vs Text)
  const videoSessionsCount = useMemo(() => {
    return interviewHistory.filter((s) => s.mode === 'VIDEO_CALL').length;
  }, [interviewHistory]);

  const textSessionsCount = useMemo(() => {
    return interviewHistory.filter((s) => s.mode === 'TEXT_CHAT').length;
  }, [interviewHistory]);

  // Vị trí luyện tập nhiều nhất
  const mostPracticedPosition = useMemo(() => {
    if (interviewHistory.length === 0) return user?.targetPosition || 'Chưa xác định';
    const counts: Record<string, number> = {};
    interviewHistory.forEach((s) => {
      const pos = s.position || 'Frontend Developer';
      counts[pos] = (counts[pos] || 0) + 1;
    });
    let topPos = '';
    let maxC = 0;
    for (const [p, c] of Object.entries(counts)) {
      if (c > maxC) {
        maxC = c;
        topPos = p;
      }
    }
    return topPos || user?.targetPosition || 'Frontend Developer';
  }, [interviewHistory, user?.targetPosition]);

  // Đánh giá mức độ sẵn sàng tuyển dụng (Readiness Assessment)
  const readiness = useMemo(() => {
    if (completedSessions.length === 0) {
      return {
        title: 'Mới Bắt Đầu Luyện Tập',
        subtitle: 'Hãy thực hiện buổi phỏng vấn giả lập đầu tiên để AI Devie đo lường năng lực của bạn.',
        color: '#64748B',
        bgColor: '#F1F5F9',
        borderColor: '#CBD5E1',
        icon: 'sparkles-outline',
      };
    }
    if (avgScore >= 80) {
      return {
        title: 'Sẵn Sàng Ứng Tuyển Xuất Sắc',
        subtitle: 'Bạn đạt phong độ rất cao ở cả kiến thức chuyên môn và phản xạ vấn đáp. Tự tin ứng tuyển!',
        color: '#059669',
        bgColor: '#ECFDF5',
        borderColor: '#A7F3D0',
        icon: 'checkmark-circle-outline',
      };
    }
    if (avgScore >= 65) {
      return {
        title: 'Đạt Chuẩn Yêu Cầu Tuyển Dụng',
        subtitle: 'Nắm vững kiến thức cốt lõi. Tiếp tục củng cố các câu hỏi tình huống để bứt phá điểm số.',
        color: '#2563EB',
        bgColor: '#EFF6FF',
        borderColor: '#BFDBFE',
        icon: 'shield-checkmark-outline',
      };
    }
    return {
      title: 'Cần Luyện Tập Thêm',
      subtitle: 'Nên ôn tập lại lý thuyết nền tảng và luyện tập trả lời súc tích theo tiêu chuẩn Rubric.',
      color: '#D97706',
      bgColor: '#FFFBEB',
      borderColor: '#FDE68A',
      icon: 'alert-circle-outline',
    };
  }, [completedSessions.length, avgScore]);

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

      {/* 5. Thẻ Đánh Giá Mức Độ Sẵn Sàng Nghề Nghiệp (Readiness Assessment Card) */}
      <Card
        elevated
        style={[
          styles.readinessCard,
          {
            backgroundColor: readiness.bgColor,
            borderColor: readiness.borderColor,
          },
        ]}
      >
        <View style={styles.readinessHeader}>
          <View style={[styles.readinessIconBox, { backgroundColor: '#FFFFFF' }]}>
            <Ionicons name={readiness.icon as any} size={20} color={readiness.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.readinessTitle, { color: readiness.color }]}>
              {readiness.title}
            </Text>
            <Text style={styles.readinessSubtitle}>{readiness.subtitle}</Text>
          </View>
        </View>
      </Card>

      {/* 6. Thẻ Chi Tiết Phân Bổ Hình Thức Luyện Tập (Practice Breakdown Card) */}
      <Card elevated style={styles.breakdownCard}>
        <View style={styles.breakdownHeader}>
          <Ionicons name="analytics-outline" size={18} color={COLORS.primary} />
          <Text style={styles.breakdownTitle}>Phân Bổ Luyện Tập</Text>
        </View>

        <View style={styles.breakdownGrid}>
          {/* Cột 1: Video Call */}
          <View style={styles.breakdownItem}>
            <View style={[styles.breakdownIconWrap, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="videocam" size={16} color={COLORS.primary} />
            </View>
            <Text style={styles.breakdownCount}>{videoSessionsCount}</Text>
            <Text style={styles.breakdownLabel}>Phỏng vấn Video</Text>
          </View>

          <View style={styles.statDivider} />

          {/* Cột 2: Text Chat */}
          <View style={styles.breakdownItem}>
            <View style={[styles.breakdownIconWrap, { backgroundColor: '#EEF2FF' }]}>
              <Ionicons name="chatbubbles" size={16} color={COLORS.purple} />
            </View>
            <Text style={styles.breakdownCount}>{textSessionsCount}</Text>
            <Text style={styles.breakdownLabel}>Phỏng vấn Chat</Text>
          </View>

          <View style={styles.statDivider} />

          {/* Cột 3: Vị trí trọng tâm */}
          <View style={styles.breakdownItem}>
            <View style={[styles.breakdownIconWrap, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="briefcase" size={16} color="#D97706" />
            </View>
            <Text style={styles.breakdownCount} numberOfLines={1}>
              {completedSessions.length}
            </Text>
            <Text style={styles.breakdownLabel}>Đã có báo cáo</Text>
          </View>
        </View>

        {/* Thanh ghi chú vị trí trọng tâm */}
        <View style={styles.focusPositionBar}>
          <Text style={styles.focusPositionLabel}>Vị trí luyện tập trọng tâm:</Text>
          <Text style={styles.focusPositionValue} numberOfLines={1}>
            {mostPracticedPosition}
          </Text>
        </View>
      </Card>

      {/* 7. Nút Đăng Xuất Tài Khoản */}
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

  // Readiness Card
  readinessCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  readinessHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  readinessIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    ...COLORS.shadow,
  },
  readinessTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 2,
  },
  readinessSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },

  // Breakdown Card
  breakdownCard: {
    padding: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  breakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  breakdownTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  breakdownGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 12,
  },
  breakdownItem: {
    alignItems: 'center',
    gap: 4,
  },
  breakdownIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breakdownCount: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  breakdownLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E2E8F0',
  },
  focusPositionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  focusPositionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  focusPositionValue: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
});
